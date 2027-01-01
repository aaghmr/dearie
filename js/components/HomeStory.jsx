(() => {
  const { useState, useEffect, useRef, useMemo } = React;
  window.Dearie = window.Dearie || {};

  const MANIFESTO_LINES = [
    'Some days are loud.',
    'Your journal does not have to be.',
    'Write a line, speak a thought, or bottle a feeling.',
    'Everything stays quietly yours.'
  ];

  const MINI_PIXEL_COLORS = [
    '#FFE382', '#A7F3D0', '#FFB8C9', '#FFACE4', '#FFC48C',
    '#C9B6FF', '#A6DCFF', '#FFAFA3', '#DCE5F2'
  ];

  // Deterministic 5x12 mini pixel pattern for the homepage showcase
  const MINI_PIXELS = Array.from({ length: 60 }, (_, idx) => {
    const seed = Math.sin((idx + 1) * 19.31) * 43758.5453;
    const frac = seed - Math.floor(seed);
    if (frac < 0.22) return null;
    return MINI_PIXEL_COLORS[Math.floor(((frac * 13.7) % 1) * MINI_PIXEL_COLORS.length)];
  });

  const FAQ_ITEMS = [
    {
      q: 'Is dearie free to use?',
      a: 'Yes. dearie is completely free, open source, and works right in your browser or installed on your home screen.'
    },
    {
      q: 'Is my journal really private?',
      a: 'Yes. Your entries are encrypted right inside your browser with AES-256-GCM using your password before they are saved locally or synced to the cloud. Not even the developers or our database host can read your diary.'
    },
    {
      q: 'Can I access my diary on both my phone and computer?',
      a: 'Yes. Simply sign in with your username and password on any device, and your encrypted journal stays synced while remaining private.'
    },
    {
      q: 'What happens if I forget my password?',
      a: 'Because dearie uses true client-side encryption and never stores your password, forgotten passwords cannot be reset or recovered. Keep your password somewhere safe and download JSON backups from Settings occasionally.'
    },
    {
      q: 'Can I use dearie offline?',
      a: 'Yes. Click Download dearie to install it on your phone or laptop. It opens full-screen, caches an encrypted copy locally, and works even without internet.'
    }
  ];

  // Inject homepage storytelling CSS once into <head> so it never re-parses during renders
  const ensureStoryStyles = () => {
    if (typeof document === 'undefined' || document.getElementById('dearie-home-story-styles')) return;
    const style = document.createElement('style');
    style.id = 'dearie-home-story-styles';
    style.textContent = `
      .story-reveal {
        opacity: 0;
        transform: translate3d(0, 22px, 0);
        transition:
          opacity 0.62s cubic-bezier(0.22, 1, 0.36, 1),
          transform 0.62s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .story-reveal.is-visible {
        opacity: 1;
        transform: translate3d(0, 0, 0);
      }
      .story-delay-1 { transition-delay: 0.07s; }
      .story-delay-2 { transition-delay: 0.14s; }
      .story-delay-3 { transition-delay: 0.21s; }
      @keyframes storyCaretBlink {
        0%, 49% { opacity: 1; }
        50%, 100% { opacity: 0; }
      }
      .story-caret {
        animation: storyCaretBlink 1.1s step-end infinite;
      }
      @keyframes storyBounceSoft {
        0%, 100% { transform: translate3d(0, 0, 0); }
        50% { transform: translate3d(0, 4px, 0); }
      }
      .story-scroll-cue {
        animation: storyBounceSoft 2.4s ease-in-out infinite;
      }
      .story-pixel-cell {
        opacity: 0;
        transform: scale(0.72);
        transition:
          opacity 0.38s ease-out,
          transform 0.38s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .story-reveal.is-visible .story-pixel-cell {
        opacity: 1;
        transform: scale(1);
      }
      .story-ambient-layer {
        position: fixed;
        inset: 0 0 auto 0;
        top: 5rem;
        height: 440px;
        pointer-events: none;
        z-index: 0;
        opacity: 0;
        transition: opacity 0.85s ease;
        will-change: opacity;
      }
      @media (prefers-reduced-motion: reduce) {
        .story-reveal,
        .story-pixel-cell {
          opacity: 1 !important;
          transform: none !important;
          transition: none !important;
        }
        .story-caret,
        .story-scroll-cue {
          animation: none !important;
        }
      }
    `;
    document.head.appendChild(style);
  };

  const HomeStory = ({ ctx }) => {
    const { Icon, InteractiveMoodJar } = window.Dearie;
    const {
      darkMode,
      entries,
      user,
      isInstalled,
      handleInstallClick,
      openNewEntry,
      setAuthMode,
      navigate
    } = ctx;

    const rootRef = useRef(null);
    const manifestoRef = useRef(null);
    const manifestoLineRefs = useRef([]);
    const ambientLayerRefs = useRef([]);
    const activeChapterRef = useRef(0);
    const [isEncryptedPreview, setIsEncryptedPreview] = useState(true);

    useEffect(() => {
      ensureStoryStyles();
    }, []);

    // Bidirectional GPU-only scroll reveals (no blur repaints, smooth both down and up)
    useEffect(() => {
      const root = rootRef.current;
      if (!root) return;
      const targets = root.querySelectorAll('.story-reveal');
      if (!targets.length) return;

      if (!('IntersectionObserver' in window)) {
        targets.forEach((el) => el.classList.add('is-visible'));
        return;
      }

      const observer = new IntersectionObserver(
        (items) => {
          for (let i = 0; i < items.length; i++) {
            const item = items[i];
            if (item.isIntersecting) {
              item.target.classList.add('is-visible');
            } else {
              item.target.classList.remove('is-visible');
            }
          }
        },
        { threshold: 0.08, rootMargin: '0px 0px -4% 0px' }
      );

      targets.forEach((el) => observer.observe(el));
      return () => observer.disconnect();
    }, []);

    // Zero-rerender scroll listener: updates manifesto opacities & chapter glow directly on DOM
    useEffect(() => {
      let rafId = null;

      const applyChapterGlow = (chapterIdx) => {
        for (let i = 0; i < ambientLayerRefs.current.length; i++) {
          const el = ambientLayerRefs.current[i];
          if (el) el.style.opacity = i === chapterIdx ? '1' : '0';
        }
      };

      const updateOnScroll = () => {
        rafId = null;
        const vh = window.innerHeight || 800;

        if (manifestoRef.current) {
          const rect = manifestoRef.current.getBoundingClientRect();
          const start = vh * 0.84;
          const end = vh * 0.22;
          const raw = (start - rect.top) / Math.max(1, start - end + rect.height * 0.45);
          const progress = Math.max(0, Math.min(1, raw));

          for (let idx = 0; idx < MANIFESTO_LINES.length; idx++) {
            const lineEl = manifestoLineRefs.current[idx];
            if (!lineEl) continue;
            const segStart = idx * 0.22;
            const segEnd = segStart + 0.34;
            const lineP = Math.max(0, Math.min(1, (progress - segStart) / (segEnd - segStart)));
            lineEl.style.opacity = (0.2 + lineP * 0.8).toFixed(3);
          }
        }

        const docHeight = Math.max(1, document.documentElement.scrollHeight - vh);
        const scrollRatio = Math.max(0, Math.min(1, window.scrollY / docHeight));
        let nextChapter = 0;
        if (scrollRatio < 0.22) nextChapter = 0;
        else if (scrollRatio < 0.46) nextChapter = 1;
        else if (scrollRatio < 0.68) nextChapter = 2;
        else if (scrollRatio < 0.86) nextChapter = 3;
        else nextChapter = 4;

        if (nextChapter !== activeChapterRef.current) {
          activeChapterRef.current = nextChapter;
          applyChapterGlow(nextChapter);
        }
      };

      const onScroll = () => {
        if (!rafId) rafId = requestAnimationFrame(updateOnScroll);
      };

      applyChapterGlow(0);
      updateOnScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll, { passive: true });
      return () => {
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onScroll);
        if (rafId) cancelAnimationFrame(rafId);
      };
    }, []);

    const ambientColors = useMemo(() => {
      if (darkMode) {
        return [
          'rgba(255, 184, 201, 0.10)',
          'rgba(167, 243, 208, 0.09)',
          'rgba(201, 182, 255, 0.10)',
          'rgba(255, 227, 130, 0.08)',
          'rgba(221, 187, 183, 0.07)'
        ];
      }
      return [
        'rgba(255, 184, 201, 0.20)',
        'rgba(167, 243, 208, 0.18)',
        'rgba(201, 182, 255, 0.18)',
        'rgba(255, 227, 130, 0.18)',
        'rgba(221, 187, 183, 0.16)'
      ];
    }, [darkMode]);

    const scrollToManifesto = () => {
      if (manifestoRef.current) {
        manifestoRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    };

    const startAction = () => {
      if (user) openNewEntry();
      else {
        setAuthMode('signup');
        navigate('auth');
      }
    };

    return (
      <div ref={rootRef} className="relative pb-16 sm:pb-24 overflow-x-clip">
        {/* Smoothly scrolling subtle gridline background */}
        <div className="home-grid-bg" aria-hidden="true">
          <div className="home-grid-layer" />
        </div>

        {/* Pure GPU opacity-crossfading ambient chapter layers (zero repaints) */}
        {ambientColors.map((color, idx) => (
          <div
            key={idx}
            ref={(el) => {
              ambientLayerRefs.current[idx] = el;
            }}
            className="story-ambient-layer"
            style={{
              background: `radial-gradient(ellipse 60% 55% at 50% 40%, ${color} 0%, transparent 72%)`
            }}
            aria-hidden="true"
          />
        ))}

        <div className="relative z-10">
          {/* ==============================================================
              CHAPTER 0 · HERO + INTERACTIVE MOOD JAR
          =============================================================== */}
          <section className="max-w-5xl mx-auto px-5 sm:px-8 pt-12 sm:pt-20 pb-14 sm:pb-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] text-xs text-[#806E63] dark:text-[#DDBBB7]">
                  <Icon name="Sparkles" size={13} />
                  A little space for your everything.
                </span>

                <h1 className="font-serif text-4xl sm:text-6xl leading-[1.08] tracking-tight text-[var(--text)]">
                  Dearie, how was
                  <span className="block italic text-[#806E63] dark:text-[#DDBBB7] mt-1">your day?</span>
                </h1>

                <p className="text-base sm:text-lg text-[var(--text-muted)] leading-relaxed max-w-lg mx-auto lg:mx-0">
                  A quiet, end-to-end encrypted digital diary for your thoughts, feelings, and everyday moments you never want to forget.
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-1">
                  <button
                    type="button"
                    onClick={startAction}
                    className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-[var(--text)] text-[var(--bg)] text-sm font-medium hover:opacity-90 transition shadow-sm"
                  >
                    Start your journal
                  </button>
                  {!isInstalled && (
                    <button
                      type="button"
                      onClick={handleInstallClick}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full border border-[var(--border)] bg-[var(--surface)] text-sm text-[var(--text)] hover:bg-[var(--surface-alt)] transition"
                    >
                      <Icon name="Download" size={15} />
                      Download dearie
                    </button>
                  )}
                </div>

                <p className="text-xs text-[var(--text-muted)] pt-1">
                  Free forever · End-to-end encrypted · Syncs across phone &amp; desktop
                </p>
              </div>

              <div className="lg:col-span-5">
                <InteractiveMoodJar
                  darkMode={darkMode}
                  entriesCount={entries.length}
                  onPickMood={startAction}
                />
              </div>
            </div>

            {/* Gentle Scroll Cue */}
            <div className="flex justify-center pt-12 sm:pt-16">
              <button
                type="button"
                onClick={scrollToManifesto}
                className="inline-flex flex-col items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-[var(--text-muted)] hover:text-[var(--text)] transition"
              >
                <span>Scroll to explore</span>
                <span className="story-scroll-cue text-sm leading-none">↓</span>
              </button>
            </div>
          </section>

          {/* ==============================================================
              SCROLL-ILLUMINATED EDITORIAL MANIFESTO
          =============================================================== */}
          <section
            ref={manifestoRef}
            className="max-w-4xl mx-auto px-5 sm:px-8 py-20 sm:py-32 text-center"
          >
            <div className="space-y-3 sm:space-y-4">
              {MANIFESTO_LINES.map((line, idx) => (
                <p
                  key={idx}
                  ref={(el) => {
                    manifestoLineRefs.current[idx] = el;
                  }}
                  className={`font-serif text-2xl sm:text-4xl lg:text-[2.65rem] leading-[1.22] tracking-tight ${
                    idx === MANIFESTO_LINES.length - 1
                      ? 'italic text-[#806E63] dark:text-[#DDBBB7]'
                      : 'text-[var(--text)]'
                  }`}
                  style={{ opacity: 0.2 }}
                >
                  {line}
                </p>
              ))}
            </div>
          </section>

          {/* ==============================================================
              CHAPTER 1 · WRITE & SPEAK (Live Editor + Voice Visual)
          =============================================================== */}
          <section className="max-w-5xl mx-auto px-5 sm:px-8 py-16 sm:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="story-reveal lg:col-span-5 space-y-5">
                <p className="text-xs uppercase tracking-[0.2em] text-[#806E63] dark:text-[#DDBBB7]">
                  01 · Write &amp; Speak
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl text-[var(--text)] leading-tight">
                  Write like you think. Or just speak.
                </h2>
                <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
                  Open a clean page at the end of the day and let your thoughts settle. Format a quote, attach a photo from your walk, or tap Speak when your hands are tired and watch your words appear live on the page.
                </p>
                <div className="flex flex-wrap gap-2 pt-1 text-[11px] text-[var(--text-muted)]">
                  {['Rich text', 'Voice-to-Text', 'Photos', 'Tags', 'Autosave'].map((chip) => (
                    <span
                      key={chip}
                      className="px-3 py-1 rounded-full border border-[var(--border)] bg-[var(--surface)]"
                    >
                      {chip}
                    </span>
                  ))}
                </div>
              </div>

              <div className="story-reveal story-delay-1 lg:col-span-7">
                <div className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 shadow-sm space-y-5">
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--border)]/80">
                    <span className="font-serif italic text-xs text-[var(--text-muted)]">
                      Friday, January 1
                    </span>
                    <span
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium"
                      style={{
                        backgroundColor: darkMode ? 'rgba(167, 243, 208, 0.18)' : '#A7F3D0',
                        color: darkMode ? '#A7F3D0' : '#2F2B28',
                        border: '1px solid rgba(167, 243, 208, 0.5)'
                      }}
                    >
                      <Icon name="Feather" size={11} /> Peaceful
                    </span>
                  </div>

                  <div className="space-y-3">
                    <h3 className="font-serif text-2xl sm:text-3xl text-[var(--text)]">
                      Slow evening walk
                    </h3>
                    <p className="text-sm text-[var(--text-muted)] leading-[1.8]">
                      The streetlamps flickered on right as the rain stopped. Everything smelled like warm bread from the corner bakery, and for the first time all week my mind felt completely quiet.
                      <span
                        className="story-caret inline-block w-[2px] h-4 bg-[#DDBBB7] align-middle ml-1 rounded-full"
                        aria-hidden="true"
                      />
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#FFB8C9]/45 bg-[var(--surface-alt)] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="flex items-center gap-[3px] h-4 shrink-0" aria-hidden="true">
                        {[0, 0.16, 0.32, 0.12].map((delay, idx) => (
                          <span
                            key={idx}
                            className="voice-wave-bar is-speaking"
                            style={{ animationDelay: `${delay}s` }}
                          />
                        ))}
                      </div>
                      <p className="text-xs italic font-serif text-[var(--text)] truncate">
                        “Grateful for this quiet night.”
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-[11px] text-[var(--text-muted)] shrink-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#A7F3D0]" />
                      Saved
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ==============================================================
              CHAPTER 2 · MOODS & PIXELS (Year in Pixels + Mood Jar Visual)
          =============================================================== */}
          <section className="max-w-5xl mx-auto px-5 sm:px-8 py-16 sm:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="story-reveal lg:col-span-7 order-2 lg:order-1">
                <div
                  className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 shadow-sm space-y-5"
                  style={{ contain: 'layout style paint' }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.18em] text-[#806E63] dark:text-[#DDBBB7]">
                        Visual Mood Mosaic
                      </p>
                      <h3 className="font-serif text-xl sm:text-2xl text-[var(--text)]">
                        Year in Pixels
                      </h3>
                    </div>
                    <span className="px-3 py-1 rounded-full border border-[var(--border)] bg-[var(--bg)] text-[11px] text-[var(--text-muted)]">
                      12 months
                    </span>
                  </div>

                  <div className="grid grid-cols-12 gap-1.5 sm:gap-2">
                    {MINI_PIXELS.map((color, idx) => (
                      <div
                        key={idx}
                        className="story-pixel-cell aspect-square rounded-[5px] sm:rounded-[6px]"
                        style={{
                          transitionDelay: `${(idx % 12) * 24 + Math.floor(idx / 12) * 28}ms`,
                          backgroundColor: color || (darkMode ? 'rgba(255,255,255,0.06)' : 'rgba(128,110,99,0.10)')
                        }}
                      />
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {[
                      { label: 'Joyful', color: '#FFE382' },
                      { label: 'Peaceful', color: '#A7F3D0' },
                      { label: 'Grateful', color: '#FFB8C9' },
                      { label: 'Tired', color: '#C9B6FF' }
                    ].map((m) => (
                      <span
                        key={m.label}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[var(--border)] bg-[var(--bg)] text-[11px] text-[var(--text-muted)]"
                      >
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: m.color }}
                        />
                        {m.label}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="story-reveal story-delay-1 lg:col-span-5 order-1 lg:order-2 space-y-5">
                <p className="text-xs uppercase tracking-[0.2em] text-[#806E63] dark:text-[#DDBBB7]">
                  02 · Moods &amp; Memories
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl text-[var(--text)] leading-tight">
                  Watch your feelings turn into art.
                </h2>
                <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
                  Tag each entry with soft pastel moods and watch your year come together in Year in Pixels. On days when you do not feel like writing, you can simply bottle your feelings in the Mood Jar.
                </p>
                <div className="flex flex-wrap items-center gap-5 pt-1 text-xs font-medium">
                  <button
                    type="button"
                    onClick={() => navigate('moodjar')}
                    className="text-[var(--text)] hover:text-[#806E63] dark:hover:text-[#DDBBB7] underline underline-offset-4 transition"
                  >
                    Open Mood Jar Studio →
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('prompts')}
                    className="text-[var(--text-muted)] hover:text-[var(--text)] underline underline-offset-4 transition"
                  >
                    Browse prompts →
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* ==============================================================
              CHAPTER 3 · PRIVATE MEANS PRIVATE (Interactive Encryption Morph)
          =============================================================== */}
          <section className="max-w-5xl mx-auto px-5 sm:px-8 py-16 sm:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="story-reveal lg:col-span-5 space-y-5">
                <p className="text-xs uppercase tracking-[0.2em] text-[#806E63] dark:text-[#DDBBB7]">
                  03 · End-to-End Encrypted
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl text-[var(--text)] leading-tight">
                  Private means actually private.
                </h2>
                <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
                  No feeds, no followers, and no one peeking over your shoulder. Your words lock inside your browser with AES-256 encryption before they ever sync across your phone and laptop. Not even we can read them.
                </p>
                <div className="flex flex-wrap gap-2 pt-1 text-[11px] text-[var(--text-muted)]">
                  {['AES-256-GCM', 'Zero trackers', 'Cloud sync', 'JSON & PDF export'].map((chip) => (
                    <span
                      key={chip}
                      className="px-3 py-1 rounded-full border border-[var(--border)] bg-[var(--surface)]"
                    >
                      {chip}
                    </span>
                  ))}
                </div>
              </div>

              <div className="story-reveal story-delay-1 lg:col-span-7">
                <div className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface-alt)] p-6 sm:p-8 shadow-sm space-y-5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="inline-flex items-center gap-2 text-xs font-medium text-[var(--text)]">
                      <span className="w-7 h-7 rounded-full bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center">
                        <Icon name={isEncryptedPreview ? 'Lock' : 'Eye'} size={13} />
                      </span>
                      <span>
                        {isEncryptedPreview ? 'What the cloud sees' : 'What only you see'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsEncryptedPreview((prev) => !prev)}
                      className="px-3.5 py-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] text-xs font-medium text-[var(--text)] hover:bg-[var(--bg)] transition"
                    >
                      {isEncryptedPreview ? 'Unlock preview' : 'Lock preview'}
                    </button>
                  </div>

                  <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 min-h-[126px] flex flex-col justify-center">
                    {isEncryptedPreview ? (
                      <div className="space-y-2 animate-fadeIn">
                        <p className="text-[11px] uppercase tracking-widest text-[#806E63] dark:text-[#A7F3D0]">
                          Encrypted Ciphertext · AES-256-GCM
                        </p>
                        <p className="font-mono text-xs sm:text-sm text-[var(--text-muted)] break-all leading-relaxed">
                          iv: 9f4a2c8e1b7d · ct: 7b2d4a91f03c8e51d2a49c0e6f18b73a5e2c9d41a8b03f67c19e24d8
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-1.5 animate-fadeIn">
                        <p className="text-[11px] uppercase tracking-widest text-[#806E63] dark:text-[#DDBBB7]">
                          Unlocked With Your Password
                        </p>
                        <p className="font-serif text-base sm:text-lg text-[var(--text)] leading-relaxed">
                          “Walked home in the rain with warm sourdough and my favorite acoustic playlist.”
                        </p>
                      </div>
                    )}
                  </div>

                  <p className="text-xs text-[var(--text-muted)]">
                    Tap the button above to see how your words lock locally before leaving your device.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* ==============================================================
              CHAPTER 4 · QUIET ANSWERS (FAQ)
          =============================================================== */}
          <section className="max-w-3xl mx-auto px-5 sm:px-8 py-16 sm:py-24 space-y-6">
            <div className="story-reveal text-center space-y-2">
              <p className="text-xs uppercase tracking-[0.2em] text-[#806E63] dark:text-[#DDBBB7]">
                Questions
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl text-[var(--text)]">
                Questions, answered.
              </h2>
              <p className="text-sm text-[var(--text-muted)]">
                Everything to know before you write your first page.
              </p>
            </div>

            <div className="space-y-3">
              {FAQ_ITEMS.map((item, idx) => (
                <details
                  key={idx}
                  className="story-reveal group rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-5 py-4"
                >
                  <summary className="cursor-pointer list-none flex items-center justify-between gap-3 text-sm font-medium text-[var(--text)]">
                    <span>{item.q}</span>
                    <span className="text-[var(--text-muted)] transition-transform group-open:rotate-45 text-lg leading-none">+</span>
                  </summary>
                  <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed pt-3">
                    {item.a}
                  </p>
                </details>
              ))}
            </div>
          </section>

          {/* ==============================================================
              CHAPTER 5 · AIRY FINALE INTO YOUR UNTOUCHED FOOTER WORDMARK
          =============================================================== */}
          <section className="max-w-3xl mx-auto px-5 sm:px-8 pt-12 pb-6 sm:pt-16 sm:pb-10 text-center">
            <div className="story-reveal space-y-5">
              <h2 className="font-serif text-3xl sm:text-5xl text-[var(--text)] leading-tight">
                Start your journal today.
              </h2>
              <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-md mx-auto leading-relaxed">
                Even one line counts. Open a quiet page and keep your little moments close.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={startAction}
                  className="px-8 py-3.5 rounded-full bg-[var(--text)] text-[var(--bg)] text-sm font-medium hover:opacity-90 transition shadow-sm"
                >
                  Start writing
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    );
  };

  window.Dearie.HomeStory = HomeStory;
  window.Dearie.renderHome = (ctx) => <HomeStory ctx={ctx} />;
})();
