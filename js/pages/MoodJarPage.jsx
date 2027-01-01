(() => {
  const { useState, useEffect, useRef, useMemo, useCallback } = React;
  window.Dearie = window.Dearie || {};

  const STUDIO_STORAGE_KEY = 'dearie_moodjar_studio_v1';
  const MAX_CHARMS = 28;

  const EMOTIONS = [
    // Bright & Positive (6 unique pastel colors & 6 unique shapes)
    { id: 'joyful', label: 'Joyful', group: 'bright', color: '#FFE382', glow: 'rgba(255, 227, 130, 0.62)', shape: 'sun', mapMood: 'happy' },
    { id: 'grateful', label: 'Grateful', group: 'bright', color: '#FFB8C9', glow: 'rgba(255, 184, 201, 0.62)', shape: 'heart', mapMood: 'grateful' },
    { id: 'loved', label: 'Loved', group: 'bright', color: '#FFACE4', glow: 'rgba(255, 172, 228, 0.62)', shape: 'flower', mapMood: 'loved' },
    { id: 'excited', label: 'Excited', group: 'bright', color: '#FFC48C', glow: 'rgba(255, 196, 140, 0.62)', shape: 'star', mapMood: 'excited' },
    { id: 'proud', label: 'Proud', group: 'bright', color: '#FFF0A6', glow: 'rgba(255, 240, 166, 0.60)', shape: 'crown', mapMood: 'happy' },
    { id: 'hopeful', label: 'Hopeful', group: 'bright', color: '#B6F5D8', glow: 'rgba(182, 245, 216, 0.60)', shape: 'sparkle', mapMood: 'peaceful' },

    // Calm & In-Between (6 unique pastel colors & 6 unique shapes)
    { id: 'peaceful', label: 'Peaceful', group: 'calm', color: '#A7F3D0', glow: 'rgba(167, 243, 208, 0.58)', shape: 'cloud', mapMood: 'peaceful' },
    { id: 'cozy', label: 'Cozy', group: 'calm', color: '#F6D7B8', glow: 'rgba(246, 215, 184, 0.58)', shape: 'clover', mapMood: 'peaceful' },
    { id: 'nostalgic', label: 'Nostalgic', group: 'calm', color: '#E6C7FF', glow: 'rgba(230, 199, 255, 0.58)', shape: 'butterfly', mapMood: 'grateful' },
    { id: 'daydreaming', label: 'Daydreaming', group: 'calm', color: '#C2E7FF', glow: 'rgba(194, 231, 255, 0.58)', shape: 'planet', mapMood: 'peaceful' },
    { id: 'curious', label: 'Curious', group: 'calm', color: '#AEECEB', glow: 'rgba(174, 236, 235, 0.58)', shape: 'diamond', mapMood: 'excited' },
    { id: 'neutral', label: 'Neutral', group: 'calm', color: '#DCE5F2', glow: 'rgba(220, 229, 242, 0.50)', shape: 'orb', mapMood: 'neutral' },

    // Heavy & Negative (6 unique pastel colors & 6 unique shapes)
    { id: 'tired', label: 'Tired', group: 'heavy', color: '#C9B6FF', glow: 'rgba(201, 182, 255, 0.58)', shape: 'moon', mapMood: 'tired' },
    { id: 'sad', label: 'Sad', group: 'heavy', color: '#A6DCFF', glow: 'rgba(166, 220, 255, 0.58)', shape: 'drop', mapMood: 'sad' },
    { id: 'anxious', label: 'Anxious', group: 'heavy', color: '#FFAFA3', glow: 'rgba(255, 175, 163, 0.58)', shape: 'bolt', mapMood: 'anxious' },
    { id: 'overwhelmed', label: 'Overwhelmed', group: 'heavy', color: '#D6B8E8', glow: 'rgba(214, 184, 232, 0.58)', shape: 'spiral', mapMood: 'anxious' },
    { id: 'lonely', label: 'Lonely', group: 'heavy', color: '#9EC2F0', glow: 'rgba(158, 194, 240, 0.58)', shape: 'feather', mapMood: 'sad' },
    { id: 'frustrated', label: 'Frustrated', group: 'heavy', color: '#FF9AA4', glow: 'rgba(255, 154, 164, 0.58)', shape: 'gem', mapMood: 'anxious' }
  ];

  const EMOTION_MAP = EMOTIONS.reduce((acc, e) => {
    acc[e.id] = e;
    return acc;
  }, {});

  const GROUP_TABS = [
    { id: 'bright', label: 'Bright & Positive', dot: '#FFE382' },
    { id: 'calm', label: 'Calm & In-Between', dot: '#A7F3D0' },
    { id: 'heavy', label: 'Heavy & Negative', dot: '#C9B6FF' }
  ];

  const JAR_STYLES = [
    { id: 'mason', label: 'Mason' },
    { id: 'terrarium', label: 'Terrarium' },
    { id: 'apothecary', label: 'Apothecary' }
  ];

  const SHAPE_MODES = [
    { id: 'mixed', label: 'Unique' },
    { id: 'orb', label: 'Orbs' },
    { id: 'heart', label: 'Hearts' },
    { id: 'star', label: 'Stars' }
  ];

  const CharmSvg = ({ shape, color, darkMode }) => {
    const stroke = darkMode ? 'rgba(255,255,255,0.62)' : 'rgba(52,49,47,0.16)';
    const common = { fill: color, stroke, strokeWidth: 1.6, strokeLinejoin: 'round', strokeLinecap: 'round' };

    switch (shape) {
      case 'sun':
        return (
          <svg viewBox="0 0 48 48" className="w-full h-full overflow-visible pointer-events-none">
            <path
              d="M24 4L27.8 11.2L35.8 9.2L34.8 17.4L42.4 20.6L37.4 27L40.8 34.4L32.8 35.6L30.8 43.4L24 39L17.2 43.4L15.2 35.6L7.2 34.4L10.6 27L5.6 20.6L13.2 17.4L12.2 9.2L20.2 11.2L24 4Z"
              {...common}
            />
            <circle cx="20" cy="19" r="3" fill="rgba(255,255,255,0.62)" />
          </svg>
        );
      case 'heart':
        return (
          <svg viewBox="0 0 48 48" className="w-full h-full overflow-visible pointer-events-none">
            <path
              d="M24 41C24 41 6 30.2 6 17.5C6 11.4 10.6 7 16.2 7C19.8 7 22.6 8.9 24 11.6C25.4 8.9 28.2 7 31.8 7C37.4 7 42 11.4 42 17.5C42 30.2 24 41 24 41Z"
              {...common}
            />
            <ellipse cx="15.5" cy="15.5" rx="3.2" ry="1.8" transform="rotate(-28 15.5 15.5)" fill="rgba(255,255,255,0.65)" />
          </svg>
        );
      case 'flower':
        return (
          <svg viewBox="0 0 48 48" className="w-full h-full overflow-visible pointer-events-none">
            <circle cx="24" cy="13" r="8" {...common} />
            <circle cx="34.5" cy="20.6" r="8" {...common} />
            <circle cx="30.5" cy="33" r="8" {...common} />
            <circle cx="17.5" cy="33" r="8" {...common} />
            <circle cx="13.5" cy="20.6" r="8" {...common} />
            <circle cx="24" cy="24" r="6.2" fill="rgba(255,255,255,0.72)" stroke={stroke} strokeWidth="1.2" />
          </svg>
        );
      case 'star':
        return (
          <svg viewBox="0 0 48 48" className="w-full h-full overflow-visible pointer-events-none">
            <path
              d="M24 5.5L29.4 16.6L41.6 18.4L32.8 27L34.9 39.2L24 33.4L13.1 39.2L15.2 27L6.4 18.4L18.6 16.6L24 5.5Z"
              {...common}
            />
            <circle cx="20.5" cy="17.5" r="2.3" fill="rgba(255,255,255,0.62)" />
          </svg>
        );
      case 'crown':
        return (
          <svg viewBox="0 0 48 48" className="w-full h-full overflow-visible pointer-events-none">
            <path
              d="M8 35L6 16L16.5 23L24 11L31.5 23L42 16L40 35C40 36.7 38.7 38 37 38H11C9.3 38 8 36.7 8 35Z"
              {...common}
            />
            <circle cx="24" cy="27.5" r="2.6" fill="rgba(255,255,255,0.7)" />
          </svg>
        );
      case 'sparkle':
        return (
          <svg viewBox="0 0 48 48" className="w-full h-full overflow-visible pointer-events-none">
            <path
              d="M24 4C25.8 15.5 32.5 22.2 44 24C32.5 25.8 25.8 32.5 24 44C22.2 32.5 15.5 25.8 4 24C15.5 22.2 22.2 15.5 24 4Z"
              {...common}
            />
            <circle cx="22" cy="20" r="2.5" fill="rgba(255,255,255,0.72)" />
          </svg>
        );
      case 'cloud':
        return (
          <svg viewBox="0 0 48 48" className="w-full h-full overflow-visible pointer-events-none">
            <path
              d="M14 36H35.5C39.6 36 43 32.8 43 28.8C43 25.1 40.1 22.1 36.4 21.8C35.2 15.6 29.8 11 23.2 11C17.2 11 12.2 15.1 10.7 20.6C7.4 21.5 5 24.5 5 28.1C5 32.5 9 36 14 36Z"
              {...common}
            />
            <ellipse cx="20" cy="18.5" rx="4.2" ry="2" transform="rotate(-15 20 18.5)" fill="rgba(255,255,255,0.62)" />
          </svg>
        );
      case 'clover':
        return (
          <svg viewBox="0 0 48 48" className="w-full h-full overflow-visible pointer-events-none">
            <circle cx="24" cy="14.5" r="8.5" {...common} />
            <circle cx="33.5" cy="24" r="8.5" {...common} />
            <circle cx="24" cy="33.5" r="8.5" {...common} />
            <circle cx="14.5" cy="24" r="8.5" {...common} />
            <circle cx="21.5" cy="20.5" r="2.6" fill="rgba(255,255,255,0.65)" />
          </svg>
        );
      case 'butterfly':
        return (
          <svg viewBox="0 0 48 48" className="w-full h-full overflow-visible pointer-events-none">
            <path
              d="M24 22C21 12 10 9 7.5 16.5C5.5 22.5 12 26 17 25.5C11 27.5 9 35 14.5 38.5C19 41.2 23 36 24 30.5C25 36 29 41.2 33.5 38.5C39 35 37 27.5 31 25.5C36 26 42.5 22.5 40.5 16.5C38 9 27 12 24 22Z"
              {...common}
            />
            <ellipse cx="24" cy="26" rx="2" ry="7.5" fill="rgba(255,255,255,0.7)" />
          </svg>
        );
      case 'planet':
        return (
          <svg viewBox="0 0 48 48" className="w-full h-full overflow-visible pointer-events-none">
            <circle cx="24" cy="24" r="14" {...common} />
            <ellipse
              cx="24"
              cy="25"
              rx="21"
              ry="5.5"
              transform="rotate(-22 24 25)"
              fill="none"
              stroke={darkMode ? 'rgba(255,255,255,0.82)' : 'rgba(52,49,47,0.35)'}
              strokeWidth="2.4"
            />
            <ellipse cx="19" cy="18" rx="3.4" ry="2" transform="rotate(-28 19 18)" fill="rgba(255,255,255,0.68)" />
          </svg>
        );
      case 'diamond':
        return (
          <svg viewBox="0 0 48 48" className="w-full h-full overflow-visible pointer-events-none">
            <path d="M24 5L40 24L24 43L8 24L24 5Z" {...common} />
            <path d="M24 11L30 22H18L24 11Z" fill="rgba(255,255,255,0.5)" />
          </svg>
        );
      case 'moon':
        return (
          <svg viewBox="0 0 48 48" className="w-full h-full overflow-visible pointer-events-none">
            <path
              d="M35.5 31.8C27.2 31.8 20.5 25.1 20.5 16.8C20.5 13 21.9 9.5 24.3 6.8C15.5 7.5 8.5 14.9 8.5 24C8.5 33.5 16.2 41.2 25.7 41.2C32.4 41.2 38.2 37.3 41 31.6C39.3 31.7 37.4 31.8 35.5 31.8Z"
              {...common}
            />
            <circle cx="15" cy="21" r="2.2" fill="rgba(255,255,255,0.6)" />
          </svg>
        );
      case 'drop':
        return (
          <svg viewBox="0 0 48 48" className="w-full h-full overflow-visible pointer-events-none">
            <path
              d="M24 5.5C24 5.5 10 20.8 10 29.5C10 37.2 16.3 42.5 24 42.5C31.7 42.5 38 37.2 38 29.5C38 20.8 24 5.5 24 5.5Z"
              {...common}
            />
            <ellipse cx="18.2" cy="27.5" rx="2.2" ry="4.5" transform="rotate(-14 18.2 27.5)" fill="rgba(255,255,255,0.65)" />
          </svg>
        );
      case 'bolt':
        return (
          <svg viewBox="0 0 48 48" className="w-full h-full overflow-visible pointer-events-none">
            <path d="M28 5L11 26H23L19 43L37 21H25L28 5Z" {...common} />
            <circle cx="22" cy="18" r="2" fill="rgba(255,255,255,0.62)" />
          </svg>
        );
      case 'spiral':
        return (
          <svg viewBox="0 0 48 48" className="w-full h-full overflow-visible pointer-events-none">
            <circle cx="24" cy="24" r="19" {...common} />
            <path
              d="M24 24C24 21.5 26.5 20.5 28 22C30 24 29 28 25.5 29C20.5 30.5 16.5 26.5 17 21.5C17.8 15 24.5 12 30.5 14.5C35.5 16.5 37.5 22.5 35.5 28"
              fill="none"
              stroke={darkMode ? 'rgba(255,255,255,0.78)' : 'rgba(52,49,47,0.38)'}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </svg>
        );
      case 'feather':
        return (
          <svg viewBox="0 0 48 48" className="w-full h-full overflow-visible pointer-events-none">
            <path
              d="M39 9C30 9 19 14.5 14 24C11.5 28.8 10.5 34 10 39C15 38.5 20.2 37.5 25 35C34.5 30 39 18 39 9Z"
              {...common}
            />
            <path
              d="M10 39L32 17"
              fill="none"
              stroke={darkMode ? 'rgba(255,255,255,0.78)' : 'rgba(52,49,47,0.32)'}
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        );
      case 'gem':
        return (
          <svg viewBox="0 0 48 48" className="w-full h-full overflow-visible pointer-events-none">
            <path d="M15 9H33L42 20L24 41L6 20L15 9Z" {...common} />
            <path d="M16 14L22 14L14 21Z" fill="rgba(255,255,255,0.6)" />
          </svg>
        );
      case 'orb':
      default:
        return (
          <svg viewBox="0 0 48 48" className="w-full h-full overflow-visible pointer-events-none">
            <circle cx="24" cy="24" r="20" {...common} />
            <ellipse cx="17.5" cy="16.5" rx="5.2" ry="3.1" transform="rotate(-28 17.5 16.5)" fill="rgba(255,255,255,0.72)" />
          </svg>
        );
    }
  };

  const MoodJarPage = ({ ctx }) => {
    const { Icon } = window.Dearie;
    const { darkMode, openNewEntry } = ctx;

    const loadSaved = () => {
      try {
        const raw = localStorage.getItem(STUDIO_STORAGE_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    };

    const savedInit = useMemo(() => loadSaved(), []);
    const [activeGroup, setActiveGroup] = useState('bright');
    const [jarStyle, setJarStyle] = useState(savedInit?.jarStyle || 'mason');
    const [shapeMode, setShapeMode] = useState(savedInit?.shapeMode || 'mixed');
    const [floatMode, setFloatMode] = useState(!!savedInit?.floatMode);
    const [jarLabel, setJarLabel] = useState(savedInit?.label ?? "Today's Feelings");
    const [charms, setCharms] = useState([]);
    const [pops, setPops] = useState([]);

    const containerRef = useRef(null);
    const bodiesRef = useRef([]);
    const charmElsRef = useRef({});
    const floatModeRef = useRef(floatMode);
    const spawnSlotRef = useRef(0);
    const dragRef = useRef({
      id: null,
      pointerId: null,
      pointerType: 'mouse',
      offsetX: 0,
      offsetY: 0,
      startX: 0,
      startY: 0,
      lastX: 0,
      lastY: 0,
      vx: 0,
      vy: 0,
      moved: false
    });
    const rafRef = useRef(null);
    const loopRunningRef = useRef(false);
    const settleFramesRef = useRef(0);
    const hydratedRef = useRef(false);

    useEffect(() => {
      floatModeRef.current = floatMode;
    }, [floatMode]);

    const getBounds = () => {
      const el = containerRef.current;
      if (!el || el.clientWidth < 40 || el.clientHeight < 40) {
        const isSmall = typeof window !== 'undefined' && window.innerWidth < 640;
        return { w: isSmall ? 290 : 340, h: isSmall ? 255 : 360 };
      }
      return { w: el.clientWidth, h: el.clientHeight };
    };

    const syncTransform = (body) => {
      const el = charmElsRef.current[body.id];
      if (!el) return;
      el.style.transform = `translate3d(${(body.x - body.r).toFixed(2)}px, ${(body.y - body.r).toFixed(2)}px, 0) rotate(${body.rot.toFixed(1)}deg)`;
    };

    const startLoop = useCallback(() => {
      if (loopRunningRef.current) return;
      loopRunningRef.current = true;
      settleFramesRef.current = 0;
      let lastTime = performance.now();

      const step = (now) => {
        const dt = Math.min((now - lastTime) / 16.67, 1.5);
        lastTime = now;
        const { w, h } = getBounds();
        const bodies = bodiesRef.current;
        const count = bodies.length;
        const isFloat = floatModeRef.current;
        const pad = 8;

        // 1. Integrate forces & velocities
        for (let i = 0; i < count; i++) {
          const b = bodies[i];
          b.prevX = b.x;
          b.prevY = b.y;

          if (dragRef.current.id === b.id) continue;

          if (isFloat) {
            const targetY = Math.max(b.r + 16, Math.min(h - b.r - 16, b.floatY * h));
            b.vy += (targetY - b.y) * 0.0014 * dt;
            b.vx += Math.sin(now * 0.0006 + b.phase) * 0.011 * dt;
            b.vy += Math.cos(now * 0.0005 + b.phase * 1.3) * 0.009 * dt;
            b.vx *= 0.965;
            b.vy *= 0.965;
            b.vrot *= 0.97;

            const spd = Math.hypot(b.vx, b.vy);
            if (spd > 1.15) {
              const s = 1.15 / spd;
              b.vx *= s;
              b.vy *= s;
            }
          } else {
            b.vy += 0.36 * dt;
            b.vx *= 0.985;
            b.vy *= 0.992;
            b.vrot *= 0.94;

            if (b.vx > 11) b.vx = 11;
            else if (b.vx < -11) b.vx = -11;
            if (b.vy > 12) b.vy = 12;
            else if (b.vy < -12) b.vy = -12;
          }

          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.rot += b.vrot * dt;
        }

        // 2. Multi-pass positional relaxation + wall clamping inside each pass
        const iterations = isFloat ? 2 : 4;
        for (let iter = 0; iter < iterations; iter++) {
          for (let i = 0; i < count; i++) {
            const a = bodies[i];
            const aDragged = dragRef.current.id === a.id;

            for (let j = i + 1; j < count; j++) {
              const b = bodies[j];
              const minDist = a.r + b.r + 0.5;
              const dx = b.x - a.x;
              if (dx > minDist || dx < -minDist) continue;
              const dy = b.y - a.y;
              if (dy > minDist || dy < -minDist) continue;

              const distSq = dx * dx + dy * dy;
              if (distSq >= minDist * minDist) continue;

              const bDragged = dragRef.current.id === b.id;
              let nx = 1;
              let ny = 0;
              let dist = 0.001;
              if (distSq > 0.0001) {
                dist = Math.sqrt(distSq);
                nx = dx / dist;
                ny = dy / dist;
              } else {
                nx = ((i + j) % 2 === 0 ? 1 : -1) * 0.7;
                ny = -0.7;
              }

              const overlap = minDist - dist;
              if (overlap > 0.14) {
                const corr = overlap * 0.48;
                if (!aDragged && !bDragged) {
                  a.x -= nx * corr;
                  a.y -= ny * corr;
                  b.x += nx * corr;
                  b.y += ny * corr;
                } else if (!aDragged) {
                  a.x -= nx * overlap;
                  a.y -= ny * overlap;
                } else if (!bDragged) {
                  b.x += nx * overlap;
                  b.y += ny * overlap;
                }
              }

              if (iter === 0) {
                const rvx = b.vx - a.vx;
                const rvy = b.vy - a.vy;
                const velAlongNormal = rvx * nx + rvy * ny;
                if (velAlongNormal < 0) {
                  const restitution = isFloat
                    ? 0.2
                    : Math.abs(velAlongNormal) > 2.2
                      ? 0.2
                      : 0;
                  const impulse = -(1 + restitution) * velAlongNormal * 0.5;
                  if (!aDragged) {
                    a.vx -= impulse * nx;
                    a.vy -= impulse * ny;
                  }
                  if (!bDragged) {
                    b.vx += impulse * nx;
                    b.vy += impulse * ny;
                  }

                  const tx = -ny;
                  const ty = nx;
                  const velTangent = rvx * tx + rvy * ty;
                  const frictionImp = velTangent * 0.08;
                  if (!aDragged) {
                    a.vx += frictionImp * tx;
                    a.vy += frictionImp * ty;
                  }
                  if (!bDragged) {
                    b.vx -= frictionImp * tx;
                    b.vy -= frictionImp * ty;
                  }
                }
              }
            }
          }

          for (let i = 0; i < count; i++) {
            const b = bodies[i];
            if (b.x - b.r < pad) {
              b.x = pad + b.r;
              if (iter === 0 && b.vx < 0) b.vx = -b.vx * (isFloat ? 0.5 : 0.22);
            } else if (b.x + b.r > w - pad) {
              b.x = w - pad - b.r;
              if (iter === 0 && b.vx > 0) b.vx = -b.vx * (isFloat ? 0.5 : 0.22);
            }

            if (b.y - b.r < pad) {
              b.y = pad + b.r;
              if (iter === 0 && b.vy < 0) b.vy = -b.vy * (isFloat ? 0.5 : 0.2);
            } else if (b.y + b.r > h - pad) {
              b.y = h - pad - b.r;
              if (iter === 0) {
                if (isFloat) {
                  if (b.vy > 0) b.vy = -b.vy * 0.5;
                } else {
                  b.vy = b.vy > 2.2 ? -b.vy * 0.2 : 0;
                  b.vx *= 0.84;
                  b.vrot *= 0.78;
                }
              }
            }
          }
        }

        // 3. Apply micro-sleep damping & sync DOM transforms
        let maxMotion = 0;
        for (let i = 0; i < count; i++) {
          const b = bodies[i];
          const moved = Math.hypot(b.x - b.prevX, b.y - b.prevY);

          if (!isFloat && dragRef.current.id !== b.id) {
            const spd = Math.hypot(b.vx, b.vy);
            if (moved < 0.3 && spd < 0.55) {
              b.vx *= 0.5;
              b.vy *= 0.5;
              b.vrot *= 0.5;
            }
            if (moved < 0.08 && spd < 0.1) {
              b.vx = 0;
              b.vy = 0;
              b.vrot = 0;
            }
          }

          const motionMetric = dragRef.current.id === b.id ? 999 : moved + Math.abs(b.vrot) * 0.1;
          if (motionMetric > maxMotion) maxMotion = motionMetric;
          syncTransform(b);
        }

        if (!isFloat && (count === 0 || (dragRef.current.id === null && maxMotion < 0.1))) {
          settleFramesRef.current += 1;
        } else {
          settleFramesRef.current = 0;
        }

        if (!isFloat && settleFramesRef.current >= 16) {
          loopRunningRef.current = false;
          rafRef.current = null;
          return;
        }

        rafRef.current = requestAnimationFrame(step);
      };

      rafRef.current = requestAnimationFrame(step);
    }, []);

    const wakeLoop = useCallback(() => {
      settleFramesRef.current = 0;
      startLoop();
    }, [startLoop]);

    const spawnCharm = useCallback((emotion, customX = null, customY = 28) => {
      const { w } = getBounds();
      const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;
      const r = isMobile
        ? 21 + Math.floor(Math.random() * 3) // 42–46px on mobile so 28 charms fit a compact jar
        : 25 + Math.floor(Math.random() * 4); // 50–56px chunky charms on PC
      const slot = spawnSlotRef.current++ % 4;
      const spreadX = r + 18 + ((slot + 0.5) / 4) * Math.max(40, w - r * 2 - 36) + (Math.random() - 0.5) * 12;
      const x =
        customX !== null
          ? Math.max(r + 10, Math.min(w - r - 10, customX))
          : Math.max(r + 10, Math.min(w - r - 10, spreadX));
      const isFloat = floatModeRef.current;
      const body = {
        id: `${emotion.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        emotion,
        x,
        y: isFloat ? 44 : customY,
        prevX: x,
        prevY: isFloat ? 44 : customY,
        vx: (Math.random() - 0.5) * (isFloat ? 0.9 : 2.2),
        vy: isFloat ? 0.45 : 1.2,
        r,
        rot: (Math.random() - 0.5) * 24,
        vrot: (Math.random() - 0.5) * (isFloat ? 0.6 : 1.6),
        phase: Math.random() * Math.PI * 2,
        floatY: 0.22 + Math.random() * 0.60
      };
      const nextBodies = [...bodiesRef.current.slice(-(MAX_CHARMS - 1)), body];
      const keptIds = new Set(nextBodies.map((b) => b.id));
      Object.keys(charmElsRef.current).forEach((id) => {
        if (!keptIds.has(id)) delete charmElsRef.current[id];
      });
      bodiesRef.current = nextBodies;
      setCharms(nextBodies.map((b) => ({ id: b.id, emotion: b.emotion, r: b.r })));
      wakeLoop();
    }, [wakeLoop]);

    const triggerPopBurst = useCallback((x, y, color) => {
      const popId = `pop-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
      setPops((prev) => [...prev, { id: popId, x, y, color }]);
      setTimeout(() => {
        setPops((prev) => prev.filter((p) => p.id !== popId));
      }, 480);
    }, []);

    const removeCharm = useCallback((charmId) => {
      const target = bodiesRef.current.find((b) => b.id === charmId);
      if (target) {
        triggerPopBurst(target.x, target.y, target.emotion.color);
      }
      const nextBodies = bodiesRef.current.filter((b) => b.id !== charmId);
      delete charmElsRef.current[charmId];
      bodiesRef.current = nextBodies;
      setCharms(nextBodies.map((b) => ({ id: b.id, emotion: b.emotion, r: b.r })));
      wakeLoop();
    }, [triggerPopBurst, wakeLoop]);

    const shakeJar = () => {
      const isFloat = floatModeRef.current;
      bodiesRef.current.forEach((b) => {
        b.vx += (Math.random() - 0.5) * (isFloat ? 2.4 : 10);
        b.vy += isFloat ? (Math.random() - 0.5) * 2.4 : -(5.5 + Math.random() * 5.5);
        b.vrot += (Math.random() - 0.5) * (isFloat ? 2 : 8);
      });
      wakeLoop();
    };

    const clearJar = () => {
      dragRef.current.id = null;
      dragRef.current.pointerId = null;
      bodiesRef.current = [];
      charmElsRef.current = {};
      setCharms([]);
    };

    const toggleFloatMode = () => {
      setFloatMode((prev) => {
        const next = !prev;
        floatModeRef.current = next;
        if (next) {
          const total = Math.max(1, bodiesRef.current.length);
          bodiesRef.current.forEach((b, idx) => {
            b.floatY = 0.22 + ((idx + 0.5) / total) * 0.58 + (Math.random() - 0.5) * 0.08;
            b.floatY = Math.max(0.20, Math.min(0.82, b.floatY));
            b.vx = (Math.random() - 0.5) * 0.7;
            b.vy = -0.3 - Math.random() * 0.4;
            b.vrot = (Math.random() - 0.5) * 0.5;
          });
        }
        wakeLoop();
        return next;
      });
    };

    // Hydrate saved jar (or seed 4 gentle starter moods on very first visit)
    useEffect(() => {
      bodiesRef.current = [];
      charmElsRef.current = {};
      setCharms([]);

      const savedIds = Array.isArray(savedInit?.items)
        ? savedInit.items.map((id) => EMOTION_MAP[id]).filter(Boolean)
        : null;

      const initialEmotions =
        savedIds !== null
          ? savedIds.slice(-MAX_CHARMS)
          : [EMOTION_MAP.joyful, EMOTION_MAP.peaceful, EMOTION_MAP.grateful, EMOTION_MAP.cozy];

      const timers = initialEmotions.map((em, i) =>
        setTimeout(() => spawnCharm(em, null, 30), Math.min(i * 55, 700))
      );

      const readyTimer = setTimeout(() => {
        hydratedRef.current = true;
      }, Math.min(initialEmotions.length * 55, 700) + 120);

      const handleResize = () => wakeLoop();
      window.addEventListener('resize', handleResize);
      return () => {
        timers.forEach(clearTimeout);
        clearTimeout(readyTimer);
        window.removeEventListener('resize', handleResize);
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
        loopRunningRef.current = false;
      };
    }, [savedInit, spawnCharm, wakeLoop]);

    // Auto-save jar state to localStorage
    useEffect(() => {
      if (!hydratedRef.current) return;
      try {
        localStorage.setItem(
          STUDIO_STORAGE_KEY,
          JSON.stringify({
            jarStyle,
            shapeMode,
            floatMode,
            label: jarLabel,
            items: charms.map((c) => c.emotion.id)
          })
        );
      } catch {}
    }, [jarStyle, shapeMode, floatMode, jarLabel, charms]);

    // Unified Pointer Event handlers (works identically across iOS Safari, Android Chrome & Desktop)
    const getPointerPos = (e) => {
      const rect = containerRef.current.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };

    const handleCharmPointerDown = (e, charmId) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (!containerRef.current) return;
      e.stopPropagation();

      const body = bodiesRef.current.find((b) => b.id === charmId);
      if (!body) return;

      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {}

      const pos = getPointerPos(e);
      dragRef.current = {
        id: body.id,
        pointerId: e.pointerId,
        pointerType: e.pointerType || 'mouse',
        offsetX: pos.x - body.x,
        offsetY: pos.y - body.y,
        startX: pos.x,
        startY: pos.y,
        lastX: pos.x,
        lastY: pos.y,
        vx: 0,
        vy: 0,
        moved: false
      };
      wakeLoop();
    };

    const handleCharmPointerMove = (e) => {
      if (!dragRef.current.id || dragRef.current.pointerId !== e.pointerId) return;
      if (!containerRef.current) return;

      const pos = getPointerPos(e);
      const moveThreshold = dragRef.current.pointerType === 'touch' ? 10 : 6;
      if (!dragRef.current.moved) {
        if (Math.hypot(pos.x - dragRef.current.startX, pos.y - dragRef.current.startY) > moveThreshold) {
          dragRef.current.moved = true;
        } else {
          return;
        }
      }

      const body = bodiesRef.current.find((b) => b.id === dragRef.current.id);
      if (!body) return;

      const { w, h } = getBounds();
      const vx = pos.x - dragRef.current.lastX;
      const vy = pos.y - dragRef.current.lastY;
      dragRef.current.vx = vx;
      dragRef.current.vy = vy;
      dragRef.current.lastX = pos.x;
      dragRef.current.lastY = pos.y;
      body.x = Math.max(body.r + 8, Math.min(w - body.r - 8, pos.x - dragRef.current.offsetX));
      body.y = Math.max(body.r + 8, Math.min(h - body.r - 8, pos.y - dragRef.current.offsetY));
      body.vx = 0;
      body.vy = 0;
      if (floatModeRef.current && h > 0) {
        body.floatY = Math.max(0.18, Math.min(0.84, body.y / h));
      }
      syncTransform(body);
    };

    const handleCharmPointerUp = (e, isCancel = false) => {
      if (!dragRef.current.id || dragRef.current.pointerId !== e.pointerId) return;

      try {
        if (e.currentTarget && e.currentTarget.hasPointerCapture && e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {}

      const activeId = dragRef.current.id;
      const wasMoved = dragRef.current.moved;
      const vx = dragRef.current.vx;
      const vy = dragRef.current.vy;
      dragRef.current.id = null;
      dragRef.current.pointerId = null;

      if (!isCancel && !wasMoved) {
        removeCharm(activeId);
        return;
      }

      const body = bodiesRef.current.find((b) => b.id === activeId);
      if (body) {
        const limit = floatModeRef.current ? 3 : 10;
        body.vx = Math.max(-limit, Math.min(limit, vx * (floatModeRef.current ? 0.3 : 0.85)));
        body.vy = Math.max(-limit, Math.min(limit, vy * (floatModeRef.current ? 0.3 : 0.85)));
        body.vrot = body.vx * 0.3;
      }
      wakeLoop();
    };

    const stats = useMemo(() => {
      const total = charms.length;
      if (total === 0) {
        return {
          total: 0,
          brightPct: 0,
          calmPct: 0,
          heavyPct: 0,
          dominant: null,
          reflection: 'Your jar is empty — drop in whatever you are feeling right now.'
        };
      }
      let bright = 0;
      let calm = 0;
      let heavy = 0;
      const counts = {};
      charms.forEach(({ emotion }) => {
        if (emotion.group === 'bright') bright += 1;
        else if (emotion.group === 'calm') calm += 1;
        else heavy += 1;
        counts[emotion.id] = (counts[emotion.id] || 0) + 1;
      });

      let domId = charms[charms.length - 1].emotion.id;
      let domCount = 0;
      Object.entries(counts).forEach(([id, c]) => {
        if (c > domCount) {
          domCount = c;
          domId = id;
        }
      });

      const brightPct = Math.round((bright / total) * 100);
      const calmPct = Math.round((calm / total) * 100);
      const heavyPct = Math.max(0, 100 - brightPct - calmPct);

      let reflection = 'A wonderfully human mix of feelings — every single one belongs here.';
      if (heavyPct >= 60) {
        reflection = 'Today feels a little heavy. Be gentle with yourself and let it out on a quiet page.';
      } else if (brightPct >= 60) {
        reflection = 'Your jar is glowing bright today — bottle up these warm moments to revisit later.';
      } else if (calmPct >= 60) {
        reflection = 'A soft, steady stillness fills your jar. Slow days deserve to be remembered too.';
      }

      return {
        total,
        brightPct,
        calmPct,
        heavyPct,
        dominant: EMOTION_MAP[domId] || null,
        reflection
      };
    }, [charms]);

    const visibleEmotions = useMemo(
      () => EMOTIONS.filter((e) => e.group === activeGroup),
      [activeGroup]
    );

    // Compact jar height on mobile so the jar & emotion buttons stay visible together; spacious on desktop
    const jarBodyClasses =
      jarStyle === 'terrarium'
        ? 'rounded-[46%] max-w-[270px] sm:max-w-[340px] h-[250px] sm:h-[360px]'
        : jarStyle === 'apothecary'
          ? 'rounded-t-[1.5rem] rounded-b-[1.75rem] max-w-[260px] sm:max-w-[310px] h-[270px] sm:h-[400px]'
          : 'rounded-t-[2.4rem] rounded-b-[3rem] sm:rounded-t-[2.6rem] sm:rounded-b-[3.2rem] max-w-[295px] sm:max-w-[350px] h-[260px] sm:h-[380px]';

    const backlightColor = stats.dominant ? stats.dominant.glow : 'rgba(221, 187, 183, 0.25)';

    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-8 py-6 sm:py-16 space-y-6 sm:space-y-10 select-none">
        <style>{`
          @keyframes moodPopRing {
            0% { transform: translate(-50%, -50%) scale(0.45); opacity: 0.95; }
            100% { transform: translate(-50%, -50%) scale(1.9); opacity: 0; }
          }
          @keyframes moodPopDot {
            0% { transform: translate(-50%, -50%) scale(1); opacity: 1; }
            100% { transform: translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) scale(0.2); opacity: 0; }
          }
          .mood-pop-ring {
            animation: moodPopRing 0.42s cubic-bezier(0.22, 1, 0.36, 1) forwards;
          }
          .mood-pop-dot {
            animation: moodPopDot 0.45s cubic-bezier(0.22, 1, 0.36, 1) forwards;
          }
        `}</style>

        {/* Page Header */}
        <div className="text-center max-w-2xl mx-auto space-y-2 sm:space-y-3">
          <p className="text-[11px] sm:text-xs uppercase tracking-[0.2em] text-[#806E63] dark:text-[#DDBBB7]">Mood Jar Studio</p>
          <h1 className="font-serif text-3xl sm:text-5xl text-[var(--text)] leading-tight">
            Bottle how you feel.
          </h1>
          <p className="text-xs sm:text-base text-[var(--text-muted)]">
            Drop in every emotion—bright, quiet, or heavy. Tap any charm to pop it out, drag to toss, or let them float.
          </p>
        </div>

        {/* Main 2-Column Studio Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-start">
          {/* Left: Spacious Interactive Glass Jar */}
          <div className="lg:col-span-6 flex flex-col items-center space-y-5">
            <div className="relative w-full rounded-[2rem] sm:rounded-[2.25rem] border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-7 shadow-sm space-y-4 sm:space-y-5 overflow-hidden">
              {/* Mood-Reactive Ambient Backlight */}
              <div
                className="pointer-events-none absolute -top-12 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full blur-3xl transition-colors duration-700"
                style={{
                  background: `radial-gradient(circle, ${backlightColor} 0%, transparent 72%)`,
                  opacity: darkMode ? 0.32 : 0.45
                }}
                aria-hidden="true"
              />

              {/* Top Controls Bar */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border)]">
                <input
                  type="text"
                  value={jarLabel}
                  onChange={(e) => setJarLabel(e.target.value)}
                  maxLength={32}
                  aria-label="Jar label"
                  placeholder="Label your jar..."
                  className="select-text bg-transparent font-serif text-lg sm:text-xl text-[var(--text)] placeholder:text-[var(--text-muted)]/50 focus:outline-none min-w-[130px] flex-1"
                />
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={toggleFloatMode}
                    className={`px-2.5 py-1 rounded-full border text-[11px] font-medium transition ${
                      floatMode
                        ? 'border-[#A7F3D0]/70 bg-[#A7F3D0]/20 text-[var(--text)]'
                        : 'border-[var(--border)] bg-[var(--surface-alt)] text-[var(--text-muted)] hover:text-[var(--text)]'
                    }`}
                    title="Toggle slow interior float mode"
                  >
                    {floatMode ? 'Float: On' : 'Float'}
                  </button>
                  <button
                    type="button"
                    onClick={shakeJar}
                    className="px-2.5 py-1 rounded-full border border-[var(--border)] bg-[var(--surface-alt)] text-[11px] text-[var(--text-muted)] hover:text-[var(--text)] transition"
                  >
                    Shake
                  </button>
                  <button
                    type="button"
                    onClick={clearJar}
                    className="px-2.5 py-1 rounded-full border border-[var(--border)] bg-[var(--surface-alt)] text-[11px] text-[var(--text-muted)] hover:text-[var(--text)] transition"
                  >
                    Clear jar
                  </button>
                </div>
              </div>

              {/* Glass Jar Vessel */}
              <div className="relative z-10 flex flex-col items-center pt-0.5 sm:pt-1">
                {jarStyle === 'terrarium' ? (
                  <div className="w-20 h-4 sm:h-5 rounded-t-lg border border-b-0 border-[#C9A88A]/60 bg-[#D7B99D]/80 dark:bg-[#7A5E48] z-10 shadow-inner" />
                ) : jarStyle === 'apothecary' ? (
                  <>
                    <div className="w-6 h-4 sm:h-5 rounded-full border border-[var(--border)] bg-[var(--surface)] -mb-1 z-20 shadow-sm" />
                    <div className="w-24 h-3 sm:h-3.5 rounded-t-md border border-b-0 border-[var(--border)] bg-[var(--surface-alt)] z-10" />
                  </>
                ) : (
                  <>
                    <div className="w-32 sm:w-36 h-3.5 sm:h-4 rounded-t-xl border border-b-0 border-[var(--border)] bg-[var(--surface-alt)] shadow-inner z-10" />
                    <div className="w-36 sm:w-40 h-2 sm:h-2.5 rounded-full border border-[var(--border)] bg-[var(--surface)] -mt-0.5 z-10" />
                  </>
                )}

                {/* Interactive Physics Glass Body */}
                <div
                  ref={containerRef}
                  className={`relative w-full -mt-0.5 border-2 border-[var(--border)] overflow-hidden transition-all duration-300 ${jarBodyClasses}`}
                  style={{
                    touchAction: 'pan-y',
                    backgroundColor: darkMode ? 'rgba(255,255,255,0.025)' : 'rgba(242,237,229,0.52)',
                    boxShadow: darkMode
                      ? 'inset 0 12px 32px rgba(0,0,0,0.48), inset 0 -12px 28px rgba(255,255,255,0.04)'
                      : 'inset 0 12px 32px rgba(128,110,99,0.08), inset 0 -12px 28px rgba(255,255,255,0.85)'
                  }}
                >
                  <div
                    className="jar-glass-sheen pointer-events-none absolute inset-0"
                    style={{
                      background: 'linear-gradient(180deg, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0) 100%)',
                      opacity: darkMode ? 0.04 : 0.65
                    }}
                  />
                  <div
                    className="pointer-events-none absolute top-5 left-4 w-2.5 h-36 sm:h-44 rounded-full opacity-35"
                    style={{ backgroundColor: darkMode ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.92)' }}
                  />

                  {charms.length === 0 && (
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-8 gap-1.5 opacity-60">
                      <Icon name="Sparkles" size={20} className="text-[var(--text-muted)]" />
                      <p className="font-serif text-base text-[var(--text)]">An empty glass jar</p>
                      <p className="text-xs text-[var(--text-muted)]">Tap any emotion below to drop it in.</p>
                    </div>
                  )}

                  {pops.map((pop) => (
                    <div key={pop.id} className="pointer-events-none absolute inset-0">
                      <span
                        className="mood-pop-ring absolute w-10 h-10 rounded-full border-2"
                        style={{ left: `${pop.x}px`, top: `${pop.y}px`, borderColor: pop.color }}
                      />
                      {[
                        { dx: '-24px', dy: '-18px' },
                        { dx: '24px', dy: '-16px' },
                        { dx: '-26px', dy: '14px' },
                        { dx: '22px', dy: '20px' },
                        { dx: '0px', dy: '-28px' },
                        { dx: '4px', dy: '26px' }
                      ].map((sp, idx) => (
                        <span
                          key={idx}
                          className="mood-pop-dot absolute w-2 h-2 rounded-full"
                          style={{
                            left: `${pop.x}px`,
                            top: `${pop.y}px`,
                            backgroundColor: pop.color,
                            '--dx': sp.dx,
                            '--dy': sp.dy
                          }}
                        />
                      ))}
                    </div>
                  ))}

                  {/* Big, Crisp, Mobile-Proof Emotion Charms */}
                  {charms.map((c) => {
                    const body = bodiesRef.current.find((b) => b.id === c.id);
                    const initX = body ? body.x - c.r : 0;
                    const initY = body ? body.y - c.r : 0;
                    const initRot = body ? body.rot : 0;
                    const resolvedShape = shapeMode === 'mixed' ? c.emotion.shape : shapeMode;
                    return (
                      <button
                        key={c.id}
                        ref={(el) => {
                          if (el) charmElsRef.current[c.id] = el;
                          else delete charmElsRef.current[c.id];
                        }}
                        type="button"
                        onPointerDown={(e) => handleCharmPointerDown(e, c.id)}
                        onPointerMove={handleCharmPointerMove}
                        onPointerUp={(e) => handleCharmPointerUp(e, false)}
                        onPointerCancel={(e) => handleCharmPointerUp(e, true)}
                        title={`${c.emotion.label} — tap to pop · drag to toss`}
                        className="mood-charm-btn absolute top-0 left-0 flex items-center justify-center cursor-grab active:cursor-grabbing focus:outline-none"
                        style={{
                          touchAction: 'none',
                          width: `${c.r * 2}px`,
                          height: `${c.r * 2}px`,
                          transform: `translate3d(${initX}px, ${initY}px, 0) rotate(${initRot}deg)`
                        }}
                      >
                        <CharmSvg shape={resolvedShape} color={c.emotion.color} darkMode={darkMode} />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Jar Style & Charm Shape Switchers */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 sm:gap-3 pt-2 border-t border-[var(--border)]/70 text-[11px]">
                <div className="flex items-center gap-1">
                  <span className="text-[var(--text-muted)] mr-1">Jar:</span>
                  {JAR_STYLES.map((j) => (
                    <button
                      key={j.id}
                      type="button"
                      onClick={() => setJarStyle(j.id)}
                      className={`px-2.5 py-1 rounded-full transition ${
                        jarStyle === j.id
                          ? 'bg-[var(--text)] text-[var(--bg)] font-medium'
                          : 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-alt)]'
                      }`}
                    >
                      {j.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1">
                  <span className="text-[var(--text-muted)] mr-1">Shape:</span>
                  {SHAPE_MODES.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setShapeMode(s.id)}
                      className={`px-2.5 py-1 rounded-full transition ${
                        shapeMode === s.id
                          ? 'bg-[var(--text)] text-[var(--bg)] font-medium'
                          : 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-alt)]'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right: Emotion Picker & Emotional Balance Card */}
          <div className="lg:col-span-6 space-y-5 sm:space-y-6">
            <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-7 space-y-4 sm:space-y-5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-serif text-xl sm:text-2xl text-[var(--text)]">Drop in a feeling</h2>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">{charms.length} / {MAX_CHARMS} charms in your jar</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 p-1 rounded-2xl border border-[var(--border)] bg-[var(--bg)]/70">
                {GROUP_TABS.map((tab) => {
                  const active = activeGroup === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveGroup(tab.id)}
                      className={`flex-1 min-w-[100px] inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl text-[11px] sm:text-xs font-medium transition ${
                        active
                          ? 'bg-[var(--surface)] text-[var(--text)] shadow-sm border border-[var(--border)]'
                          : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                      }`}
                    >
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: tab.dot }}
                      />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-2.5">
                {visibleEmotions.map((em) => {
                  const previewShape = shapeMode === 'mixed' ? em.shape : shapeMode;
                  return (
                    <button
                      key={em.id}
                      type="button"
                      onClick={() => spawnCharm(em)}
                      className="group flex items-center gap-2.5 p-2.5 sm:p-3 rounded-2xl border border-[var(--border)] bg-[var(--bg)]/60 hover:bg-[var(--surface-alt)] hover:border-[#DDBBB7]/70 transition text-left"
                    >
                      <span className="w-7 h-7 sm:w-8 sm:h-8 shrink-0 transition-transform duration-200 group-hover:scale-110">
                        <CharmSvg shape={previewShape} color={em.color} darkMode={darkMode} />
                      </span>
                      <span className="text-xs font-medium text-[var(--text)] truncate">{em.label}</span>
                    </button>
                  );
                })}
              </div>

              <p className="text-[11px] text-[var(--text-muted)]">
                Tip: Tap any charm inside the jar to pop it out, or drag to toss it around. Your jar saves automatically.
              </p>
            </div>

            <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-serif text-xl text-[var(--text)]">Emotional balance</h2>
                {stats.dominant && (
                  <span
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium"
                    style={{
                      backgroundColor: darkMode ? 'rgba(255,255,255,0.06)' : stats.dominant.color,
                      color: darkMode ? stats.dominant.color : '#2F2B28',
                      border: `1px solid ${stats.dominant.glow}`
                    }}
                  >
                    Mostly {stats.dominant.label}
                  </span>
                )}
              </div>

              <div className="h-3 w-full rounded-full overflow-hidden bg-[var(--surface-alt)] flex border border-[var(--border)]/60">
                {stats.brightPct > 0 && (
                  <div
                    className="h-full transition-all duration-500"
                    style={{ width: `${stats.brightPct}%`, backgroundColor: '#FFE382' }}
                    title={`Bright & Positive: ${stats.brightPct}%`}
                  />
                )}
                {stats.calmPct > 0 && (
                  <div
                    className="h-full transition-all duration-500"
                    style={{ width: `${stats.calmPct}%`, backgroundColor: '#A7F3D0' }}
                    title={`Calm & In-Between: ${stats.calmPct}%`}
                  />
                )}
                {stats.heavyPct > 0 && (
                  <div
                    className="h-full transition-all duration-500"
                    style={{ width: `${stats.heavyPct}%`, backgroundColor: '#C9B6FF' }}
                    title={`Heavy & Negative: ${stats.heavyPct}%`}
                  />
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#FFE382]" /> Bright {stats.brightPct}%
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#A7F3D0]" /> Calm {stats.calmPct}%
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#C9B6FF]" /> Heavy {stats.heavyPct}%
                </span>
              </div>

              <p className="font-serif italic text-sm text-[var(--text)] leading-relaxed pt-1">
                “{stats.reflection}”
              </p>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() =>
                    openNewEntry(
                      jarLabel && jarLabel.trim() ? jarLabel.trim() : '',
                      null,
                      stats.dominant ? stats.dominant.mapMood : 'peaceful'
                    )
                  }
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-[var(--text)] text-[var(--bg)] text-xs sm:text-sm font-medium hover:opacity-90 transition"
                >
                  <Icon name="Feather" size={14} />
                  <span>Write about this →</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  window.Dearie.renderMoodJar = (ctx) => <MoodJarPage ctx={ctx} />;
})();
