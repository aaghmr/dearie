(() => {
  const { useState, useEffect, useRef, useCallback } = React;
  window.Dearie = window.Dearie || {};

  const InteractiveMoodJar = ({ darkMode, entriesCount, onPickMood }) => {
    const { Icon, MOODS } = window.Dearie;
    const containerRef = useRef(null);
    const bodiesRef = useRef([]);
    const orbElsRef = useRef({});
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
    const [orbs, setOrbs] = useState([]);

    const getBounds = () => {
      const el = containerRef.current;
      if (!el || el.clientWidth < 40 || el.clientHeight < 40) return { w: 280, h: 224 };
      return { w: el.clientWidth, h: el.clientHeight };
    };

    const syncOrbTransform = (body) => {
      const el = orbElsRef.current[body.id];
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
        const pad = 6;

        for (let i = 0; i < count; i++) {
          const b = bodies[i];
          b.prevX = b.x;
          b.prevY = b.y;
          if (dragRef.current.id === b.id) continue;

          b.vy += 0.38 * dt;
          b.vx *= 0.985;
          b.vy *= 0.992;
          b.vrot *= 0.94;
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.rot += b.vrot * dt;
        }

        for (let iter = 0; iter < 3; iter++) {
          for (let i = 0; i < count; i++) {
            const a = bodies[i];
            const aDragged = dragRef.current.id === a.id;
            for (let j = i + 1; j < count; j++) {
              const b = bodies[j];
              const minDist = a.r + b.r + 1.5;
              const dx = b.x - a.x;
              if (dx > minDist || dx < -minDist) continue;
              const dy = b.y - a.y;
              if (dy > minDist || dy < -minDist) continue;
              const distSq = dx * dx + dy * dy;
              if (distSq >= minDist * minDist) continue;

              const bDragged = dragRef.current.id === b.id;
              const dist = distSq > 0.0001 ? Math.sqrt(distSq) : 0.001;
              const nx = distSq > 0.0001 ? dx / dist : 0.7;
              const ny = distSq > 0.0001 ? dy / dist : -0.7;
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
                  const restitution = Math.abs(velAlongNormal) > 2 ? 0.25 : 0;
                  const impulse = -(1 + restitution) * velAlongNormal * 0.5;
                  if (!aDragged) {
                    a.vx -= impulse * nx;
                    a.vy -= impulse * ny;
                  }
                  if (!bDragged) {
                    b.vx += impulse * nx;
                    b.vy += impulse * ny;
                  }
                }
              }
            }
          }

          for (let i = 0; i < count; i++) {
            const b = bodies[i];
            if (b.x - b.r < pad) {
              b.x = pad + b.r;
              if (iter === 0 && b.vx < 0) b.vx = -b.vx * 0.3;
            } else if (b.x + b.r > w - pad) {
              b.x = w - pad - b.r;
              if (iter === 0 && b.vx > 0) b.vx = -b.vx * 0.3;
            }
            if (b.y - b.r < pad) {
              b.y = pad + b.r;
              if (iter === 0 && b.vy < 0) b.vy = -b.vy * 0.25;
            } else if (b.y + b.r > h - pad) {
              b.y = h - pad - b.r;
              if (iter === 0) {
                b.vy = b.vy > 2 ? -b.vy * 0.25 : 0;
                b.vx *= 0.86;
                b.vrot *= 0.8;
              }
            }
          }
        }

        let maxMotion = 0;
        for (let i = 0; i < count; i++) {
          const b = bodies[i];
          const moved = Math.hypot(b.x - b.prevX, b.y - b.prevY);
          if (dragRef.current.id !== b.id && moved < 0.1 && Math.hypot(b.vx, b.vy) < 0.12) {
            b.vx = 0;
            b.vy = 0;
            b.vrot = 0;
          }
          const m = dragRef.current.id === b.id ? 999 : moved + Math.abs(b.vrot) * 0.1;
          if (m > maxMotion) maxMotion = m;
          syncOrbTransform(b);
        }

        if (count === 0 || (dragRef.current.id === null && maxMotion < 0.1)) {
          settleFramesRef.current += 1;
        } else {
          settleFramesRef.current = 0;
        }

        if (settleFramesRef.current >= 16) {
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

    const spawnMoodOrb = useCallback((mood, customX = null) => {
      const { w } = getBounds();
      const r = 24;
      const x = customX !== null
        ? Math.max(r + 6, Math.min(w - r - 6, customX))
        : r + 24 + Math.random() * Math.max(40, w - r * 2 - 48);
      const body = {
        id: `${mood.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        mood,
        x,
        y: 26,
        prevX: x,
        prevY: 26,
        vx: (Math.random() - 0.5) * 3.0,
        vy: 1.4,
        r,
        rot: (Math.random() - 0.5) * 24,
        vrot: (Math.random() - 0.5) * 2.0
      };
      const nextBodies = [...bodiesRef.current.slice(-13), body];
      const keptIds = new Set(nextBodies.map((b) => b.id));
      Object.keys(orbElsRef.current).forEach((id) => {
        if (!keptIds.has(id)) delete orbElsRef.current[id];
      });
      bodiesRef.current = nextBodies;
      setOrbs(nextBodies.map((b) => ({ id: b.id, mood: b.mood, r: b.r })));
      wakeLoop();
    }, [wakeLoop]);

    const removeMoodOrb = useCallback((orbId) => {
      const nextBodies = bodiesRef.current.filter((b) => b.id !== orbId);
      delete orbElsRef.current[orbId];
      bodiesRef.current = nextBodies;
      setOrbs(nextBodies.map((b) => ({ id: b.id, mood: b.mood, r: b.r })));
      wakeLoop();
    }, [wakeLoop]);

    const shakeJar = () => {
      bodiesRef.current.forEach((b) => {
        b.vx += (Math.random() - 0.5) * 11;
        b.vy -= 6 + Math.random() * 5;
        b.vrot += (Math.random() - 0.5) * 8;
      });
      wakeLoop();
    };

    const clearJar = () => {
      dragRef.current.id = null;
      dragRef.current.pointerId = null;
      bodiesRef.current = [];
      orbElsRef.current = {};
      setOrbs([]);
    };

    useEffect(() => {
      bodiesRef.current = [];
      orbElsRef.current = {};
      setOrbs([]);
      const initial = MOODS.slice(0, 5);
      const timers = initial.map((m, i) =>
        setTimeout(() => spawnMoodOrb(m, 50 + i * 44), i * 120)
      );
      const handleResize = () => wakeLoop();
      window.addEventListener('resize', handleResize);
      return () => {
        timers.forEach(clearTimeout);
        window.removeEventListener('resize', handleResize);
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
        loopRunningRef.current = false;
      };
    }, [spawnMoodOrb, wakeLoop]);

    const getPointerPos = (e) => {
      const rect = containerRef.current.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };

    const handleOrbPointerDown = (e, orbId) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (!containerRef.current) return;
      e.stopPropagation();

      const body = bodiesRef.current.find((b) => b.id === orbId);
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

    const handleOrbPointerMove = (e) => {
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
      body.x = Math.max(body.r + 6, Math.min(w - body.r - 6, pos.x - dragRef.current.offsetX));
      body.y = Math.max(body.r + 6, Math.min(h - body.r - 6, pos.y - dragRef.current.offsetY));
      body.vx = 0;
      body.vy = 0;
      syncOrbTransform(body);
    };

    const handleOrbPointerUp = (e, isCancel = false) => {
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
        removeMoodOrb(activeId);
        return;
      }

      const body = bodiesRef.current.find((b) => b.id === activeId);
      if (body) {
        body.vx = Math.max(-11, Math.min(11, vx * 0.9));
        body.vy = Math.max(-11, Math.min(11, vy * 0.9));
        body.vrot = body.vx * 0.35;
      }
      wakeLoop();
    };

    return (
      <div className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 shadow-sm space-y-4 select-none">
        <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
          <div>
            <p className="font-serif text-xl text-[var(--text)]">
              {new Date().toLocaleDateString('en-US', { month: 'long' })}
            </p>
            <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              {entriesCount > 0 ? `${entriesCount} entries` : `${orbs.length} moods in the jar`}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={shakeJar}
              className="px-2.5 py-1 rounded-full border border-[var(--border)] bg-[var(--surface-alt)] text-[11px] text-[var(--text-muted)] hover:text-[var(--text)] transition"
              title="Shake jar"
            >
              Shake
            </button>
            <button
              type="button"
              onClick={clearJar}
              className="px-2.5 py-1 rounded-full border border-[var(--border)] bg-[var(--surface-alt)] text-[11px] text-[var(--text-muted)] hover:text-[var(--text)] transition"
              title="Clear jar"
            >
              Clear jar
            </button>
          </div>
        </div>

        <div className="relative flex flex-col items-center">
          <div className="w-28 h-4 rounded-t-xl border border-b-0 border-[var(--border)] bg-[var(--surface-alt)] shadow-inner z-10" />
          <div className="w-32 h-2 rounded-full border border-[var(--border)] bg-[var(--surface)] -mt-0.5 z-10" />

          <div
            ref={containerRef}
            className="relative w-full h-56 -mt-0.5 rounded-t-[2.2rem] rounded-b-[2.8rem] border-2 border-[var(--border)] overflow-hidden"
            style={{
              touchAction: 'pan-y',
              backgroundColor: darkMode ? 'rgba(255,255,255,0.02)' : 'rgba(242,237,229,0.55)',
              boxShadow: darkMode
                ? 'inset 0 8px 24px rgba(0,0,0,0.45), inset 0 -10px 24px rgba(255,255,255,0.03)'
                : 'inset 0 8px 24px rgba(128,110,99,0.08), inset 0 -10px 24px rgba(255,255,255,0.8)'
            }}
          >
            <div
              className="jar-glass-sheen pointer-events-none absolute inset-0"
              style={{
                background: 'linear-gradient(180deg, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0) 100%)',
                opacity: darkMode ? 0.04 : 0.72
              }}
            />

            <div
              className="pointer-events-none absolute top-4 left-3.5 w-2.5 h-32 rounded-full opacity-40"
              style={{ backgroundColor: darkMode ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.9)' }}
            />

            {orbs.map((orb) => {
              const body = bodiesRef.current.find((b) => b.id === orb.id);
              const initX = body ? body.x - orb.r : 0;
              const initY = body ? body.y - orb.r : 0;
              const initRot = body ? body.rot : 0;
              return (
                <button
                  key={orb.id}
                  ref={(el) => {
                    if (el) orbElsRef.current[orb.id] = el;
                    else delete orbElsRef.current[orb.id];
                  }}
                  type="button"
                  onPointerDown={(e) => handleOrbPointerDown(e, orb.id)}
                  onPointerMove={handleOrbPointerMove}
                  onPointerUp={(e) => handleOrbPointerUp(e, false)}
                  onPointerCancel={(e) => handleOrbPointerUp(e, true)}
                  title={`${orb.mood.label} — tap to remove · drag to toss`}
                  className="mood-charm-btn absolute top-0 left-0 flex items-center justify-center rounded-full border border-white/50 cursor-grab active:cursor-grabbing focus:outline-none"
                  style={{
                    touchAction: 'none',
                    width: `${orb.r * 2}px`,
                    height: `${orb.r * 2}px`,
                    transform: `translate3d(${initX}px, ${initY}px, 0) rotate(${initRot}deg)`,
                    backgroundColor: orb.mood.color,
                    color: '#2F2B28',
                    boxShadow: darkMode
                      ? `0 0 14px ${orb.mood.glow}, inset 0 2px 5px rgba(255, 255, 255, 0.6)`
                      : `0 4px 10px ${orb.mood.glow}, inset 0 2px 5px rgba(255, 255, 255, 0.75)`
                  }}
                >
                  <Icon name={orb.mood.icon} size={18} className="pointer-events-none" />
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 justify-center pt-1">
          {MOODS.slice(0, 6).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => spawnMoodOrb(m)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[11px] border border-[var(--border)] bg-[var(--surface-alt)]/70 hover:bg-[var(--surface-alt)] text-[var(--text)] transition"
              title={`Drop ${m.label} into jar`}
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: m.color, boxShadow: `0 0 6px ${m.glow}` }}
              />
              <span>{m.label}</span>
            </button>
          ))}
        </div>

        <p className="text-center text-[11px] text-[var(--text-muted)]">
          Tap a mood to drop it in · Tap an orb to remove · Drag to toss
        </p>
      </div>
    );
  };

  window.Dearie.InteractiveMoodJar = InteractiveMoodJar;
})();
