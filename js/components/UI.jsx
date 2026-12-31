(() => {
  const { useState, useEffect, useRef } = React;
  window.Dearie = window.Dearie || {};

  // Lightweight inline icon component using Lucide UMD data
  const Icon = ({ name, size = 16, className = '', fill = 'none' }) => {
    const ref = useRef(null);
    useEffect(() => {
      if (!ref.current || !window.lucide) return;
      ref.current.innerHTML = '';
      const iconNode = window.lucide.createElement(
        window.lucide.icons[name] || window.lucide.icons['Circle']
      );
      iconNode.setAttribute('width', size);
      iconNode.setAttribute('height', size);
      iconNode.setAttribute('stroke-width', '1.8');
      if (fill && fill !== 'none') {
        iconNode.setAttribute('fill', fill);
      }
      ref.current.appendChild(iconNode);
    }, [name, size, fill]);

    return (
      <span
        ref={ref}
        className={`inline-flex items-center justify-center shrink-0 ${className}`}
        aria-hidden="true"
      />
    );
  };

  const DearieLogo = ({ size = 'md', onClick, className = '' }) => {
    const textSizes = { sm: 'text-xl', md: 'text-2xl', lg: 'text-3xl', xl: 'text-5xl' };
    const iconSizes = { sm: 20, md: 24, lg: 28, xl: 36 };
    return (
      <button
        type="button"
        onClick={onClick}
        className={`inline-flex items-center gap-2 group focus:outline-none ${onClick ? 'cursor-pointer' : 'cursor-default'} ${className}`}
        aria-label="dearie home"
      >
        <svg
          width={iconSizes[size]}
          height={iconSizes[size]}
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="transition-transform duration-300 group-hover:rotate-6 shrink-0"
        >
          <path
            d="M16 25.5C15.9 21.8 17.5 18.8 20.5 16.5C23.8 14 26.5 14.5 26.5 17.2C26.5 20.2 22.8 21.6 18.6 19.6C14.8 17.8 12.6 13.8 13.2 9.4C13.6 6.8 14.8 5.5 16 5.5C17.2 5.5 18.4 6.8 18.8 9.4C19.4 13.8 17.2 17.8 13.4 19.6C9.2 21.6 5.5 20.2 5.5 17.2C5.5 14.5 8.2 14 11.5 16.5"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className={`font-serif tracking-tight font-medium lowercase leading-none ${textSizes[size]}`}>
          dearie
        </span>
      </button>
    );
  };

  const ConfirmModal = ({ isOpen, title, message, confirmText = 'Delete', cancelText = 'Cancel', onConfirm, onCancel, danger = true }) => {
    if (!isOpen) return null;
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
        <div className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl">
          <h3 className="font-serif text-xl text-[var(--text)] mb-2">{title}</h3>
          <p className="text-sm text-[var(--text-muted)] leading-relaxed mb-6">{message}</p>
          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 rounded-full text-sm border border-[var(--border)] text-[var(--text)] hover:bg-[var(--surface-alt)] transition"
            >
              {cancelText}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className={`px-5 py-2 rounded-full text-sm transition ${
                danger ? 'bg-[#B56E68] text-white hover:bg-[#9E5B55]' : 'bg-[var(--accent)] text-[#34312F] hover:opacity-90'
              }`}
            >
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    );
  };

  const Toast = ({ toast }) => {
    if (!toast) return null;
    return (
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full bg-[var(--text)] text-[var(--bg)] text-sm shadow-xl flex items-center gap-2 animate-fadeIn">
        <Icon name="Check" size={15} className="text-[#CCD4C5]" />
        <span>{toast}</span>
      </div>
    );
  };

  // Smooth Glowing Fountain Pen Cursor + Ambient Page Light (desktop fine-pointer only)
  const GlowingPenCursor = ({ darkMode }) => {
    const [enabled, setEnabled] = useState(false);
    const ambientRef = useRef(null);
    const tipGlowRef = useRef(null);
    const penRef = useRef(null);
    const svgRef = useRef(null);

    useEffect(() => {
      if (typeof window === 'undefined' || !window.matchMedia) return;
      const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
      const sync = () => setEnabled(mq.matches);
      sync();
      if (mq.addEventListener) mq.addEventListener('change', sync);
      else if (mq.addListener) mq.addListener(sync);
      return () => {
        if (mq.removeEventListener) mq.removeEventListener('change', sync);
        else if (mq.removeListener) mq.removeListener(sync);
      };
    }, []);

    useEffect(() => {
      const root = document.documentElement;
      if (!enabled) {
        root.classList.remove('pen-cursor-active', 'pen-cursor-text-mode');
        return;
      }

      root.classList.add('pen-cursor-active');

      const reducedMotion =
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const state = {
        targetX: -200,
        targetY: -200,
        ambientX: -200,
        ambientY: -200,
        tipX: -200,
        tipY: -200,
        visible: false,
        pressed: false,
        interactive: false,
        textMode: false,
        rafId: null
      };

      const applyVisualState = () => {
        if (penRef.current) {
          penRef.current.style.opacity = state.visible && !state.textMode ? '1' : '0';
        }
        if (tipGlowRef.current) {
          tipGlowRef.current.style.opacity = state.visible
            ? state.pressed
              ? '1'
              : state.textMode
                ? '0.45'
                : '0.82'
            : '0';
        }
        if (ambientRef.current) {
          ambientRef.current.style.opacity = state.visible
            ? state.pressed
              ? '1'
              : '0.85'
            : '0';
        }
        if (svgRef.current) {
          if (state.pressed) {
            svgRef.current.style.transform = 'rotate(-14deg) scale(0.9)';
          } else if (state.interactive) {
            svgRef.current.style.transform = 'rotate(-6deg) scale(1.06)';
          } else {
            svgRef.current.style.transform = 'rotate(0deg) scale(1)';
          }
        }
      };

      const renderFrame = () => {
        const ambientEase = reducedMotion ? 1 : 0.13;
        const tipEase = reducedMotion ? 1 : 0.42;

        state.ambientX += (state.targetX - state.ambientX) * ambientEase;
        state.ambientY += (state.targetY - state.ambientY) * ambientEase;
        state.tipX += (state.targetX - state.tipX) * tipEase;
        state.tipY += (state.targetY - state.tipY) * tipEase;

        const scaleAmbient = state.pressed ? 1.12 : state.interactive ? 1.06 : 1;
        const scaleTip = state.pressed ? 1.25 : state.interactive ? 1.1 : 1;

        if (ambientRef.current) {
          ambientRef.current.style.transform = `translate3d(${state.ambientX}px, ${state.ambientY}px, 0) scale(${scaleAmbient})`;
        }
        if (tipGlowRef.current) {
          tipGlowRef.current.style.transform = `translate3d(${state.tipX}px, ${state.tipY}px, 0) scale(${scaleTip})`;
        }
        if (penRef.current) {
          penRef.current.style.transform = `translate3d(${state.targetX}px, ${state.targetY}px, 0)`;
        }

        const stillMoving =
          Math.abs(state.targetX - state.ambientX) > 0.25 ||
          Math.abs(state.targetY - state.ambientY) > 0.25 ||
          Math.abs(state.targetX - state.tipX) > 0.25 ||
          Math.abs(state.targetY - state.tipY) > 0.25;

        if (stillMoving) {
          state.rafId = requestAnimationFrame(renderFrame);
        } else {
          state.rafId = null;
        }
      };

      const wake = () => {
        if (!state.rafId) {
          state.rafId = requestAnimationFrame(renderFrame);
        }
      };

      const handleMouseMove = (e) => {
        const firstMove = !state.visible;
        state.targetX = e.clientX;
        state.targetY = e.clientY;
        if (firstMove) {
          state.ambientX = e.clientX;
          state.ambientY = e.clientY;
          state.tipX = e.clientX;
          state.tipY = e.clientY;
          state.visible = true;
        }

        const targetEl = e.target instanceof Element ? e.target : null;
        const isText = !!(
          targetEl &&
          targetEl.closest('input, textarea, [contenteditable="true"], select')
        );
        const isInteractive = !!(
          !isText &&
          targetEl &&
          targetEl.closest('button, a, summary, label, [role="button"], .cursor-pointer')
        );

        if (isText !== state.textMode) {
          state.textMode = isText;
          root.classList.toggle('pen-cursor-text-mode', isText);
        }
        state.interactive = isInteractive;

        applyVisualState();
        wake();
      };

      const handleMouseDown = () => {
        state.pressed = true;
        applyVisualState();
        wake();
      };

      const handleMouseUp = () => {
        state.pressed = false;
        applyVisualState();
        wake();
      };

      const handleMouseLeave = () => {
        state.visible = false;
        state.pressed = false;
        applyVisualState();
      };

      window.addEventListener('mousemove', handleMouseMove, { passive: true });
      window.addEventListener('mousedown', handleMouseDown, { passive: true });
      window.addEventListener('mouseup', handleMouseUp, { passive: true });
      document.documentElement.addEventListener('mouseleave', handleMouseLeave);
      window.addEventListener('blur', handleMouseLeave);

      return () => {
        root.classList.remove('pen-cursor-active', 'pen-cursor-text-mode');
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mousedown', handleMouseDown);
        window.removeEventListener('mouseup', handleMouseUp);
        document.documentElement.removeEventListener('mouseleave', handleMouseLeave);
        window.removeEventListener('blur', handleMouseLeave);
        if (state.rafId) cancelAnimationFrame(state.rafId);
      };
    }, [enabled]);

    if (!enabled) return null;

    const ambientBackground = darkMode
      ? 'radial-gradient(circle, rgba(255, 210, 175, 0.16) 0%, rgba(255, 184, 201, 0.09) 34%, rgba(201, 182, 255, 0.04) 58%, transparent 72%)'
      : 'radial-gradient(circle, rgba(255, 196, 140, 0.24) 0%, rgba(255, 184, 201, 0.14) 36%, rgba(201, 182, 255, 0.06) 60%, transparent 74%)';

    const tipBackground = darkMode
      ? 'radial-gradient(circle, rgba(255, 232, 165, 0.55) 0%, rgba(255, 184, 201, 0.26) 45%, transparent 74%)'
      : 'radial-gradient(circle, rgba(255, 196, 130, 0.52) 0%, rgba(255, 176, 196, 0.22) 48%, transparent 75%)';

    return (
      <>
        {/* Soft wide lantern glow that illuminates the page */}
        <div
          ref={ambientRef}
          className="pen-ambient-glow"
          aria-hidden="true"
          style={{
            background: ambientBackground,
            mixBlendMode: darkMode ? 'screen' : 'normal'
          }}
        />

        {/* Luminous pen-tip halo */}
        <div
          ref={tipGlowRef}
          className="pen-tip-glow"
          aria-hidden="true"
          style={{
            background: tipBackground,
            mixBlendMode: darkMode ? 'screen' : 'normal'
          }}
        />

        {/* Precision Fountain Pen Cursor (tip sits at exact 0,0 mouse hotspot) */}
        <div ref={penRef} className="pen-cursor-icon" aria-hidden="true">
          <svg
            ref={svgRef}
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            style={{
              filter: darkMode
                ? 'drop-shadow(0 0 6px rgba(255, 224, 150, 0.65))'
                : 'drop-shadow(0 2px 5px rgba(128, 110, 99, 0.32))'
            }}
          >
            {/* Glowing nib point */}
            <circle
              cx="2.4"
              cy="2.4"
              r="1.4"
              fill={darkMode ? '#FFE382' : '#FFB8C9'}
            />
            {/* Fountain pen nib */}
            <path
              d="M2.4 2.4L12.2 6.2L14.5 8.5L8.5 14.5L6.2 12.2L2.4 2.4Z"
              fill={darkMode ? '#FFF7EB' : '#34312F'}
              stroke={darkMode ? '#FFE382' : '#FAF8F4'}
              strokeWidth="1.15"
              strokeLinejoin="round"
            />
            {/* Nib ink slit & breather hole */}
            <line
              x1="2.9"
              y1="2.9"
              x2="8.2"
              y2="8.2"
              stroke={darkMode ? '#34312F' : '#FAF8F4'}
              strokeWidth="1"
              strokeLinecap="round"
            />
            <circle
              cx="8.6"
              cy="8.6"
              r="1.15"
              fill={darkMode ? '#FFC48C' : '#FFE382'}
            />
            {/* Pen collar & tapered barrel */}
            <path
              d="M9.6 15.6L15.6 9.6L21.2 15.2C22 16 22 17.3 21.2 18.1L18.1 21.2C17.3 22 16 22 15.2 21.2L9.6 15.6Z"
              fill={darkMode ? '#DDBBB7' : '#806E63'}
              stroke={darkMode ? '#FFF7EB' : '#FAF8F4'}
              strokeWidth="1.1"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </>
    );
  };

  Object.assign(window.Dearie, { Icon, DearieLogo, ConfirmModal, Toast, GlowingPenCursor });
})();
