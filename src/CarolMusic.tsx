import { useCallback, useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react';
import MusicModal from './MusicModal';
import { TRACKS } from './tracks';

const preference = 'nungyeol.carols.off';

export type CarolMusicHandle = {
  start: () => void;
};

type CarolMusicProps = {
  ref?: Ref<CarolMusicHandle>;
  webcamOn?: boolean;
  onToggleWebcam?: () => void;
  onOpenGuide?: () => void;
};

export default function CarolMusic({ ref, webcamOn = false, onToggleWebcam, onOpenGuide }: CarolMusicProps) {
  const [playing, setPlaying] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);
  const autoplayNextRef = useRef(false);

  const currentTrack = TRACKS[currentIndex] ?? TRACKS[0];

  const setAudioState = useCallback((on: boolean) => {
    const audio = audioRef.current;
    if (!audio) return;
    if (on) {
      void audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    } else {
      audio.pause();
      setPlaying(false);
    }
    try {
      localStorage.setItem(preference, on ? '0' : '1');
    } catch {
      /* Keep the choice for this visit. */
    }
  }, []);

  const selectTrack = useCallback((index: number) => {
    if (TRACKS.length === 0) return;
    const target = ((index % TRACKS.length) + TRACKS.length) % TRACKS.length;
    if (target === currentIndex) {
      setAudioState(!playing);
      return;
    }
    autoplayNextRef.current = true;
    setCurrentTime(0);
    setDuration(0);
    setCurrentIndex(target);
  }, [currentIndex, playing, setAudioState]);

  const stepTrack = useCallback((delta: number) => {
    if (TRACKS.length === 0) return;
    autoplayNextRef.current = true;
    setCurrentTime(0);
    setDuration(0);
    setCurrentIndex(prev => (prev + delta + TRACKS.length) % TRACKS.length);
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !autoplayNextRef.current) return;
    autoplayNextRef.current = false;
    audio.currentTime = 0;
    void audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  }, [currentIndex]);

  useImperativeHandle(ref, () => ({
    start() {
      setAudioState(true);
    },
  }), [setAudioState]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) return;
      const lower = event.key.toLowerCase();
      if (lower === 'm') {
        setAudioState(!playing);
      }
      if (lower === 'o') {
        setModalOpen(prev => !prev);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [playing, setAudioState]);

  const label = playing ? 'Mở trình phát nhạc (Đang phát)' : 'Mở trình phát nhạc';
  return (
    <>
      <div
        className="radio-dock"
        onPointerDown={e => e.stopPropagation()}
        onPointerMove={e => e.stopPropagation()}
        onPointerUp={e => e.stopPropagation()}
      >
        <audio
          ref={audioRef}
          src={currentTrack?.src}
          preload="metadata"
          onTimeUpdate={e => setCurrentTime(e.currentTarget.currentTime)}
          onLoadedMetadata={e => setDuration(e.currentTarget.duration || 0)}
          onEnded={() => stepTrack(1)}
        />
        {onToggleWebcam && (
          <button
            type="button"
            className="carol-control webcam-trigger"
            aria-label={webcamOn ? 'Tắt chế độ Webcam' : 'Bật chế độ Webcam'}
            aria-pressed={webcamOn}
            title={webcamOn ? 'Tắt Webcam (X)' : 'Bật Webcam (C)'}
            data-active={webcamOn}
            onClick={onToggleWebcam}
          >
            <span><i className="fa-solid fa-video" aria-hidden="true" /></span>
          </button>
        )}
        {onOpenGuide && (
          <button
            type="button"
            className="carol-control guide-trigger"
            aria-label="Mở hướng dẫn"
            title="Mở hướng dẫn (I)"
            onClick={onOpenGuide}
          >
            <i className="fa-regular fa-circle-question" aria-hidden="true" />
          </button>
        )}
        <button
          type="button"
          className="carol-control"
          aria-label={label}
          aria-expanded={modalOpen}
          title={label}
          data-playing={playing}
          onClick={() => setModalOpen(prev => !prev)}
        >
          <span><i className="fa-solid fa-music" aria-hidden="true" /></span>
        </button>
      </div>

      <MusicModal
        open={modalOpen}
        tracks={TRACKS}
        currentIndex={currentIndex}
        playing={playing}
        currentTime={currentTime}
        duration={duration}
        onClose={() => setModalOpen(false)}
        onSelectTrack={selectTrack}
        onTogglePlay={() => setAudioState(!playing)}
        onPrev={() => stepTrack(-1)}
        onNext={() => stepTrack(1)}
        onSeek={time => {
          if (audioRef.current) audioRef.current.currentTime = time;
          setCurrentTime(time);
        }}
      />
    </>
  );
}
