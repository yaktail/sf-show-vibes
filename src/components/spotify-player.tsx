// Audio player backed by direct iTunes preview files (.m4a on Apple's CDN).
//
// Playback touches no API: each band's preview URLs are resolved + cached at
// cron time, so clicking play just points a single <audio> element at a static
// file. No SDK, no iframe, no Spotify/Apple account required. The export names
// are kept (SpotifyPlayerProvider / useSpotifyPlayer) so the rest of the app is
// unchanged; "trackId" in the context is now simply the current preview URL.
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Music, SkipForward } from "lucide-react";

type Ctx = {
  // urls: ordered preview URLs for this band; label: band name for the bar
  play: (urls: string[], label: string) => void;
  pause: () => void;
  resume: () => void;
  next: () => void;
  currentTrackId: string | null; // current preview URL
  isPlaying: boolean;
  hasNext: boolean;
};

const SpotifyPlayerCtx = createContext<Ctx | null>(null);

export function SpotifyPlayerProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const queueRef = useRef<string[]>([]);
  const indexRef = useRef<number>(0);
  const [currentTrackId, setCurrentTrackId] = useState<string | null>(null);
  const [currentLabel, setCurrentLabel] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasNext, setHasNext] = useState(false);

  const playAt = useCallback((i: number) => {
    const url = queueRef.current[i];
    const audio = audioRef.current;
    if (!url || !audio) return;
    indexRef.current = i;
    setCurrentTrackId(url);
    setHasNext(i < queueRef.current.length - 1);
    audio.src = url;
    // Always initiated by a click, so autoplay policies allow this.
    void audio.play().catch(() => setIsPlaying(false));
  }, []);

  const play = useCallback(
    (urls: string[], label: string) => {
      if (!urls.length) return;
      queueRef.current = urls;
      setCurrentLabel(label);
      playAt(0);
    },
    [playAt],
  );

  const pause = useCallback(() => {
    audioRef.current?.pause();
  }, []);

  const resume = useCallback(() => {
    void audioRef.current?.play().catch(() => setIsPlaying(false));
  }, []);

  const next = useCallback(() => {
    const i = indexRef.current + 1;
    if (i >= queueRef.current.length) return;
    playAt(i);
  }, [playAt]);

  // Keep isPlaying in sync with the element, and auto-advance at end of track.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onEnded = () => {
      const i = indexRef.current + 1;
      if (i < queueRef.current.length) playAt(i);
      else setIsPlaying(false);
    };
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("ended", onEnded);
    return () => {
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("ended", onEnded);
    };
  }, [playAt]);

  return (
    <SpotifyPlayerCtx.Provider
      value={{ play, pause, resume, next, currentTrackId, isPlaying, hasNext }}
    >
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
            <audio ref={audioRef} controls className="w-full" preload="none" />
            <div className="px-2 pt-1 text-right text-[10px] text-muted-foreground">
              Previews via Apple Music
            </div>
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
