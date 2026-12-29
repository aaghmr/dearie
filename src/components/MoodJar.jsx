import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Sun,
  Feather,
  Heart,
  Flower2,
  Sparkles,
  Moon,
  CloudRain,
  Wind,
  Coffee,
  RotateCcw,
  Shuffle
} from 'lucide-react';
import { MOODS } from '../utils/constants.js';

const ICON_MAP = {
  Sun,
  Feather,
  Heart,
  Flower2,
  Sparkles,
  Moon,
  CloudRain,
  Wind,
  Coffee
};

export const MoodIcon = ({ name, size = 14, className = '' }) => {
  const IconComp = ICON_MAP[name] || Sparkles;
  return <IconComp size={size} className={className} />;
};

const JAR_WIDTH = 280;
const JAR_HEIGHT = 270;
const ORB_RADIUS = 22;

export default function MoodJar({ darkMode, onWriteWithMood }) {
  const [orbs, setOrbs] = useState([
    { id: 'init-1', moodId: 'peaceful', x: 100, y: 210, vx: 0, vy: 0 },
    { id: 'init-2', moodId: 'happy', x: 155, y: 215, vx: 0, vy: 0 },
    { id: 'init-3', moodId: 'grateful', x: 130, y: 165, vx: 0, vy: 0 }
  ]);
  const [draggingId, setDraggingId] = useState(null);
  const jarRef = useRef(null);
  const dragOffsetRef = useRef({ x: 0, y: 0, lastX: 0, lastY: 0 });
  const rafRef = useRef(null);

  const dropMood = useCallback((moodId) => {
    setOrbs((prev) => {
      if (prev.length >= 24) return prev;
      return [
        ...prev,
        {
          id: `${moodId}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          moodId,
          x: JAR_WIDTH / 2 + (Math.random() - 0.5) * 90,
          y: 34,
          vx: (Math.random() - 0.5) * 3.2,
          vy: 1.5
        }
      ];
    });
  }, []);

  const shakeJar = useCallback(() => {
    setOrbs((prev) =>
      prev.map((orb) => ({
        ...orb,
        vx: orb.vx + (Math.random() - 0.5) * 14,
        vy: -Math.random() * 11 - 4
      }))
    );
  }, []);

  const resetJar = useCallback(() => {
    setOrbs([]);
  }, []);

  // Lightweight 2D gravity, wall bounce, and orb-to-orb collision loop
  useEffect(() => {
    const step = () => {
      setOrbs((prev) => {
        if (!prev.length) return prev;
        const next = prev.map((o) => ({ ...o }));
        const gravity = 0.42;
        const damping = 0.62;
        const friction = 0.985;

        for (let i = 0; i < next.length; i++) {
          const o = next[i];
          if (o.id === draggingId) continue;
          o.vy += gravity;
          o.vx *= friction;
          o.x += o.vx;
          o.y += o.vy;

          // Side walls
          if (o.x - ORB_RADIUS < 8) {
            o.x = 8 + ORB_RADIUS;
            o.vx = Math.abs(o.vx) * damping;
          } else if (o.x + ORB_RADIUS > JAR_WIDTH - 8) {
            o.x = JAR_WIDTH - 8 - ORB_RADIUS;
            o.vx = -Math.abs(o.vx) * damping;
          }

          // Floor & ceiling
          if (o.y + ORB_RADIUS > JAR_HEIGHT - 10) {
            o.y = JAR_HEIGHT - 10 - ORB_RADIUS;
            o.vy = -Math.abs(o.vy) * damping;
            if (Math.abs(o.vy) < 0.6) o.vy = 0;
          } else if (o.y - ORB_RADIUS < 10) {
            o.y = 10 + ORB_RADIUS;
            o.vy = Math.abs(o.vy) * damping;
          }
        }

        // Orb-to-orb elastic collisions
        const minDist = ORB_RADIUS * 2;
        for (let i = 0; i < next.length; i++) {
          for (let j = i + 1; j < next.length; j++) {
            const a = next[i];
            const b = next[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 0 && dist < minDist) {
              const nx = dx / dist;
              const ny = dy / dist;
              const overlap = (minDist - dist) / 2;
              if (a.id !== draggingId) {
                a.x -= nx * overlap;
                a.y -= ny * overlap;
              }
              if (b.id !== draggingId) {
                b.x += nx * overlap;
                b.y += ny * overlap;
              }
              const dvx = b.vx - a.vx;
              const dvy = b.vy - a.vy;
              const relVel = dvx * nx + dvy * ny;
              if (relVel < 0) {
                const impulse = -relVel * 0.72;
                if (a.id !== draggingId) {
                  a.vx -= impulse * nx;
                  a.vy -= impulse * ny;
                }
                if (b.id !== draggingId) {
                  b.vx += impulse * nx;
                  b.vy += impulse * ny;
                }
              }
            }
          }
        }

        return next;
      });
      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafRef.current);
  }, [draggingId]);

  const getPointerPos = (e) => {
    const rect = jarRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: Math.max(ORB_RADIUS + 8, Math.min(JAR_WIDTH - ORB_RADIUS - 8, clientX - rect.left)),
      y: Math.max(ORB_RADIUS + 10, Math.min(JAR_HEIGHT - ORB_RADIUS - 10, clientY - rect.top))
    };
  };

  const handlePointerMove = useCallback(
    (e) => {
      if (!draggingId) return;
      const pos = getPointerPos(e);
      const vx = (pos.x - dragOffsetRef.current.lastX) * 0.65;
      const vy = (pos.y - dragOffsetRef.current.lastY) * 0.65;
      dragOffsetRef.current.lastX = pos.x;
      dragOffsetRef.current.lastY = pos.y;
      setOrbs((prev) =>
        prev.map((o) =>
          o.id === draggingId ? { ...o, x: pos.x, y: pos.y, vx, vy } : o
        )
      );
    },
    [draggingId]
  );

  const handlePointerUp = useCallback(() => {
    setDraggingId(null);
  }, []);

  useEffect(() => {
    if (!draggingId) return;
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('touchmove', handlePointerMove, { passive: true });
    window.addEventListener('touchend', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('touchmove', handlePointerMove);
      window.removeEventListener('touchend', handlePointerUp);
    };
  }, [draggingId, handlePointerMove, handlePointerUp]);

  return (
    <div className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-widest text-[var(--text-muted)]">Mood jar</p>
          <p className="font-serif text-lg text-[var(--text)]">
            {orbs.length} {orbs.length === 1 ? 'mood' : 'moods'} saved
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={shakeJar}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-[var(--border)] text-xs text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-alt)] transition"
            title="Shake jar"
          >
            <Shuffle size={12} /> Shake
          </button>
          <button
            type="button"
            onClick={resetJar}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-[var(--border)] text-xs text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-alt)] transition"
            title="Reset jar"
          >
            <RotateCcw size={12} /> Reset
          </button>
        </div>
      </div>

      {/* Glass Jar Stage */}
      <div className="flex justify-center">
        <div className="relative">
          {/* Jar Lid */}
          <div
            className="mx-auto w-36 h-4 rounded-t-xl border border-b-0 border-[var(--border)]"
            style={{ background: darkMode ? '#262626' : '#E8E1D7' }}
          />
          <div
            ref={jarRef}
            className="relative overflow-hidden rounded-b-[2.5rem] rounded-t-2xl border-2 border-[var(--border)] shadow-inner select-none"
            style={{
              width: JAR_WIDTH,
              height: JAR_HEIGHT,
              background: darkMode
                ? 'linear-gradient(180deg, rgba(255,255,255,0.03) 0%, rgba(255,255,255,0.06) 100%)'
                : 'linear-gradient(180deg, rgba(250,248,244,0.85) 0%, rgba(232,207,202,0.18) 100%)'
            }}
          >
            {/* Subtle glass highlight */}
            <div className="pointer-events-none absolute top-4 left-3 w-2.5 h-32 rounded-full bg-white/15" />

            {orbs.map((orb) => {
              const mood = MOODS.find((m) => m.id === orb.moodId) || MOODS[0];
              return (
                <div
                  key={orb.id}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    const pos = getPointerPos(e);
                    dragOffsetRef.current = { x: pos.x - orb.x, y: pos.y - orb.y, lastX: pos.x, lastY: pos.y };
                    setDraggingId(orb.id);
                  }}
                  onDoubleClick={() => onWriteWithMood && onWriteWithMood(mood.id)}
                  title={`${mood.label} — drag to toss`}
                  className="absolute flex items-center justify-center rounded-full border border-white/30 shadow-md cursor-grab active:cursor-grabbing touch-none"
                  style={{
                    width: ORB_RADIUS * 2,
                    height: ORB_RADIUS * 2,
                    left: orb.x - ORB_RADIUS,
                    top: orb.y - ORB_RADIUS,
                    backgroundColor: darkMode ? mood.darkColor : mood.color,
                    color: darkMode ? '#F2F2F2' : '#34312F'
                  }}
                >
                  <MoodIcon name={mood.icon} size={17} />
                </div>
              );
            })}

            {orbs.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center text-xs text-[var(--text-muted)] pointer-events-none">
                Tap a mood below to drop it in
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mood Picker Pills */}
      <div className="space-y-2">
        <p className="text-[11px] text-center text-[var(--text-muted)]">
          Tap a mood to drop it in · drag orbs inside the jar
        </p>
        <div className="flex flex-wrap justify-center gap-1.5">
          {MOODS.slice(0, 6).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => dropMood(m.id)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs border border-[var(--border)] hover:opacity-85 transition"
              style={{
                backgroundColor: darkMode ? m.darkColor : m.color,
                color: darkMode ? '#F2F2F2' : '#34312F'
              }}
            >
              <MoodIcon name={m.icon} size={12} />
              <span>{m.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
