import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Music } from "lucide-react";

type SpotifyController = {
  loadUri: (uri: string) => void;
  play: () => void;
  pause: () => void;
  resume: () => void;
  destroy: () => void;
  addListener: (event: string, cb: (e: any) => void) => void;
};

type Ctx = {
  play: (trackId: string, label: string) => void;
  currentTrackId: string | null;
  isPlaying: boolean;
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
  const [currentTrackId, setCurrentTrackId] = useState<string | null>(null);
  const [currentLabel, setCurrentLabel] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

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

  const play = useCallback(async (trackId: string, label: string) => {
    setCurrentTrackId(trackId);
    setCurrentLabel(label);
    const api = await apiReadyRef.current;
    if (!api || !containerRef.current) return;
    const uri = `spotify:track:${trackId}`;

    if (controllerRef.current) {
      controllerRef.current.loadUri(uri);
      controllerRef.current.play();
      return;
    }

    // Create the embed element on first play
    const el = document.createElement("div");
    containerRef.current.appendChild(el);
    api.createController(el, { uri, width: "100%", height: 80 }, (c: SpotifyController) => {
      controllerRef.current = c;
      c.addListener("playback_update", (e: any) => {
        const data = e?.data ?? e;
        if (typeof data?.isPaused === "boolean") setIsPlaying(!data.isPaused);
      });
      c.play();
    });
  }, []);

  return (
    <SpotifyPlayerCtx.Provider value={{ play, currentTrackId, isPlaying }}>
      {children}
      {/* Floating player */}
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
                <span className="truncate">Now playing — {currentLabel}</span>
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
