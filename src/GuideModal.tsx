import { useEffect, useRef } from 'react';
import logoUrl from './asset/Logo.png';

type GuideModalProps = {
  open: boolean;
  onClose: () => void;
};

const SHAPES = [
  ['0', 'Ông già Noel'],
  ['1', 'Người tuyết'],
  ['2', 'Cây thông'],
  ['3', 'Tuần lộc'],
  ['4', 'Hộp quà'],
  ['5', 'Bông tuyết'],
] as const;

export default function GuideModal({ open, onClose }: GuideModalProps) {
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

  if (!open) return null;

  return (
    <div
      className="guide-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-title"
      onPointerDown={e => e.stopPropagation()}
      onPointerMove={e => e.stopPropagation()}
      onPointerUp={e => e.stopPropagation()}
      onClick={onClose}
    >
      <div className="guide-modal" onClick={e => e.stopPropagation()}>
        <button
          ref={closeButtonRef}
          type="button"
          className="guide-close"
          aria-label="Đóng hướng dẫn"
          onClick={onClose}
        >
          ×
        </button>

        <div className="guide-header">
          <img src={logoUrl} alt="Interactive Christmas Logo" className="guide-logo" />
          <div>
            <h1 id="guide-title" className="guide-title">
              Interactive Christmas
            </h1>
            <p className="guide-subtitle">
              Điều khiển 100.000 hạt tuyết bằng tay, chuột hoặc phím tắt
            </p>
          </div>
        </div>

        <div className="guide-grid">
          <section className="guide-card">
            <h2 className="guide-desktop-only">Webcam · Phím <kbd>C</kbd></h2>
            <h2 className="guide-mobile-only">Webcam · Nút <i className="fa-solid fa-video" aria-hidden="true" /></h2>
            <ul>
              <li><span>☝️ Trỏ tay</span><span>Dẫn tuyết</span></li>
              <li><span>✋ Xòe tay</span><span>Vòng xoáy</span></li>
              <li><span>✊ Nắm đấm</span><span>Ông già Noel</span></li>
              <li><span>🖐️ 1–5 ngón (0.5s)</span><span>Xếp hình</span></li>
            </ul>
          </section>

          <section className="guide-card guide-desktop-only">
            <h2>Chuột / Cảm ứng</h2>
            <ul>
              <li><span>Kéo</span><span>Vẽ dải tuyết</span></li>
              <li><span>Nhấn giữ</span><span>Ông già Noel</span></li>
              <li><span>Chạm thả</span><span>Vòng xoáy</span></li>
            </ul>
          </section>

          <section className="guide-card guide-mobile-only">
            <h2>Chạm màn hình</h2>
            <ul>
              <li><span>Chạm</span><span>Đổi hình lần lượt</span></li>
              <li><span>Di chuyển tay</span><span>Dải tuyết theo tay</span></li>
              <li><span>Nút góc phải</span><span>Nhạc &amp; Webcam</span></li>
            </ul>
          </section>
        </div>

        <section className="guide-card guide-keys-card">
          <h2>Phím tắt nhanh</h2>
          <div className="guide-keys-split">
            <div className="guide-chips">
              {SHAPES.map(([key, label]) => (
                <span key={key} className="guide-chip">
                  <kbd>{key}</kbd> {label}
                </span>
              ))}
              <span className="guide-chip"><kbd>6</kbd> Lặp 0–5 (5s/hình)</span>
            </div>
            <div className="guide-chips">
              <span className="guide-chip"><kbd>C</kbd> Bật Webcam</span>
              <span className="guide-chip"><kbd>X</kbd> Tắt Webcam</span>
              <span className="guide-chip"><kbd>Esc</kbd> Tự do</span>
              <span className="guide-chip"><kbd>M</kbd> Nhạc ♫</span>
              <span className="guide-chip"><kbd>O</kbd> Danh sách nhạc</span>
              <span className="guide-chip"><kbd>I</kbd> Hướng dẫn</span>
            </div>
          </div>
        </section>

        <div className="guide-credit">
          <span>Tác giả: @2lazzzy</span>
          <span>Điều chỉnh: @Dr.Gifter</span>
        </div>
      </div>
    </div>
  );
}
