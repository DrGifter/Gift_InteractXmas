import { useCallback, useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useFrame } from '@react-three/fiber';
import Swarm from './Swarm';
import FallingSnow from './FallingSnow';
import CarolMusic, { type CarolMusicHandle } from './CarolMusic';
import GuideModal from './GuideModal';
import { FIST_GREETING, handSelection, preview, type FieldInput } from './input';
import type { HandPose } from './hand';
import './style.css';

const TAP_FIGURES = [1, 2, 3, 4, 5, FIST_GREETING] as const;

type FieldHandle = {
  toggleWebcam: () => void;
};

function Field({ ref, onCameraChange }: { ref?: Ref<FieldHandle>; onCameraChange: (active: boolean, message: string) => void }) {
  const input = useRef<FieldInput>(preview(0));
  const hand = useRef<HandPose | null>(null);
  const pointer = useRef({ x: 0.5, y: 0.5, used: -Infinity, down: false, dragging: false, releasedOpen: false });
  const keyboardFigure = useRef<number | null>(null);
  const touchFigure = useRef<number | null>(null);
  const tapIndex = useRef(-1);
  const sequenceStart = useRef<number | null>(null);
  const handFigure = useRef(0);
  const camera = useRef<null | 'starting' | (() => void)>(null);
  const toggleCameraRef = useRef<() => void>(() => {});
  const onCameraChangeRef = useRef(onCameraChange);
  onCameraChangeRef.current = onCameraChange;

  useImperativeHandle(ref, () => ({
    toggleWebcam() {
      toggleCameraRef.current();
    },
  }));

  useEffect(() => {
    let disposed = false;
    const p = pointer.current;
    const select = handSelection();
    async function enableCamera() {
      if (camera.current) return;
      if (!navigator.mediaDevices?.getUserMedia) {
        onCameraChangeRef.current(false, 'Thiết bị không hỗ trợ Webcam');
        return;
      }
      camera.current = 'starting';
      try {
        const { startHandTracking } = await import('./hand');
        if (disposed) return;
        const stop = await startHandTracking(pose => {
          hand.current = pose;
          handFigure.current = select(pose, performance.now());
          if (pose) sequenceStart.current = null;
        });
        if (disposed || camera.current !== 'starting') stop();
        else {
          camera.current = stop;
          onCameraChangeRef.current(true, 'Đã bật chế độ Webcam');
        }
      } catch {
        camera.current = null;
        onCameraChangeRef.current(false, 'Không thể bật Webcam');
      }
    }
    function locate(e: PointerEvent) {
      p.x = e.clientX / window.innerWidth;
      p.y = e.clientY / window.innerHeight;
      p.used = performance.now();
    }
    let startX = 0, startY = 0;
    function down(e: PointerEvent) {
      if (!e.isPrimary || e.button !== 0) return;
      locate(e);
      keyboardFigure.current = null;
      sequenceStart.current = null;
      startX = e.clientX;
      startY = e.clientY;
      p.down = true;
      p.dragging = false;
      p.releasedOpen = false;
    }
    function move(e: PointerEvent) {
      if (!e.isPrimary || keyboardFigure.current !== null) return;
      locate(e);
      if (p.down && Math.hypot(e.clientX - startX, e.clientY - startY) > 10) {
        p.dragging = true;
        touchFigure.current = null;
      }
      p.releasedOpen = false;
    }
    function up(e: PointerEvent) {
      if (!e.isPrimary) return;
      locate(e);
      if (window.innerWidth <= 768 && !camera.current && !p.dragging) {
        tapIndex.current = (tapIndex.current + 1) % TAP_FIGURES.length;
        touchFigure.current = TAP_FIGURES[tapIndex.current];
        p.releasedOpen = false;
      } else {
        p.releasedOpen = !p.dragging;
      }
      p.down = p.dragging = false;
    }
    function reset() {
      p.down = p.dragging = false;
      p.used = -Infinity;
      keyboardFigure.current = null;
      touchFigure.current = null;
      sequenceStart.current = null;
    }
    function disableCamera(notify = false) {
      const active = camera.current;
      if (!active) return;
      if (typeof active === 'function') active();
      camera.current = null;
      hand.current = null;
      handFigure.current = 0;
      if (notify) onCameraChangeRef.current(false, 'Đã tắt chế độ Webcam');
    }
    toggleCameraRef.current = () => {
      if (camera.current) disableCamera(true);
      else {
        keyboardFigure.current = null;
        touchFigure.current = null;
        sequenceStart.current = null;
        void enableCamera();
      }
    };
    function key(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const lower = e.key.toLowerCase();
      if (lower === 'c') {
        keyboardFigure.current = null;
        touchFigure.current = null;
        sequenceStart.current = null;
        void enableCamera();
      }
      if (lower === 'x') {
        disableCamera(true);
      }
      if (e.key === 'Escape') reset();
      if (/^[0-5]$/.test(e.key)) {
        sequenceStart.current = null;
        keyboardFigure.current = e.key === '0' ? FIST_GREETING : Number(e.key);
      }
      if (e.key === '6') {
        keyboardFigure.current = null;
        sequenceStart.current = performance.now();
      }
    }
    function stopCamera() {
      disposed = true;
      disableCamera();
    }
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', reset);
    window.addEventListener('blur', reset);
    window.addEventListener('keydown', key);
    window.addEventListener('pagehide', stopCamera);
    const restore = () => { disposed = false; };
    window.addEventListener('pageshow', restore);
    return () => {
      stopCamera();
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', reset);
      window.removeEventListener('blur', reset);
      window.removeEventListener('keydown', key);
      window.removeEventListener('pagehide', stopCamera);
      window.removeEventListener('pageshow', restore);
    };
  }, []);

  useFrame(({clock}) => {
    const now = performance.now(), p = pointer.current;
    if (sequenceStart.current !== null) {
      const sequence = [FIST_GREETING, 1, 2, 3, 4, 5] as const;
      const index = Math.floor((now - sequenceStart.current) / 5000) % sequence.length;
      Object.assign(input.current, {x: .5, y: .5, gesture: 'stream', openness: .45, strength: 1, tips: undefined, figure: sequence[index]});
    } else if (hand.current && keyboardFigure.current === null) {
      Object.assign(input.current, hand.current, {strength: 1, figure: handFigure.current});
    } else if (keyboardFigure.current !== null) {
      Object.assign(input.current, {x: .5, y: .5, gesture: 'stream', openness: .45, strength: 1, tips: undefined, figure: keyboardFigure.current});
    } else if (touchFigure.current !== null && !camera.current && window.innerWidth <= 768) {
      Object.assign(input.current, {x: .5, y: .5, gesture: 'stream', openness: .45, strength: 1, tips: undefined, figure: touchFigure.current});
    } else if (p.down || now - p.used < 6500) {
      const small = window.innerWidth <= 768;
      const gesture = small ? 'stream' : (p.down && !p.dragging ? 'fist' : p.releasedOpen ? 'open' : 'stream');
      Object.assign(input.current, {x:p.x, y:p.y, gesture, openness: gesture === 'fist' ? 0 : gesture === 'open' ? 1 : 0.45, strength:1, tips:undefined, figure:gesture === 'fist' ? FIST_GREETING : 0});
    } else {
      Object.assign(input.current, preview(clock.elapsedTime));
    }
  }, -2);
  return <Swarm input={input}/>;
}

