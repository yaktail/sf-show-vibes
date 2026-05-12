import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Music, SkipForward } from "lucide-react";

type SpotifyController = {
  loadUri: (uri: string) => void;
  play: () => void;
  pause: () => void;
  resume: () => void;
  destroy: () => void;
  addListener: (event: string, cb: (e: any) => void) => void;
};

type Ctx = {
  play: (trackIds: string[], label: string) => void;
  pause: () => void;
  resume: () => void;
  next: () => void;
  currentTrackId: string | null;
  isPlaying: boolean;
  hasNext: boolean;
};

const SpotifyPlayerCtx = createContext<Ctx | null>(null);

declare global {
  interface Window {
    onSpotifyIframeApiReady?: (api: any) => void;
    __spotifyApi?: any;
  }
}

export function SpotifyPlayerProvider({ children }: { children: React.ReactNode }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<SpotifyController | null>(null);
  const apiReadyRef = useRef<Promise<any> | null>(null);
  const queueRef = useRef<string[]>([]);
  const indexRef = useRef<number>(0);
  const [currentTrackId, setCurrentTrackId] = useState<string | null>(null);
  const [currentLabel, setCurrentLabel] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasNext, setHasNext] = useState(false);

  // Load the Spotify iFrame API once.
  useEffect(() => {
    if (apiReadyRef.current) return;
    apiReadyRef.current = new Promise<any>((resolve) => {
      if (window.__spotifyApi) {
        resolve(window.__spotifyApi);
        return;
      }
      window.onSpotifyIframeApiReady = (api: any) => {
        window.__spotifyApi = api;
        resolve(api);
      };
      const existing = document.querySelector<HTMLScriptElement>(
        'script[src="https://open.spotify.com/embed/iframe-api/v1"]',
      );
      if (!existing) {
        const s = document.createElement("script");
        s.src = "https://open.spotify.com/embed/iframe-api/v1";
        s.async = true;
        document.body.appendChild(s);
      }
    });
  }, []);

  const playTrackAt = useCallback(async (i: number) => {
    const id = queueRef.current[i];
    if (!id) return;
    indexRef.current = i;
    setCurrentTrackId(id);
    setHasNext(i < queueRef.current.length - 1);
    // Optimistically reflect the new track immediately — don't carry over the
    // previous track's isPlaying state while the iframe is loading.
    setIsPlaying(true);
    const api = await apiReadyRef.current;
    if (!api || !containerRef.current) return;
    const uri = `spotify:track:${id}`;

    if (controllerRef.current) {
      controllerRef.current.loadUri(uri);
      // loadUri auto-plays the new track; no extra play() needed.
      return;
    }

    const el = document.createElement("div");
    containerRef.current.appendChild(el);
    api.createController(el, { uri, width: "100%", height: 80 }, (c: SpotifyController) => {
      controllerRef.current = c;
      c.addListener("playback_update", (e: any) => {
        const data = e?.data ?? e;
        if (typeof data?.isPaused === "boolean") setIsPlaying(!data.isPaused);
      });
      // Wait for the iframe to signal it's ready before calling play().
      // Calling play() in the create callback is a documented cause of
      // silently-failing first playback.
      c.addListener("ready", () => c.play());
    });
  }, []);

  const pause = useCallback(() => {
    controllerRef.current?.pause();
    setIsPlaying(false);
  }, []);

  const resume = useCallback(() => {
    if (!controllerRef.current) return;
    controllerRef.current.resume();
    setIsPlaying(true);
  }, []);

  const play = useCallback(
    (trackIds: string[], label: string) => {
      if (!trackIds.length) return;
      queueRef.current = trackIds;
      setCurrentLabel(label);
      void playTrackAt(0);
    },
    [playTrackAt],
  );

  const next = useCallback(() => {
    const i = indexRef.current + 1;
    if (i >= queueRef.current.length) return;
    void playTrackAt(i);
  }, [playTrackAt]);

  return (
    <SpotifyPlayerCtx.Provider value={{ play, pause, resume, next, currentTrackId, isPlaying, hasNext }}>
      {children}
      <div
        className={`fixed inset-x-0 bottom-0 z-50 transition-transform duration-300 ${
          currentTrackId ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="mx-auto max-w-3xl px-3 pb-3">
          <div className="overflow-hidden rounded-2xl border border-border/60 bg-card/90 p-2 shadow-[0_-10px_40px_-10px_var(--primary)] backdrop-blur-xl">
            {currentLabel && (
              <div className="flex items-center gap-2 px-2 pb-2 pt-1 text-xs text-muted-foreground">
                <Music className="h-3 w-3 text-primary" />
                <span className="truncate flex-1">Now playing — {currentLabel}</span>
                <button
                  type="button"
                  onClick={next}
                  disabled={!hasNext}
                  title={hasNext ? "Next song by this band" : "No more tracks"}
                  className="flex h-6 items-center gap-1 rounded-full border border-border/60 bg-background/60 px-2 text-[10px] uppercase tracking-wider text-foreground transition hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <SkipForward className="h-3 w-3" />
                  Next
                </button>
              </div>
            )}
            <div ref={containerRef} className="min-h-[80px] [&>*]:rounded-md" />
          </div>
        </div>
      </div>
    </SpotifyPlayerCtx.Provider>
  );
}

export function useSpotifyPlayer() {
  const ctx = useContext(SpotifyPlayerCtx);
  if (!ctx) throw new Error("useSpotifyPlayer must be used within SpotifyPlayerProvider");
  return ctx;
}
