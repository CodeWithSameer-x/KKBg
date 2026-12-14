import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Crown, ExternalLink, Film, Volume2, VolumeX } from 'lucide-react';
import { soundEngine } from '../utils/sound';

interface RoyalDriveVideoPlayerProps {
  videoUrl: string;
  recipientName: string;
  senderName: string;
  autoPlay?: boolean;
  playOnVisible?: boolean;
  triggerPlayNonce?: number;
  fitScreen?: boolean;
  onEnded?: () => void;
}

export interface ParsedVideoSource {
  kind: 'gdrive' | 'youtube' | 'direct';
  embedUrl: string;
  openUrl: string;
  fileId?: string;
}

/**
 * Extracts a playable embed source from any Google Drive share URL,
 * YouTube URL, or direct MP4/WebM video URL.
 */
export function parseRoyalVideoUrl(rawUrl: string, autoPlay = false): ParsedVideoSource | null {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return null;

  // 1. Google Drive file links
  const driveMatch =
    trimmed.match(/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]{10,})/) ||
    trimmed.match(/drive\.google\.com\/(?:open|uc)\?[^#]*\bid=([A-Za-z0-9_-]{10,})/) ||
    trimmed.match(/docs\.google\.com\/file\/d\/([A-Za-z0-9_-]{10,})/);

  if (driveMatch && driveMatch[1]) {
    const fileId = driveMatch[1];
    return {
      kind: 'gdrive',
      fileId,
      embedUrl: `https://drive.google.com/file/d/${fileId}/preview`,
      openUrl: `https://drive.google.com/file/d/${fileId}/view`,
    };
  }

  const folderMatch = trimmed.match(/drive\.google\.com\/drive\/folders\/([A-Za-z0-9_-]{10,})/);
  if (folderMatch && folderMatch[1]) {
    const folderId = folderMatch[1];
    return {
      kind: 'gdrive',
      fileId: folderId,
      embedUrl: `https://drive.google.com/embeddedfolderview?id=${folderId}#grid`,
      openUrl: trimmed,
    };
  }

  // 2. YouTube links
  const ytMatch = trimmed.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{11})/
  );
  if (ytMatch && ytMatch[1]) {
    return {
      kind: 'youtube',
      embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}?rel=0${autoPlay ? '&autoplay=1' : ''}`,
      openUrl: trimmed,
    };
  }

  // 3. Direct MP4 / WebM / Local Bundled Video URL
  return {
    kind: 'direct',
    embedUrl: trimmed,
    openUrl: trimmed,
  };
}

export function RoyalDriveVideoPlayer({
  videoUrl,
  recipientName,
  senderName,
  autoPlay = false,
  playOnVisible = false,
  triggerPlayNonce = 0,
  fitScreen = false,
  onEnded,
}: RoyalDriveVideoPlayerProps) {
  const source = parseRoyalVideoUrl(videoUrl, autoPlay);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const userPausedRef = useRef(false);
  const programmaticPauseRef = useRef(false);

  const [musicMutedForVideo, setMusicMutedForVideo] = useState(false);
  const [needsUnmuteTap, setNeedsUnmuteTap] = useState(false);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);

  const startPlayback = useCallback(async () => {
    const videoEl = videoRef.current;
    if (!videoEl || !source || source.kind !== 'direct') return;

    try {
      // Attempt unmuted playback first (silences background birthday chime cleanly)
      videoEl.muted = false;
      videoEl.volume = 1;
      await videoEl.play();
      soundEngine.stopBirthdayMelody();
      setMusicMutedForVideo(true);
      setNeedsUnmuteTap(false);
      setIsVideoPlaying(true);
    } catch {
      // Strict browser autoplay fallback: start playing muted immediately + show one-tap Unmute pill
      try {
        videoEl.muted = true;
        await videoEl.play();
        setNeedsUnmuteTap(true);
        setIsVideoPlaying(true);
      } catch {
        // Native controls remain available as fallback
      }
    }
  }, [source?.embedUrl, source?.kind]);

  // Immediate autoplay mode (if requested)
  useEffect(() => {
    if (!autoPlay || !source || source.kind !== 'direct') return;
    const timer = window.setTimeout(() => {
      void startPlayback();
    }, 180);
    return () => window.clearTimeout(timer);
  }, [autoPlay, source?.embedUrl, source?.kind, startPlayback]);

  // Auto-play automatically as soon as the user scrolls down from the Royal Farmaan to this video
  useEffect(() => {
    if (!playOnVisible || !source || source.kind !== 'direct') return;
    const containerEl = containerRef.current;
    if (!containerEl || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const videoEl = videoRef.current;
        if (!videoEl) return;

        if (entry.isIntersecting && entry.intersectionRatio >= 0.35) {
          if (!userPausedRef.current && videoEl.paused) {
            void startPlayback();
          }
        } else if (!entry.isIntersecting && !videoEl.paused) {
          programmaticPauseRef.current = true;
          videoEl.pause();
        }
      },
      { threshold: [0, 0.35, 0.65] }
    );

    observer.observe(containerEl);
    return () => observer.disconnect();
  }, [playOnVisible, source?.embedUrl, source?.kind, startPlayback]);

  // Explicit play trigger (e.g. clicking "Scroll to Special Video" button in Farmaan)
  useEffect(() => {
    if (triggerPlayNonce <= 0) return;
    userPausedRef.current = false;
    void startPlayback();
  }, [triggerPlayNonce, startPlayback]);

  if (!source) return null;

  const displayName = recipientName.trim() || 'Best Friend';

  const handleUnmuteVideo = () => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    soundEngine.stopBirthdayMelody();
    setMusicMutedForVideo(true);
    videoEl.muted = false;
    videoEl.volume = 1;
    void videoEl.play().catch(() => {});
    setNeedsUnmuteTap(false);
  };

  const handleToggleBgChime = () => {
    soundEngine.playClick();
    if (!musicMutedForVideo) {
      soundEngine.stopBirthdayMelody();
      setMusicMutedForVideo(true);
    } else {
      soundEngine.playBirthdayMelody(undefined, true);
      setMusicMutedForVideo(false);
    }
  };

  return (
    <motion.div
      ref={containerRef}
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className={`mx-auto w-full px-1 sm:px-2 ${fitScreen ? 'max-w-4xl' : 'max-w-2xl'}`}
    >
      <div className="relative overflow-hidden rounded-2xl border-2 border-[#C8922E]/75 bg-gradient-to-b from-[#1A1025] via-[#120B1B] to-[#0B0712] p-3.5 shadow-[0_24px_70px_rgba(0,0,0,0.85)] sm:p-5">
        {/* Royal Gold Corner Flourishes */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-2.5 top-2.5 text-[10px] text-[#EAB954]"
        >
          ✦
        </span>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-2.5 top-2.5 text-[10px] text-[#EAB954]"
        >
          ✦
        </span>

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#EAB954]/20 pb-3">
          <div>
            <p className="inline-flex items-center gap-1.5 font-mono-tabular text-[10px] font-bold tracking-[0.2em] text-[#EAB954]">
              <Crown className="h-3.5 w-3.5" aria-hidden="true" />
              {isVideoPlaying ? 'NOW PLAYING · SHAHI BIRTHDAY VIDEO' : 'SHAHI VIDEO SANDESH · SPECIAL REEL'}
            </p>
            <h3 className="mt-0.5 font-display text-lg font-semibold text-[#FFF8EB] sm:text-xl">
              Special Birthday Video for {displayName}
            </h3>
          </div>

          <button
            type="button"
            onClick={handleToggleBgChime}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#EAB954]/40 bg-[#22162F] px-3 py-1.5 text-[11px] font-semibold text-[#FFE5A0] transition-colors hover:bg-[#2F1E42] whitespace-nowrap cursor-pointer"
          >
            {musicMutedForVideo ? (
              <>
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                Play Chime
              </>
            ) : (
              <>
                <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                Mute Chime
              </>
            )}
          </button>
        </div>

        {/* Ornate Video Cinema Viewport */}
        <div
          onPointerDown={() => {
            if (!musicMutedForVideo) {
              soundEngine.stopBirthdayMelody();
              setMusicMutedForVideo(true);
            }
          }}
          className={`relative mt-3 flex w-full items-center justify-center overflow-hidden rounded-xl border border-[#EAB954]/45 bg-black shadow-[0_14px_38px_rgba(0,0,0,0.75)] ${
            fitScreen
              ? 'h-[56dvh] max-h-[540px] min-h-[220px]'
              : 'aspect-video max-h-[62vh] min-h-[250px] sm:min-h-[340px]'
          }`}
        >
          {source.kind === 'direct' ? (
            <>
              <video
                ref={videoRef}
                src={source.embedUrl}
                controls
                playsInline
                autoPlay={autoPlay}
                preload="auto"
                onPlay={() => {
                  userPausedRef.current = false;
                  programmaticPauseRef.current = false;
                  setIsVideoPlaying(true);
                  if (videoRef.current && !videoRef.current.muted) {
                    soundEngine.stopBirthdayMelody();
                    setMusicMutedForVideo(true);
                  }
                }}
                onPause={() => {
                  setIsVideoPlaying(false);
                  if (programmaticPauseRef.current) {
                    programmaticPauseRef.current = false;
                  } else if (videoRef.current && !videoRef.current.ended) {
                    userPausedRef.current = true;
                  }
                }}
                onEnded={() => {
                  setIsVideoPlaying(false);
                  onEnded?.();
                }}
                className="h-full w-full bg-black object-contain"
              />

              {needsUnmuteTap && (
                <button
                  type="button"
                  onClick={handleUnmuteVideo}
                  className="absolute bottom-14 left-1/2 z-20 -translate-x-1/2 inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#FFE7A3] bg-[#9E1B32]/95 px-5 py-2 text-xs font-bold text-[#FFF8EB] shadow-[0_8px_28px_rgba(0,0,0,0.8)] transition-transform hover:scale-105 whitespace-nowrap cursor-pointer"
                >
                  <Volume2 className="h-4 w-4 text-[#FFE7A3]" aria-hidden="true" />
                  Tap to Unmute Video Sound
                </button>
              )}
            </>
          ) : (
            <iframe
              src={source.embedUrl}
              title={`Special Birthday Video for ${displayName} from ${senderName}`}
              allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
              allowFullScreen
              className="h-full w-full border-0"
            />
          )}
        </div>

        {/* Footer Caption */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#C6BAD6]">
          <span className="inline-flex items-center gap-1.5">
            <Film className="h-3.5 w-3.5 text-[#EAB954]" aria-hidden="true" />
            Best Wishes from {senderName || 'Mohammad Sameer'}
          </span>

          {source.kind !== 'direct' && (
            <a
              href={source.openUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-[#EAB954] hover:underline"
            >
              Open Full Video
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </motion.div>
  );
}