function App() {
  const [guideOpen, setGuideOpen] = useState(true);
  const [webcamOn, setWebcamOn] = useState(false);
  const [statusToast, setStatusToast] = useState<string | null>(null);
  const toastTimer = useRef<number>(0);
  const fieldRef = useRef<FieldHandle>(null);
  const musicRef = useRef<CarolMusicHandle>(null);
  const hasStartedMusic = useRef(false);

  const handleCameraChange = useCallback((active: boolean, message: string) => {
    setWebcamOn(active);
    setStatusToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setStatusToast(null), 2000);
  }, []);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const handleCloseGuide = useCallback(() => {
    setGuideOpen(false);
    if (!hasStartedMusic.current) {
      hasStartedMusic.current = true;
      musicRef.current?.start();
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      if (e.key.toLowerCase() === 'i') {
        if (guideOpen) handleCloseGuide();
        else setGuideOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [guideOpen, handleCloseGuide]);

  return <main aria-label="눈결 입자 공간">
    <p className="sr-only" id="instructions">숫자키로 1 눈사람, 2 트리, 3 루돌프, 4 선물 상자, 5 눈송이 별을 고릅니다. Escape로 선택을 풉니다. 화면을 누르고 카메라를 허용하면 펼친 손가락 수로도 고를 수 있습니다. 손을 반 초 멈추면 모양이 만들어집니다. 검지를 움직이면 눈이 손끝을 따라오고, 손바닥을 펼쳐 움직이면 고리로 퍼집니다. 주먹을 쥐거나 화면을 길게 누르면 눈 입자가 루돌프가 끄는 썰매에 탄 산타를 그리고, 그 위에 Merry Christmas를 씁니다.</p>
    <p id="music-help" className="sr-only">배경 음악을 켜고 끕니다. 음표 버튼이나 M 키로 음악을 제어할 수 있습니다.</p>
    <Canvas dpr={[1, 1.75]} gl={{alpha: false, antialias: false, powerPreference: 'high-performance'}} aria-label="손동작으로 움직이는 눈 입자" aria-describedby="instructions music-help" tabIndex={0} fallback={<span>WebGL 2를 지원하는 브라우저에서 열어 주세요.</span>}>
      <color attach="background" args={['#03070d']}/>
      <FallingSnow/>
      <Field ref={fieldRef} onCameraChange={handleCameraChange}/>
    </Canvas>
    {statusToast && (
      <div key={statusToast} className="status-toast" role="status" aria-live="polite">
        {statusToast}
      </div>
    )}
    <CarolMusic
      ref={musicRef}
      webcamOn={webcamOn}
      onToggleWebcam={() => fieldRef.current?.toggleWebcam()}
      onOpenGuide={() => setGuideOpen(true)}
    />
    <GuideModal open={guideOpen} onClose={handleCloseGuide}/>
  </main>;
}

createRoot(document.getElementById('root')!).render(<App/>);
