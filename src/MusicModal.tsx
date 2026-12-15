import { useEffect, useRef } from 'react';
import type { Track } from './tracks';

type MusicModalProps = {
  open: boolean;
  tracks: Track[];
  currentIndex: number;
  playing: boolean;
  currentTime: number;
  duration: number;
  onClose: () => void;
  onSelectTrack: (index: number) => void;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (time: number) => void;
};

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export default function MusicModal({
  open,
  tracks,
  currentIndex,
  playing,
  currentTime,
  duration,
  onClose,
  onSelectTrack,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
}: MusicModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeButtonRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [open, onClose]);

  if (!open || tracks.length === 0) return null;

  const current = tracks[currentIndex] ?? tracks[0];

  return (
    <div
      className="guide-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="music-modal-title"
      onPointerDown={e => e.stopPropagation()}
      onPointerMove={e => e.stopPropagation()}
      onPointerUp={e => e.stopPropagation()}
      onClick={onClose}
    >
      <div className="guide-modal music-modal" onClick={e => e.stopPropagation()}>
        <button
          ref={closeButtonRef}
          type="button"
          className="guide-close"
          aria-label="Đóng trình phát nhạc"
          onClick={onClose}
        >
          ×
        </button>

        <div className="music-now-playing">
          <div className="music-disc-wrap" data-playing={playing}>
            <img src={current.cover} alt={current.title} className="music-disc" />
            <span className="music-disc-center" aria-hidden="true" />
          </div>

          <div className="music-meta">
            <span className="music-badge">
              {playing ? 'Đang phát' : 'Tạm dừng'}
            </span>
            <h1 id="music-modal-title" className="music-title">
              {current.title}
            </h1>

            <div className="music-progress">
              <input
                type="range"
                min={0}
                max={duration || 0}
                step={0.5}
                value={Math.min(currentTime, duration || 0)}
                aria-label="Tiến độ bài hát"
                onChange={e => onSeek(Number(e.target.value))}
              />
              <div className="music-times">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            <div className="music-controls">
              <button type="button" className="music-btn" aria-label="Bài trước" onClick={onPrev}>
                <i className="fa-solid fa-backward-step" aria-hidden="true" />
              </button>
              <button
                type="button"
                className="music-btn music-btn-primary"
                aria-label={playing ? 'Tạm dừng' : 'Phát nhạc'}
                onClick={onTogglePlay}
              >
                <i className={playing ? 'fa-solid fa-pause' : 'fa-solid fa-play'} aria-hidden="true" />
              </button>
              <button type="button" className="music-btn" aria-label="Bài tiếp theo" onClick={onNext}>
                <i className="fa-solid fa-forward-step" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <div className="music-playlist">
          <h2>Danh sách bài hát ({tracks.length})</h2>
          <ul>
            {tracks.map((track, idx) => {
              const active = idx === currentIndex;
              return (
                <li key={track.id}>
                  <button
                    type="button"
                    className="music-track"
                    data-active={active}
                    onClick={() => onSelectTrack(idx)}
                  >
                    <img src={track.cover} alt="" className="music-track-thumb" data-playing={active && playing} />
                    <span className="music-track-title">{track.title}</span>
                    {active && (
                      <i
                        className={playing ? 'fa-solid fa-volume-high music-track-icon' : 'fa-solid fa-pause music-track-icon'}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
