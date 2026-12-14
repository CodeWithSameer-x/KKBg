import { ChangeEvent, useEffect, useRef, useState } from 'react';
import { Mic, Pause, Play, Square, Upload, Volume2 } from 'lucide-react';
import { soundEngine } from '../../utils/sound';

interface VoiceNotePlayerProps {
  recipientName: string;
  senderName: string;
  customVoiceNoteUrl?: string;
  canEdit?: boolean;
  onSaveVoiceNote: (url: string) => void;
}

const AUDIO_POSTCARD_LINES = [
  '“Hey {name}... just wanted to leave a quiet voice keepsake right inside your Khazana.”',
  '“I hope today feels warm, unhurried, and full of people who remind you how loved you are.”',
  '“Thank you for every memory we have already made—and here is to the best year of your life ahead.”',
  '“Happy Birthday, always.”',
];

export function VoiceNotePlayer({
  recipientName,
  senderName,
  customVoiceNoteUrl,
  canEdit = false,
  onSaveVoiceNote,
}: VoiceNotePlayerProps) {
  const safeName = recipientName.trim() || 'Best Friend';
  const [isPlayingPostcard, setIsPlayingPostcard] = useState(false);
  const [lineIndex, setLineIndex] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [recordError, setRecordError] = useState('');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    if (!isPlayingPostcard) return;
    const timer = window.setInterval(() => {
      setLineIndex((prev) => {
        if (prev + 1 >= AUDIO_POSTCARD_LINES.length) {
          setIsPlayingPostcard(false);
          soundEngine.stopBirthdayMelody();
          return 0;
        }
        soundEngine.playScrollLineChime();
        return prev + 1;
      });
    }, 3400);
    return () => window.clearInterval(timer);
  }, [isPlayingPostcard]);

  const togglePostcard = () => {
    if (isPlayingPostcard) {
      setIsPlayingPostcard(false);
      soundEngine.stopBirthdayMelody();
    } else {
      setLineIndex(0);
      setIsPlayingPostcard(true);
      soundEngine.playBirthdayMelody(() => setIsPlayingPostcard(false), false);
    }
  };

  const handleUploadAudio = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    soundEngine.playSparkle();
    onSaveVoiceNote(url);
    e.target.value = '';
  };

  const toggleRecording = async () => {
    setRecordError('');
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        onSaveVoiceNote(url);
        stream.getTracks().forEach((t) => t.stop());
        soundEngine.playSparkle();
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      setRecordError('Microphone access was unavailable—you can upload an audio file instead.');
    }
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-[#131E33] p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <p className="text-xs text-[#E0AD48]">Secret Audio Keepsake</p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-[#FBF7EF]">
            Midnight Voice Note Cassette
          </h2>
        </div>

        {canEdit && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={toggleRecording}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                isRecording
                  ? 'bg-[#D64B65] text-[#FBF7EF]'
                  : 'border border-white/15 bg-[#0F192B] text-[#FBF7EF] hover:border-[#E0AD48]'
              }`}
            >
              {isRecording ? (
                <>
                  <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  Stop Recording
                </>
              ) : (
                <>
                  <Mic className="h-3.5 w-3.5 text-[#E0AD48]" aria-hidden="true" />
                  Record Voice Note
                </>
              )}
            </button>

            <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-[#0F192B] px-3.5 py-2 text-xs font-medium text-[#C7D0DF] transition-colors hover:border-[#E0AD48] hover:text-[#FBF7EF] whitespace-nowrap">
              <Upload className="h-3.5 w-3.5 text-[#E0AD48]" aria-hidden="true" />
              Upload Audio
              <input
                type="file"
                accept="audio/*"
                onChange={handleUploadAudio}
                className="sr-only"
              />
            </label>
          </div>
        )}
      </div>

      {recordError && (
        <p role="alert" className="mt-3 text-xs text-[#F28497]">
          {recordError}
        </p>
      )}

      {customVoiceNoteUrl ? (
        <div className="mt-6 space-y-3 rounded-xl border border-[#E0AD48]/30 bg-[#0B1220] p-5">
          <div className="flex items-center gap-2 text-xs text-[#E0AD48]">
            <Volume2 className="h-4 w-4" aria-hidden="true" />
            <span>Personal Voice Recording from {senderName}</span>
          </div>
          <audio src={customVoiceNoteUrl} controls className="w-full" />
        </div>
      ) : (
        <div className="mt-6 flex flex-col items-center justify-between gap-6 rounded-xl border border-white/10 bg-[#0B1220] p-6 sm:flex-row">
          <button
            type="button"
            onClick={togglePostcard}
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#E0AD48] text-[#0B1220] shadow-lg transition-transform hover:scale-105 cursor-pointer"
            aria-label={isPlayingPostcard ? 'Pause voice postcard' : 'Play voice postcard'}
          >
            {isPlayingPostcard ? (
              <Pause className="h-6 w-6" />
            ) : (
              <Play className="h-6 w-6 translate-x-0.5" />
            )}
          </button>

          <div className="flex-1 text-center sm:text-left">
            <p className="font-display text-lg text-[#FBF7EF]">
              {AUDIO_POSTCARD_LINES[lineIndex].replace(/\{name\}/g, safeName)}
            </p>
            <p className="mt-1.5 text-xs text-[#9AA6BC]">
              {isPlayingPostcard
                ? `Playing Music-Box Voice Postcard · Track 0${lineIndex + 1} of 0${AUDIO_POSTCARD_LINES.length}`
                : canEdit
                ? 'Tap Play to listen, or record / upload your own voice note above.'
                : `Tap Play to listen to this midnight audio keepsake from ${senderName}.`}
            </p>
          </div>

          {/* Animated Soundwave Bars */}
          <div aria-hidden="true" className="flex h-10 items-end gap-1">
            {[45, 85, 60, 100, 70, 90, 50, 75].map((h, i) => (
              <span
                key={i}
                style={{
                  height: isPlayingPostcard ? `${h}%` : '24%',
                  transitionDelay: `${i * 45}ms`,
                }}
                className="w-1.5 rounded-full bg-[#E0AD48] transition-all duration-300"
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
