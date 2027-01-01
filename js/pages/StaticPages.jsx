(() => {
  window.Dearie = window.Dearie || {};

  const BRAND_LOGO_PATH =
    'M16 25.5C15.9 21.8 17.5 18.8 20.5 16.5C23.8 14 26.5 14.5 26.5 17.2C26.5 20.2 22.8 21.6 18.6 19.6C14.8 17.8 12.6 13.8 13.2 9.4C13.6 6.8 14.8 5.5 16 5.5C17.2 5.5 18.4 6.8 18.8 9.4C19.4 13.8 17.2 17.8 13.4 19.6C9.2 21.6 5.5 20.2 5.5 17.2C5.5 14.5 8.2 14 11.5 16.5';

  const renderHome = (ctx) => {
    const { Icon, InteractiveMoodJar } = window.Dearie;
    const { darkMode, entries, user, isInstalled, handleInstallClick, openNewEntry, setAuthMode, navigate } = ctx;

    return (
      <div className="relative pb-24">
        {/* Smoothly scrolling subtle gridline background */}
        <div className="home-grid-bg" aria-hidden="true">
          <div className="home-grid-layer" />
        </div>

        <div className="relative z-10 space-y-20 sm:space-y-28">
          <section className="max-w-5xl mx-auto px-5 sm:px-8 pt-12 sm:pt-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)]/90 backdrop-blur-sm text-xs text-[#806E63] dark:text-[#DDBBB7]">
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
                    onClick={() => (user ? openNewEntry() : (setAuthMode('signup'), navigate('auth')))}
                    className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-[var(--text)] text-[var(--bg)] text-sm font-medium hover:opacity-90 transition shadow-sm"
                  >
                    Start your journal
                  </button>
                  {!isInstalled && (
                    <button
                      type="button"
                      onClick={handleInstallClick}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full border border-[var(--border)] bg-[var(--surface)]/90 backdrop-blur-sm text-sm text-[var(--text)] hover:bg-[var(--surface-alt)] transition"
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
                  onPickMood={() => (user ? openNewEntry() : (setAuthMode('signup'), navigate('auth')))}
                />
              </div>
            </div>
          </section>

          <section className="max-w-5xl mx-auto px-5 sm:px-8 space-y-6">
            <div className="reveal text-center space-y-2 mb-8">
              <p className="text-xs uppercase tracking-[0.2em] text-[#806E63] dark:text-[#DDBBB7]">Everything inside</p>
              <h2 className="font-serif text-3xl sm:text-4xl text-[var(--text)]">Write a little. Keep what matters.</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
              <div className="reveal reveal-delay-1 md:col-span-7 rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-7 sm:p-9 space-y-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--surface-alt)] text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  <Icon name="Feather" size={12} /> Write
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl text-[var(--text)]">One line on a quiet page, or a whole story.</h3>
                <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                  A soft, distraction-free editor with bold, italics, headings, lists, quotes, photos, voice typing, and automatic saving as you write.
                </p>
                <div className="flex flex-wrap gap-2 pt-2 text-[11px] text-[var(--text-muted)]">
                  {['Voice-to-Text', 'Photos', 'Rich Text', 'Quotes', 'Tags', 'Autosave'].map((chip) => (
                    <span key={chip} className="px-3 py-1 rounded-full border border-[var(--border)] bg-[var(--bg)]">
                      {chip}
                    </span>
                  ))}
                </div>
              </div>

              <div className="reveal reveal-delay-2 md:col-span-5 rounded-[2rem] border border-[var(--border)] bg-[var(--surface-alt)] p-7 sm:p-9 space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--surface)] text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                    <Icon name="Lock" size={12} /> Only yours
                  </span>
                  <h3 className="font-serif text-2xl sm:text-3xl text-[var(--text)]">End-to-end encrypted.</h3>
                  <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                    No feeds, no followers, no one peeking. Locked with your password using AES-256 encryption before anything ever leaves your device.
                  </p>
                </div>
                <p className="text-xs font-serif italic text-[var(--text-muted)] pt-3">
                  Synced privately. Export anytime.
                </p>
              </div>

              <div className="reveal reveal-delay-3 md:col-span-5 rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-7 sm:p-8 space-y-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--surface-alt)] text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  <Icon name="Palette" size={12} /> Calendar &amp; Pixels
                </span>
                <h3 className="font-serif text-2xl text-[var(--text)]">Your whole year, at a glance.</h3>
                <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                  Explore your month on an interactive calendar or zoom out to Year in Pixels—a glowing pastel mood mosaic of every day you wrote.
                </p>
              </div>

              <div className="reveal reveal-delay-4 md:col-span-7 rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-7 sm:p-8 space-y-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--surface-alt)] text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  <Icon name="Sparkles" size={12} /> Daily reflection
                </span>
                <h3 className="font-serif text-2xl text-[var(--text)]">Never stare at a blank page.</h3>
                <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                  Gentle daily writing prompts, a random memory card, and 9 luminous pastel moods make building a journaling habit feel calm and effortless.
                </p>
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => navigate('prompts')}
                    className="text-xs font-medium text-[#806E63] dark:text-[#DDBBB7] hover:underline underline-offset-4"
                  >
                    Browse writing prompts →
                  </button>
                </div>
              </div>
            </div>
          </section>

          <section className="max-w-3xl mx-auto px-5 sm:px-8 space-y-6">
            <div className="reveal text-center space-y-2">
              <h2 className="font-serif text-3xl sm:text-4xl text-[var(--text)]">Questions, answered.</h2>
              <p className="text-sm text-[var(--text-muted)]">Everything to know before you write your first page.</p>
            </div>

            <div className="space-y-3">
              {[
                {
                  q: 'Is dearie free to use?',
                  a: 'Yes! dearie is completely free, open source, and works right in your browser or installed on your home screen.'
                },
                {
                  q: 'Is my journal really private?',
                  a: 'Yes. Your entries are encrypted right inside your browser with AES-256-GCM using your password before they are saved locally or synced to the cloud. Not even the developers or our database host can read your diary.'
                },
                {
                  q: 'Can I access my diary on both my phone and computer?',
                  a: 'Yes! Simply sign in with your username and password on any device. Your encrypted journal syncs automatically while staying private.'
                },
                {
                  q: 'What happens if I forget my password?',
                  a: 'Because dearie uses true client-side end-to-end encryption and never stores your password, forgotten passwords cannot be reset or recovered. We recommend keeping your password somewhere safe and downloading JSON backups occasionally.'
                },
                {
                  q: 'Can I use dearie offline?',
                  a: 'Yes! Click "Download dearie" to install it on your phone or laptop—it opens full-screen, caches an encrypted copy locally, and works even without internet.'
                }
              ].map((item, idx) => (
                <details
                  key={idx}
                  className={`reveal reveal-delay-${Math.min(idx + 1, 4)} group rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-5 py-4`}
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

          <section className="max-w-4xl mx-auto px-5 sm:px-8">
            <div className="reveal rounded-[2.25rem] border border-[var(--border)] bg-[var(--surface-alt)] px-6 py-14 sm:p-16 text-center space-y-5">
              <h2 className="font-serif text-3xl sm:text-5xl text-[var(--text)] leading-tight">
                Start your journal today.
              </h2>
              <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-md mx-auto">
                Even one line counts. Open a quiet page and keep your little moments close.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => (user ? openNewEntry() : (setAuthMode('signup'), navigate('auth')))}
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

  const renderAbout = () => {
    const scrollToSection = (id) => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    return (
      <div className="max-w-4xl mx-auto px-5 sm:px-8 py-16 sm:py-24 space-y-16">
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <p className="text-xs uppercase tracking-[0.2em] text-[#806E63] dark:text-[#DDBBB7]">About dearie</p>
          <h1 className="font-serif text-4xl sm:text-5xl text-[var(--text)] leading-tight">
            A little space for your everything.
          </h1>
        </div>

        <nav aria-label="About sections" className="flex flex-wrap items-center justify-center gap-2 py-3 border-y border-[var(--border)] text-xs sm:text-sm">
          {[
            { id: 'our-story', label: 'Our story' },
            { id: 'why-digital', label: 'Why digital?' },
            { id: 'why-dearie', label: 'Why dearie?' },
            { id: 'a-note', label: 'A note from us' }
          ].map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => scrollToSection(link.id)}
              className="px-3.5 py-1.5 rounded-full text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-alt)] transition"
            >
              {link.label}
            </button>
          ))}
        </nav>

        <section id="our-story" className="max-w-3xl mx-auto space-y-6 scroll-mt-24">
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-widest text-[#806E63] dark:text-[#DDBBB7]">Our story</p>
            <h2 className="font-serif text-2xl sm:text-3xl text-[var(--text)]">A little change in how we remember.</h2>
          </div>
          <div className="space-y-4 text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
            <p>Life moves forward, and so do the ways we live it.</p>
            <p>There was a time when writing meant finding a notebook, picking up a pen, and putting your thoughts onto paper. Diaries held our secrets, memories, dreams, and little pieces of everyday life.</p>
            <p>But as the world evolved, so did we.</p>
            <p>Our phones, laptops, and computers became a part of our everyday lives. We started writing notes, keeping records, saving photographs, and organizing our thoughts digitally. It became easier to write whenever inspiration struck, make changes whenever we wanted, correct mistakes, add more details, and keep everything together in one place.</p>
            <p>After all, most of us already carry a device everywhere we go. Why carry an extra notebook and pen when a little space for our thoughts can live right there with us?</p>
            <p className="text-[var(--text)] font-medium">That's exactly why dearie was created.</p>
            <p>dearie is a digital journaling space built for the way we live today. A place where you can write about your day, capture little moments, express your feelings, and keep memories that you might want to revisit someday.</p>
            <p>No complicated setup. No unnecessary distractions. Just you, your thoughts, and a place to put them.</p>
            <p className="font-serif italic text-lg text-[var(--text)] pt-2">Because every day has a story, even the ordinary ones.</p>
          </div>
        </section>

        <hr className="border-[var(--border)]" />

        <section id="why-digital" className="space-y-10 scroll-mt-24">
          <div className="max-w-2xl space-y-3">
            <h2 className="font-serif text-3xl text-[var(--text)]">Why digital journaling?</h2>
            <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
              A journal should be something you can turn to whenever you need it, not something you have to plan your day around. Going digital makes that a little easier.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              { num: '01', title: 'Always within reach', text: 'Your journal lives on your phone, laptop, or computer. Write whenever you have a thought worth keeping, wherever you are.' },
              { num: '02', title: 'Edit without limits', text: 'Change a sentence, add a forgotten detail, fix a typo, or completely rewrite an entry. Your journal can grow and change with you.' },
              { num: '03', title: 'Everything in one place', text: 'Keep your thoughts, memories, photographs, moods, and personal reflections organized together.' },
              { num: '04', title: 'Find old memories easily', text: 'Search through previous entries, revisit specific dates, and rediscover moments you might otherwise have forgotten.' },
              { num: '05', title: 'Make it your own', text: 'Customize your writing experience, choose your preferred theme, and organize your entries in a way that feels natural to you.' },
              { num: '06', title: 'No extra things to carry', text: 'Your everyday device becomes your personal diary. No extra notebook, no loose pages, and no searching for a pen.' }
            ].map((item) => (
              <div key={item.num} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-2.5">
                <span className="text-xs font-serif text-[#DDBBB7] tracking-widest">{item.num}</span>
                <h3 className="font-serif text-lg text-[var(--text)]">{item.title}</h3>
                <p className="text-sm text-[var(--text-muted)] leading-relaxed">{item.text}</p>
              </div>
            ))}
          </div>
        </section>

        <hr className="border-[var(--border)]" />

        <section id="why-dearie" className="space-y-10 scroll-mt-24">
          <div className="max-w-2xl space-y-3">
            <h2 className="font-serif text-3xl text-[var(--text)]">Why dearie?</h2>
            <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
              There are plenty of places to write things down. We wanted to create something a little more meaningful. dearie isn't just about giving you a text editor. It's about giving you a comfortable, personal space to document your life, without making the experience complicated.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-2.5">
              <h3 className="font-serif text-xl text-[var(--text)]">Privacy comes first.</h3>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                Your journal is personal. Your thoughts, memories, and experiences should be treated that way. We believe your private writing deserves respect. That's why privacy is an important part of the way dearie is designed.
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-2.5">
              <h3 className="font-serif text-xl text-[var(--text)]">Open source, open by nature.</h3>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                dearie is fully{' '}
                <a
                  href="https://github.com/aaghmr/dearie"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--text)] underline underline-offset-4 hover:text-[#806E63] dark:hover:text-[#DDBBB7] transition"
                >
                  open source
                </a>
                . We believe people should have the freedom to see how the tools they use are built. Our source code is available for everyone to explore, review, learn from, and contribute to. No mystery about how the application works. No closed doors. Just a project built with transparency and community in mind.
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-2.5">
              <h3 className="font-serif text-xl text-[var(--text)]">Made to feel simple.</h3>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                We don't believe journaling needs complicated tools or overwhelming interfaces. dearie is designed to be minimal, comfortable, and easy to use, so you can spend less time figuring things out and more time writing.
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-2.5">
              <h3 className="font-serif text-xl text-[var(--text)]">Built for your everyday life.</h3>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                Whether it's a long entry about an important day, a quick thought you don't want to forget, or a little memory from an ordinary afternoon, dearie gives it a place.
              </p>
            </div>
          </div>
        </section>

        <section id="a-note" className="rounded-3xl border border-[var(--border)] bg-[var(--surface-alt)] p-8 sm:p-12 text-center max-w-3xl mx-auto space-y-5 scroll-mt-24">
          <h2 className="font-serif text-2xl sm:text-3xl text-[var(--text)]">A little note from us.</h2>
          <div className="space-y-4 text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
            <p>We believe that life isn't made up only of big achievements, unforgettable holidays, or extraordinary events.</p>
            <p>It's also made up of quiet mornings, random conversations, little victories, difficult days, unexpected smiles, and thoughts that cross our minds for just a moment.</p>
            <p>Those little things deserve to be remembered, too. dearie was made to give them a home.</p>
            <p className="text-[var(--text)]">So, take a breath, open a page, and write about your day.</p>
          </div>
        </section>

        <div className="text-center pt-6 border-t border-[var(--border)] text-xs sm:text-sm text-[var(--text-muted)]">
          <span className="font-serif text-[var(--text)]">dearie</span> — A little space for your everything. Made with love by{' '}
          <a
            href="https://github.com/aaghmr"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--text)] font-medium underline underline-offset-4 hover:text-[#806E63] dark:hover:text-[#DDBBB7] transition"
          >
            aayaam
          </a>
        </div>
      </div>
    );
  };

  const renderFeatures = () => {
    const { Icon } = window.Dearie;
    return (
      <div className="max-w-5xl mx-auto px-5 sm:px-8 py-16 sm:py-24 space-y-14">
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <p className="text-xs uppercase tracking-widest text-[#806E63] dark:text-[#DDBBB7]">Features</p>
          <h1 className="font-serif text-4xl sm:text-5xl text-[var(--text)]">Made for daily reflection.</h1>
          <p className="text-base text-[var(--text-muted)]">Every detail of dearie is thoughtfully shaped to make writing feel effortless and comforting.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            { icon: 'Feather', title: 'Rich-text Diary Editor', desc: 'Bold, italic, headings, lists, and quotes inside a calm blank page with automatic saving.' },
            { icon: 'Mic', title: 'Voice-to-Text Journaling', desc: 'Speak naturally into your microphone and watch your thoughts transcribe straight onto the page.' },
            { icon: 'Palette', title: 'Year in Pixels', desc: 'A sleek 12-month glowy pastel mood mosaic turning every day you write into a colorful visual tapestry.' },
            { icon: 'Lock', title: 'Encrypted Cloud Sync', desc: 'Access your diary on both phone and computer—encrypted with AES-256-GCM before it ever leaves your device.' },
            { icon: 'Smile', title: 'Mood Tracking', desc: 'Tag every entry with one of nine bright, glowy pastel moods and see your emotional history at a glance.' },
            { icon: 'Calendar', title: 'Interactive Calendar', desc: 'Monthly overview highlighting every day you wrote, ready to open with a single tap.' },
            { icon: 'Sparkles', title: 'Daily Writing Prompts', desc: 'Never stare at a blank page with our curated prompt collection and randomizer.' },
            { icon: 'Image', title: 'Memory Photos', desc: 'Attach photographs right inside your journal entries to preserve visual moments.' },
            { icon: 'Download', title: 'Export & Backup', desc: 'Download your entire journal anytime in clean JSON format or print-ready PDF.' }
          ].map((f, i) => (
            <div key={i} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-3">
              <div className="w-10 h-10 rounded-full bg-[var(--surface-alt)] flex items-center justify-center text-[var(--text)]">
                <Icon name={f.icon} size={20} />
              </div>
              <h3 className="font-serif text-xl text-[var(--text)]">{f.title}</h3>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderPrompts = (ctx) => {
    const { WRITING_PROMPTS } = window.Dearie;
    const { openNewEntry } = ctx;
    return (
      <div className="max-w-4xl mx-auto px-5 sm:px-8 py-16 space-y-10">
        <div className="text-center space-y-3">
          <p className="text-xs uppercase tracking-widest text-[#806E63] dark:text-[#DDBBB7]">Inspiration</p>
          <h1 className="font-serif text-4xl text-[var(--text)]">Daily writing prompts</h1>
          <p className="text-sm text-[var(--text-muted)]">Whenever you want to write but don't know where to begin.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {WRITING_PROMPTS.map((p, idx) => (
            <div key={idx} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 flex flex-col justify-between gap-4 hover:border-[#DDBBB7] transition">
              <p className="font-serif text-lg text-[var(--text)]">{p}</p>
              <button type="button" onClick={() => openNewEntry(p)} className="self-start text-xs font-medium text-[#806E63] dark:text-[#DDBBB7] hover:underline underline-offset-4">Write about this →</button>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderManual = (ctx) => {
    const { user, openNewEntry, setAuthMode, navigate } = ctx;
    const sections = [
      {
        num: '01',
        title: 'Getting started & cross-device sync',
        items: [
          'Click "Start your journal" on the homepage or "Start writing" in the top bar to create your diary with a unique username and password.',
          'Your journal is end-to-end encrypted in your browser and synced securely so you can log in from your phone, laptop, or tablet.',
          'Once signed in, you land on your Dashboard with your daily prompt, streak, recent pages, and a quick calendar.'
        ]
      },
      {
        num: '02',
        title: 'Writing, speaking & editing entries',
        items: [
          'Tap "Write about today" or "+ New entry" to open a clean, distraction-free blank page.',
          'Use the toolbar above the editor for Bold, Italic, Headings, Bullet Lists, Numbered Lists, and Quotes.',
          'Tap "Speak" in the toolbar to allow microphone access and dictate your journal hands-free with live speech-to-text.',
          'Click "Add photo" on the right side of the toolbar to attach images directly inside your page.',
          'Everything saves automatically as you type or speak — watch the indicator in the top right switch between "Saving..." and "All changes saved."'
        ]
      },
      {
        num: '03',
        title: 'Moods, tags & favorites',
        items: [
          'Pick one of 9 luminous pastel moods at the bottom of the editor (Happy, Peaceful, Grateful, Loved, Excited, Tired, Sad, Anxious, or Neutral).',
          'Type a word in the tag field and press Enter to organize entries by topic (for example: #morning, #travel, #gratitude).',
          'Tap the star icon on any entry or inside the editor to bookmark meaningful pages as Favorites.'
        ]
      },
      {
        num: '04',
        title: 'Finding old memories & Year in Pixels',
        items: [
          'Open "Journal" to search across titles, entry text, moods, and #tags.',
          'Filter by Mood or Favorites, and sort by Newest, Oldest, or Recently edited.',
          'Switch between Grid, List, Calendar, and Year in Pixels views using the toggle icons in the toolbar.',
          'In Year in Pixels, every day of the year appears as a glowing pastel square — click any colored pixel to open that day\'s entry, or tap a mood in the legend to highlight matching days.'
        ]
      },
      {
        num: '05',
        title: 'Daily writing prompts',
        items: [
          'Visit "Prompts" from the top navigation whenever you feel stuck on what to write.',
          'Click "Write about this →" on any prompt to open a new journal entry pre-titled with that question.',
          'On the Dashboard, tap "Another prompt" to cycle through ideas.'
        ]
      },
      {
        num: '06',
        title: 'Themes & personalization',
        items: [
          'dearie opens in a cozy nighttime dark mode by default.',
          'Tap the Sun / Moon icon in the header (or go to Settings → Appearance) to switch smoothly between dark and light mode.',
          'Your theme choice is remembered automatically across visits.'
        ]
      },
      {
        num: '07',
        title: 'Backup, export & deleting',
        items: [
          'Go to Settings → Export & Backup to download all your entries as a JSON file or use "Print / Save PDF".',
          'Remember to store your password safely—because dearie uses true end-to-end encryption, forgotten passwords cannot be recovered.',
          'To delete a page, open it and tap the trash icon in the top right — dearie will always ask for confirmation first.'
        ]
      },
      {
        num: '08',
        title: 'Installing dearie as an app',
        items: [
          'Click "Download dearie" on the homepage (if available on your device) to install it as a standalone app.',
          'On iPhone / iPad (Safari): tap Share → "Add to Home Screen".',
          'On Android (Chrome): tap the menu (⋮) → "Install app".',
          'Once installed, dearie opens full-screen without browser bars and works offline.'
        ]
      }
    ];

    return (
      <div className="max-w-3xl mx-auto px-5 sm:px-8 py-16 sm:py-20 space-y-12">
        <div className="text-center space-y-3">
          <p className="text-xs uppercase tracking-[0.2em] text-[#806E63] dark:text-[#DDBBB7]">User Manual</p>
          <h1 className="font-serif text-4xl sm:text-5xl text-[var(--text)]">How to use dearie</h1>
          <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-lg mx-auto">
            A simple guide to every corner of your diary — from your first page to Year in Pixels, cloud sync, voice typing, and backups.
          </p>
        </div>

        <div className="space-y-4">
          {sections.map((section) => (
            <section
              key={section.num}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-7 space-y-3"
            >
              <div className="flex items-baseline gap-3">
                <span className="text-xs font-serif text-[#DDBBB7] tracking-widest">{section.num}</span>
                <h2 className="font-serif text-xl sm:text-2xl text-[var(--text)]">{section.title}</h2>
              </div>
              <ul className="space-y-2 pl-7 text-sm text-[var(--text-muted)] leading-relaxed list-disc">
                {section.items.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <div className="text-center pt-4">
          <button
            type="button"
            onClick={() => (user ? openNewEntry() : (setAuthMode('signup'), navigate('auth')))}
            className="px-7 py-3 rounded-full bg-[var(--text)] text-[var(--bg)] text-sm font-medium hover:opacity-90 transition"
          >
            Start writing
          </button>
        </div>
      </div>
    );
  };

  const renderChangelog = (ctx) => {
    const { Icon } = window.Dearie;
    const { user, openNewEntry, setAuthMode, navigate } = ctx;

    const releases = [
      {
        version: 'v1.7',
        badge: 'Latest',
        icon: 'Sparkles',
        title: 'Glowy Pastel Moods, Gridline, Brand Kit & Pen Cursor',
        summary: 'Refreshed all 9 mood colors to be brighter and luminous, added a drifting homepage gridline, built-in Brand Kit, and zero-latency fountain pen cursor.',
        changes: [
          'Replaced the muted mood tones with a bright, glowy pastel palette (buttercup sunshine, mint seafoam, rose coral, cotton-candy pink, apricot peach, periwinkle lavender, sky blue, tangerine blush, and pearl cloud).',
          'Added soft luminous glow effects to Year in Pixels squares and turned the homepage Mood Jar orbs into glowing pastel glass marbles.',
          'Upgraded mood pills across the Dashboard, Journal cards, Editor, and Settings with crisp high-contrast glowing pastel styling in both light and dark themes.',
          'Added a smoothly drifting subtle gridline backdrop on the homepage, a zero-latency pastel-green/red fountain pen cursor, a Resend-style glowing footer wordmark, live status pill, built-in Brand Kit (/brandkit), and Credits & Notice page.'
        ]
      },
      {
        version: 'v1.6',
        badge: 'Feature',
        icon: 'Palette',
        title: 'Year in Pixels (Visual Mood Mosaic)',
        summary: 'See your entire year of emotions at a glance in a cozy 12-month color mosaic.',
        changes: [
          'Added a new Year in Pixels view inside your Journal (alongside Grid, List, and Calendar) showing every day of the year as a soft mood-colored square.',
          'Click any colored pixel to jump straight into that day\'s entry (with a quick day picker when you wrote multiple entries on the same day), or click an empty day to start writing.',
          'Added yearly summary stats (days logged, pages written, and top mood), year switcher arrows, and an interactive mood legend that highlights matching days across the whole year.',
          'Added a direct "Year in Pixels →" shortcut inside Settings → Your mood history.'
        ]
      },
      {
        version: 'v1.5',
        badge: 'Cloud Sync',
        icon: 'Cloud',
        title: 'Encrypted Cloud Sync & Clean Shareable URLs',
        summary: 'Access your private diary seamlessly across your phone and computer, plus shareable page links.',
        changes: [
          'Added end-to-end encrypted cross-device cloud sync via Supabase—log in with the same username and password on any device while keeping entries AES-256-GCM encrypted before leaving your browser.',
          'Added clean, shareable URLs (like /changelogs, /prompts, /about, and /manual) with working browser Back/Forward navigation and dynamic tab titles.',
          'Updated the Privacy Policy, Terms of Service, FAQ, and User Manual to reflect cloud sync, voice-to-text, and offline caching.'
        ]
      },
      {
        version: 'v1.4',
        badge: 'Feature',
        icon: 'Mic',
        title: 'Voice-to-Text Journaling & Changelog',
        summary: 'Speak your thoughts naturally instead of typing, plus a dedicated place to follow dearie updates.',
        changes: [
          'Added a Speak button in the journal editor with clean microphone permission requests and live speech-to-text transcription.',
          'Added a live listening bar with multi-language support (English, Nepali, Hindi, Spanish, French, Japanese, and more) and automatic capitalization & autosave.',
          'Fixed mobile password auto-capitalization and legacy username/email login matching.',
          'Replaced the duplicate "Our story" footer link with this Changelog page.'
        ]
      },
      {
        version: 'v1.3',
        badge: 'Architecture',
        icon: 'Layers',
        title: 'Modular Multi-File Architecture & Offline Polish',
        summary: 'Reorganized the entire app from a single file into clean, easy-to-maintain modules.',
        changes: [
          'Split styles, encryption, utilities, UI components, and pages into dedicated files for faster edits and cleaner deploys.',
          'Synchronized light and dark mode transitions across the glass Mood Jar, reflection sheen, and shadows.',
          'Updated the PWA Service Worker (sw.js) so all split modules stay cached for smooth offline journaling.'
        ]
      },
      {
        version: 'v1.2',
        badge: 'Security',
        icon: 'Lock',
        title: 'Stronger End-to-End Encryption & Safety',
        summary: 'Hardened privacy and protected your journal from accidental overwrites or unsafe pasted HTML.',
        changes: [
          'Added a dedicated "Unlock your diary" screen after page refreshes so encrypted entries can never be accidentally overwritten while locked.',
          'Removed plaintext password storage from localStorage, replacing it with an AES-256-GCM encrypted verifier and automatic legacy account migration.',
          'Added lightweight HTML sanitization on paste, load, and save inside the rich-text editor.'
        ]
      },
      {
        version: 'v1.1',
        badge: 'Quality & Speed',
        icon: 'Sparkles',
        title: 'Performance, Reliability & UX Fixes',
        summary: 'Smoothed out physics performance, timezone accuracy, and everyday journaling flows.',
        changes: [
          'Optimized the Interactive Mood Jar with GPU-accelerated transforms and an auto-sleep physics loop to save battery.',
          'Aligned writing streaks and the monthly calendar to your local timezone.',
          'Synced the Settings username field, persisted display name edits across logins, and fixed autosave timer race conditions.',
          'Queued selected writing prompts when signed out so they open automatically after logging in, updated Dashboard memories live, and added "Start writing" to the mobile menu.',
          'Removed unused legacy code to keep dearie fast and lightweight.'
        ]
      }
    ];

    return (
      <div className="max-w-3xl mx-auto px-5 sm:px-8 py-16 sm:py-20 space-y-12">
        <div className="text-center space-y-3">
          <p className="text-xs uppercase tracking-[0.2em] text-[#806E63] dark:text-[#DDBBB7]">Updates</p>
          <h1 className="font-serif text-4xl sm:text-5xl text-[var(--text)]">Changelog</h1>
          <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-lg mx-auto">
            A quiet record of every feature, fix, and thoughtful improvement added to dearie.
          </p>
        </div>

        <div className="space-y-5">
          {releases.map((rel) => (
            <section
              key={rel.version}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-7 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border)]/70">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-full bg-[var(--surface-alt)] flex items-center justify-center text-[var(--text)]">
                    <Icon name={rel.icon} size={15} />
                  </span>
                  <span className="font-serif text-lg text-[var(--text)]">{rel.version}</span>
                </div>
                <span className="px-3 py-1 rounded-full text-[11px] uppercase tracking-wider bg-[var(--surface-alt)] text-[#806E63] dark:text-[#DDBBB7]">
                  {rel.badge}
                </span>
              </div>

              <div className="space-y-1.5">
                <h2 className="font-serif text-xl sm:text-2xl text-[var(--text)]">{rel.title}</h2>
                <p className="text-xs sm:text-sm text-[var(--text-muted)]">{rel.summary}</p>
              </div>

              <ul className="space-y-2 pl-5 text-sm text-[var(--text-muted)] leading-relaxed list-disc">
                {rel.changes.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <div className="text-center pt-4">
          <button
            type="button"
            onClick={() => (user ? openNewEntry() : (setAuthMode('signup'), navigate('auth')))}
            className="px-7 py-3 rounded-full bg-[var(--text)] text-[var(--bg)] text-sm font-medium hover:opacity-90 transition"
          >
            Start writing
          </button>
        </div>
      </div>
    );
  };

  const renderBrandKit = (ctx) => {
    const { showToast } = ctx;

    const scrollToSection = (id) => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const copyText = (text, label) => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(text)
          .then(() => showToast(`Copied ${label}`))
          .catch(() => fallbackCopy(text, label));
      } else {
        fallbackCopy(text, label);
      }
    };

    const fallbackCopy = (text, label) => {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        showToast(`Copied ${label}`);
      } catch {
        showToast('Unable to copy automatically.');
      }
    };

    const triggerDownload = (url, filename) => {
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    };

    const buildIconSvg = (v, size = 1024) => {
      const bgRect = v.bg ? `<rect width="32" height="32" rx="${v.rounded ? 8 : 0}" fill="${v.bg}" />` : '';
      return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 32 32" fill="none">${bgRect}<path d="${BRAND_LOGO_PATH}" stroke="${v.stroke}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" fill="none" /></svg>`;
    };

    const buildWordmarkSvg = (v, width = 2048, height = 720) => {
      const bgRect = v.bg ? `<rect width="${width}" height="${height}" rx="64" fill="${v.bg}" />` : '';
      return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none">${bgRect}<g transform="translate(465, 224) scale(8.5)"><path d="${BRAND_LOGO_PATH}" stroke="${v.color}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" fill="none" /></g><text x="790" y="438" fill="${v.color}" font-family="'Playfair Display', Georgia, serif" font-size="296" font-weight="500" letter-spacing="-6">dearie</text></svg>`;
    };

    const downloadSvg = (svgMarkup, filename) => {
      const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      triggerDownload(url, `${filename}.svg`);
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      showToast(`Saved ${filename}.svg`);
    };

    const downloadIconPng = (v) => {
      const size = 1024;
      const c = document.createElement('canvas');
      c.width = size;
      c.height = size;
      const c2d = c.getContext('2d');

      if (v.bg) {
        const r = v.rounded ? size * 0.25 : 0;
        c2d.beginPath();
        c2d.moveTo(r, 0);
        c2d.arcTo(size, 0, size, size, r);
        c2d.arcTo(size, size, 0, size, r);
        c2d.arcTo(0, size, 0, 0, r);
        c2d.arcTo(0, 0, size, 0, r);
        c2d.closePath();
        c2d.fillStyle = v.bg;
        c2d.fill();
      }

      c2d.save();
      c2d.scale(size / 32, size / 32);
      c2d.strokeStyle = v.stroke;
      c2d.lineWidth = 2.1;
      c2d.lineCap = 'round';
      c2d.lineJoin = 'round';
      c2d.stroke(new Path2D(BRAND_LOGO_PATH));
      c2d.restore();

      c.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        triggerDownload(url, `${v.filename}.png`);
        setTimeout(() => URL.revokeObjectURL(url), 2000);
        showToast(`Saved ${v.filename}.png (1024×1024)`);
      }, 'image/png');
    };

    const downloadWordmarkPng = async (v) => {
      try {
        if (document.fonts && document.fonts.ready) await document.fonts.ready;
      } catch {}
      const W = 2048;
      const H = 720;
      const c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      const c2d = c.getContext('2d');

      if (v.bg) {
        const r = 64;
        c2d.beginPath();
        c2d.moveTo(r, 0);
        c2d.arcTo(W, 0, W, H, r);
        c2d.arcTo(W, H, 0, H, r);
        c2d.arcTo(0, H, 0, 0, r);
        c2d.arcTo(0, 0, W, 0, r);
        c2d.closePath();
        c2d.fillStyle = v.bg;
        c2d.fill();
      }

      const fontSize = 296;
      const iconSize = 264;
      const gap = 58;
      c2d.font = `500 ${fontSize}px "Playfair Display", Georgia, serif`;
      const textW = c2d.measureText('dearie').width;
      const startX = (W - (iconSize + gap + textW)) / 2;

      c2d.save();
      c2d.translate(startX, (H - iconSize) / 2);
      c2d.scale(iconSize / 32, iconSize / 32);
      c2d.strokeStyle = v.color;
      c2d.lineWidth = 2.1;
      c2d.lineCap = 'round';
      c2d.lineJoin = 'round';
      c2d.stroke(new Path2D(BRAND_LOGO_PATH));
      c2d.restore();

      c2d.fillStyle = v.color;
      c2d.textAlign = 'left';
      c2d.textBaseline = 'middle';
      c2d.fillText('dearie', startX + iconSize + gap, H / 2 + 8);

      c.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        triggerDownload(url, `${v.filename}.png`);
        setTimeout(() => URL.revokeObjectURL(url), 2000);
        showToast(`Saved ${v.filename}.png (2048×720)`);
      }, 'image/png');
    };

    const ICON_VARIANTS = [
      { id: 'icon-dark', title: 'Dark App Icon', subtitle: 'Obsidian (#0A0A0A)', bg: '#0A0A0A', stroke: '#F2F2F2', rounded: true, previewBg: 'bg-[#111113]', filename: 'dearie-icon-dark' },
      { id: 'icon-light', title: 'Light App Icon', subtitle: 'Warm Ivory (#FAF8F4)', bg: '#FAF8F4', stroke: '#34312F', rounded: true, previewBg: 'bg-[#EAE6DF]', filename: 'dearie-icon-light' },
      { id: 'emblem-white', title: 'White Emblem', subtitle: 'Transparent PNG / SVG', bg: null, stroke: '#F2F2F2', rounded: false, previewBg: 'checker-dark', filename: 'dearie-emblem-white' },
      { id: 'emblem-dark', title: 'Charcoal Emblem', subtitle: 'Transparent PNG / SVG', bg: null, stroke: '#34312F', rounded: false, previewBg: 'checker-light', filename: 'dearie-emblem-charcoal' }
    ];

    const WORDMARK_VARIANTS = [
      { id: 'wm-dark', title: 'Wordmark — Dark', subtitle: 'Social headers & dark hero', bg: '#0A0A0A', color: '#F2F2F2', previewBg: 'bg-[#0A0A0A]', filename: 'dearie-wordmark-dark' },
      { id: 'wm-light', title: 'Wordmark — Light', subtitle: 'Warm ivory stationery banner', bg: '#FAF8F4', color: '#34312F', previewBg: 'bg-[#FAF8F4]', filename: 'dearie-wordmark-light' },
      { id: 'wm-trans-white', title: 'Wordmark — White', subtitle: 'Transparent overlay on dark', bg: null, color: '#F2F2F2', previewBg: 'checker-dark', filename: 'dearie-wordmark-white-transparent' },
      { id: 'wm-trans-dark', title: 'Wordmark — Charcoal', subtitle: 'Transparent overlay on light', bg: null, color: '#34312F', previewBg: 'checker-light', filename: 'dearie-wordmark-charcoal-transparent' }
    ];

    const CORE_COLORS = [
      { name: 'Obsidian', role: 'Dark Canvas', hex: '#0A0A0A' },
      { name: 'Charcoal', role: 'Dark Surface', hex: '#141414' },
      { name: 'Warm Ivory', role: 'Light Canvas', hex: '#FAF8F4' },
      { name: 'Linen', role: 'Light Surface', hex: '#F2EDE5' },
      { name: 'Espresso', role: 'Primary Ink', hex: '#34312F' },
      { name: 'Dusty Rose', role: 'Brand Accent', hex: '#DDBBB7' }
    ];

    const MOOD_COLORS = [
      { name: 'Happy', hex: '#FFE382' },
      { name: 'Peaceful', hex: '#A7F3D0' },
      { name: 'Grateful', hex: '#FFB8C9' },
      { name: 'Loved', hex: '#FFACE4' },
      { name: 'Excited', hex: '#FFC48C' },
      { name: 'Tired', hex: '#C9B6FF' },
      { name: 'Sad', hex: '#A6DCFF' },
      { name: 'Anxious', hex: '#FFAFA3' },
      { name: 'Neutral', hex: '#DCE5F2' }
    ];

    return (
      <div className="max-w-5xl mx-auto px-5 sm:px-8 py-14 sm:py-20 space-y-20">
        {/* Hero Intro */}
        <div className="space-y-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] text-xs text-[var(--text-muted)]">
            <span className="w-2 h-2 rounded-full bg-[#A7F3D0]" style={{ boxShadow: '0 0 8px rgba(167,243,208,0.8)' }} />
            <span>Official Brand Identity &amp; Media Assets</span>
          </div>

          <div className="max-w-3xl space-y-4">
            <h1 className="font-serif text-4xl sm:text-6xl leading-[1.06] tracking-tight text-[var(--text)]">
              The <span className="italic text-[#806E63] dark:text-[#DDBBB7]">dearie</span> brand kit.
            </h1>
            <p className="text-base sm:text-lg text-[var(--text-muted)] leading-relaxed max-w-2xl">
              Everything you need to represent <strong className="font-medium text-[var(--text)]">dearie</strong> cleanly and consistently—high-resolution emblems, wordmarks, our stationery and glowy pastel palettes, typography, and usage guidelines.
            </p>
          </div>

          {/* Quick Facts Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-3xl">
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <p className="text-[10px] uppercase tracking-widest text-[var(--text-muted)]">Name</p>
              <p className="font-serif text-lg text-[var(--text)] mt-0.5">dearie</p>
            </div>
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <p className="text-[10px] uppercase tracking-widest text-[var(--text-muted)]">Tagline</p>
              <p className="text-xs text-[var(--text)] mt-1.5 leading-snug">A little space for your everything.</p>
            </div>
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <p className="text-[10px] uppercase tracking-widest text-[var(--text-muted)]">Display Font</p>
              <p className="font-serif text-base text-[var(--text)] mt-1">Playfair Display</p>
            </div>
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <p className="text-[10px] uppercase tracking-widest text-[var(--text-muted)]">UI Font</p>
              <p className="text-sm font-medium text-[var(--text)] mt-1.5">DM Sans</p>
            </div>
          </div>

          {/* Section Jump Navigation */}
          <nav aria-label="Brand kit sections" className="flex flex-wrap items-center gap-2 py-3 border-y border-[var(--border)] text-xs sm:text-sm">
            {[
              { id: 'brand-logos', label: '01 · Logos' },
              { id: 'brand-colors', label: '02 · Colors' },
              { id: 'brand-typography', label: '03 · Typography' },
              { id: 'brand-guidelines', label: '04 · Guidelines' }
            ].map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => scrollToSection(link.id)}
                className="px-3.5 py-1.5 rounded-full text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-alt)] transition"
              >
                {link.label}
              </button>
            ))}
          </nav>
        </div>

        {/* 01. Logos & Wordmarks */}
        <section id="brand-logos" className="scroll-mt-24 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--border)] pb-5">
            <div className="space-y-1.5">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#806E63] dark:text-[#DDBBB7]">01 · Brand Marks</p>
              <h2 className="font-serif text-3xl sm:text-4xl text-[var(--text)]">Logos &amp; Wordmarks</h2>
            </div>
            <p className="text-xs text-[var(--text-muted)] max-w-sm">
              Download crisp 1024px / 2048px PNGs, infinite-scale SVGs, or copy raw SVG markup directly to your clipboard.
            </p>
          </div>

          {/* Emblems & App Icons */}
          <div className="space-y-4">
            <h3 className="text-xs uppercase tracking-[0.18em] text-[var(--text-muted)]">App Icons &amp; Emblems · 1024 × 1024</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {ICON_VARIANTS.map((v) => (
                <div key={v.id} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 flex flex-col gap-3.5 transition hover:border-[#DDBBB7]/60">
                  <div className={`aspect-square rounded-xl ${v.previewBg} border border-[var(--border)]/70 flex items-center justify-center p-6`}>
                    <div
                      className={`w-24 h-24 flex items-center justify-center ${v.bg ? 'shadow-xl rounded-[22px]' : ''}`}
                      style={v.bg ? { background: v.bg } : undefined}
                    >
                      <svg width="74" height="74" viewBox="0 0 32 32" fill="none">
                        <path d={BRAND_LOGO_PATH} stroke={v.stroke} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-serif text-base text-[var(--text)]">{v.title}</h4>
                    <p className="text-[11px] text-[var(--text-muted)]">{v.subtitle}</p>
                  </div>
                  <div className="flex items-center gap-1.5 mt-auto pt-1">
                    <button
                      type="button"
                      onClick={() => downloadIconPng(v)}
                      className="flex-1 px-3 py-1.5 rounded-full bg-[var(--text)] text-[var(--bg)] text-[11px] font-medium hover:opacity-90 transition"
                    >
                      PNG
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadSvg(buildIconSvg(v), v.filename)}
                      className="px-3 py-1.5 rounded-full border border-[var(--border)] text-[11px] text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-alt)] transition"
                    >
                      SVG
                    </button>
                    <button
                      type="button"
                      onClick={() => copyText(buildIconSvg(v, 32), `${v.title} SVG`)}
                      className="px-2.5 py-1.5 rounded-full border border-[var(--border)] text-[11px] text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-alt)] transition"
                      title="Copy SVG code"
                    >
                      Copy
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Horizontal Wordmarks */}
          <div className="space-y-4">
            <h3 className="text-xs uppercase tracking-[0.18em] text-[var(--text-muted)]">Full Horizontal Wordmarks · 2048 × 720</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {WORDMARK_VARIANTS.map((v) => (
                <div key={v.id} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 flex flex-col gap-4 transition hover:border-[#DDBBB7]/60">
                  <div className={`h-36 rounded-xl ${v.previewBg} border border-[var(--border)]/70 flex items-center justify-center px-6`}>
                    <div className="inline-flex items-center gap-3" style={{ color: v.color }}>
                      <svg width="42" height="42" viewBox="0 0 32 32" fill="none" className="shrink-0">
                        <path d={BRAND_LOGO_PATH} stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <span className="font-serif text-4xl sm:text-5xl lowercase tracking-tight font-medium leading-none">dearie</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h4 className="font-serif text-base text-[var(--text)]">{v.title}</h4>
                      <p className="text-[11px] text-[var(--text-muted)]">{v.subtitle}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => downloadWordmarkPng(v)}
                        className="px-3.5 py-1.5 rounded-full bg-[var(--text)] text-[var(--bg)] text-[11px] font-medium hover:opacity-90 transition"
                      >
                        PNG
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadSvg(buildWordmarkSvg(v), v.filename)}
                        className="px-3 py-1.5 rounded-full border border-[var(--border)] text-[11px] text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-alt)] transition"
                      >
                        SVG
                      </button>
                      <button
                        type="button"
                        onClick={() => copyText(buildWordmarkSvg(v), `${v.title} SVG`)}
                        className="px-2.5 py-1.5 rounded-full border border-[var(--border)] text-[11px] text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-alt)] transition"
                        title="Copy SVG code"
                      >
                        Copy
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 02. Color System */}
        <section id="brand-colors" className="scroll-mt-24 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--border)] pb-5">
            <div className="space-y-1.5">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#806E63] dark:text-[#DDBBB7]">02 · Color System</p>
              <h2 className="font-serif text-3xl sm:text-4xl text-[var(--text)]">Stationery &amp; Glowy Pastels</h2>
            </div>
            <p className="text-xs text-[var(--text-muted)] max-w-sm">
              Click any color swatch below to instantly copy its HEX code.
            </p>
          </div>

          <div className="space-y-4">
            <h3 className="text-xs uppercase tracking-[0.18em] text-[var(--text-muted)]">Core Surfaces &amp; Ink</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
              {CORE_COLORS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => copyText(c.hex, `${c.name} (${c.hex})`)}
                  className="group text-left rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 space-y-2.5 hover:border-[#DDBBB7]/70 transition focus:outline-none"
                >
                  <div
                    className="h-16 w-full rounded-xl border border-black/10 dark:border-white/10 transition-transform duration-200 group-hover:scale-[1.02]"
                    style={{ background: c.hex }}
                  />
                  <div>
                    <p className="text-xs font-medium text-[var(--text)]">{c.name}</p>
                    <p className="text-[10px] text-[var(--text-muted)]">{c.role}</p>
                    <p className="text-[11px] font-mono text-[var(--text-muted)] group-hover:text-[var(--text)] mt-1 transition">{c.hex}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-xs uppercase tracking-[0.18em] text-[var(--text-muted)]">Signature Glowy Pastel Moods</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
              {MOOD_COLORS.map((m) => (
                <button
                  key={m.hex}
                  type="button"
                  onClick={() => copyText(m.hex, `${m.name} (${m.hex})`)}
                  className="group text-left rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 flex items-center gap-3 hover:border-[#DDBBB7]/70 transition focus:outline-none"
                >
                  <span
                    className="w-10 h-10 rounded-xl shrink-0 border border-white/40 transition-transform duration-200 group-hover:scale-105"
                    style={{ background: m.hex, boxShadow: `0 0 14px ${m.hex}66` }}
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[var(--text)] truncate">{m.name}</p>
                    <p className="text-[11px] font-mono text-[var(--text-muted)] group-hover:text-[var(--text)] transition">{m.hex}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 03. Typography */}
        <section id="brand-typography" className="scroll-mt-24 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--border)] pb-5">
            <div className="space-y-1.5">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#806E63] dark:text-[#DDBBB7]">03 · Typography</p>
              <h2 className="font-serif text-3xl sm:text-4xl text-[var(--text)]">Editorial &amp; Quiet</h2>
            </div>
            <p className="text-xs text-[var(--text-muted)] max-w-sm">
              We pair a classic literary serif for headlines and emotion with a clean, legible geometric sans for UI and writing.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-7 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-3 py-1 rounded-full text-[11px] uppercase tracking-wider bg-[var(--surface-alt)] text-[var(--text-muted)]">Display &amp; Wordmark</span>
                  <a href="https://fonts.google.com/specimen/Playfair+Display" target="_blank" rel="noopener noreferrer" className="text-xs text-[var(--text-muted)] hover:text-[var(--text)] transition">Google Fonts ↗</a>
                </div>
                <p className="font-serif text-6xl sm:text-7xl text-[var(--text)] tracking-tight leading-none">Aa</p>
                <h3 className="font-serif text-2xl text-[var(--text)]">Playfair Display</h3>
                <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                  Used for the lowercase <span className="font-serif text-[var(--text)]">dearie</span> wordmark, hero headings, diary titles, and italic quotes.
                </p>
              </div>
              <div className="pt-5 border-t border-[var(--border)] space-y-1.5 font-serif text-sm text-[var(--text-muted)]">
                <p className="text-[var(--text)] text-base">“Every day has a story, even the ordinary ones.”</p>
                <p className="italic break-all">ABCDEFGHIJKLMNOPQRSTUVWXYZ · abcdefghijklmnopqrstuvwxyz · 0123456789</p>
              </div>
            </div>

            <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-7 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-3 py-1 rounded-full text-[11px] uppercase tracking-wider bg-[var(--surface-alt)] text-[var(--text-muted)]">Interface &amp; Body</span>
                  <a href="https://fonts.google.com/specimen/DM+Sans" target="_blank" rel="noopener noreferrer" className="text-xs text-[var(--text-muted)] hover:text-[var(--text)] transition">Google Fonts ↗</a>
                </div>
                <p className="font-sans text-6xl sm:text-7xl font-medium text-[var(--text)] tracking-tight leading-none">Aa</p>
                <h3 className="font-sans text-2xl font-medium text-[var(--text)]">DM Sans</h3>
                <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                  Used for navigation, buttons, labels, metadata, and long-form journal entries for calm readability on every screen.
                </p>
              </div>
              <div className="pt-5 border-t border-[var(--border)] space-y-1.5 font-sans text-sm text-[var(--text-muted)]">
                <p className="text-[var(--text)]">Free forever · End-to-end encrypted · Open source</p>
                <p className="break-all">ABCDEFGHIJKLMNOPQRSTUVWXYZ · abcdefghijklmnopqrstuvwxyz · 0123456789</p>
              </div>
            </div>
          </div>
        </section>

        {/* 04. Usage Guidelines */}
        <section id="brand-guidelines" className="scroll-mt-24 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--border)] pb-5">
            <div className="space-y-1.5">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#806E63] dark:text-[#DDBBB7]">04 · Guidelines</p>
              <h2 className="font-serif text-3xl sm:text-4xl text-[var(--text)]">Keep it quiet &amp; clean</h2>
            </div>
            <p className="text-xs text-[var(--text-muted)] max-w-sm">
              A few simple rules to keep the dearie mark crisp across press, social media, and partner pages.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-[#A7F3D0]/15 text-[#10B981] dark:text-[#A7F3D0] border border-[#A7F3D0]/40">
                <span>✓</span>
                <span>Do</span>
              </div>
              <ul className="space-y-3 text-sm text-[var(--text-muted)] leading-relaxed">
                <li className="flex items-start gap-2.5">
                  <span className="text-[#10B981] dark:text-[#A7F3D0] mt-0.5">•</span>
                  <span>Always write the brand name in lowercase: <strong className="font-serif text-[var(--text)] font-medium">dearie</strong>.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-[#10B981] dark:text-[#A7F3D0] mt-0.5">•</span>
                  <span>Leave generous breathing room (at least half the emblem's width) around the logo on all sides.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-[#10B981] dark:text-[#A7F3D0] mt-0.5">•</span>
                  <span>Use the white mark on dark surfaces (<code className="text-xs">#0A0A0A</code>) and the charcoal mark on warm light surfaces (<code className="text-xs">#FAF8F4</code>).</span>
                </li>
              </ul>
            </div>

            <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-[#FF6B7A]/15 text-[#E11D48] dark:text-[#FF8FA3] border border-[#FF6B7A]/40">
                <span>✕</span>
                <span>Don't</span>
              </div>
              <ul className="space-y-3 text-sm text-[var(--text-muted)] leading-relaxed">
                <li className="flex items-start gap-2.5">
                  <span className="text-[#E11D48] dark:text-[#FF8FA3] mt-0.5">•</span>
                  <span>Don't capitalize or style the wordmark as <span className="line-through">DEARIE</span> or <span className="line-through">Dearie</span> in logos.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-[#E11D48] dark:text-[#FF8FA3] mt-0.5">•</span>
                  <span>Don't stretch, skew, rotate, or add heavy drop-shadows or busy gradients to the emblem stroke.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-[#E11D48] dark:text-[#FF8FA3] mt-0.5">•</span>
                  <span>Don't place the logo over cluttered photography or low-contrast backgrounds where the linework fades out.</span>
                </li>
              </ul>
            </div>
          </div>
        </section>
      </div>
    );
  };

  const renderLegal = (type) => (
    <div className="max-w-3xl mx-auto px-5 sm:px-8 py-16 space-y-6">
      <p className="text-xs uppercase tracking-widest text-[#806E63] dark:text-[#DDBBB7]">Legal</p>
      <h1 className="font-serif text-4xl text-[var(--text)]">{type === 'privacy' ? 'Privacy Policy' : 'Terms of Service'}</h1>
      <p className="text-xs text-[var(--text-muted)]">Last updated: December 31, 2026</p>

      {type === 'privacy' ? (
        <div className="space-y-5 text-sm text-[var(--text-muted)] leading-relaxed">
          <p>
            At <strong className="text-[var(--text)]">dearie</strong>, your journal is deeply personal. We designed dearie from the ground up with privacy, transparency, and client-side end-to-end encryption so your thoughts remain yours alone.
          </p>

          <h3 className="font-serif text-lg text-[var(--text)] pt-2">1. Information We Store</h3>
          <p>When you create a dearie account, we store only the minimum information required to sync and protect your diary across devices:</p>
          <ul className="list-disc pl-6 space-y-1.5">
            <li><strong className="text-[var(--text)]">Account identifiers:</strong> Your chosen username and display name (no email address or phone number is required).</li>
            <li><strong className="text-[var(--text)]">Cryptographic metadata:</strong> A random salt, an encrypted password verifier, and a domain-separated authentication hash used strictly to authorize cloud saves and account changes.</li>
            <li><strong className="text-[var(--text)]">Encrypted journal data:</strong> Your journal entries—including titles, text, moods, tags, favorites, and any photos you attach—stored strictly as encrypted ciphertext.</li>
          </ul>

          <h3 className="font-serif text-lg text-[var(--text)] pt-2">2. End-to-End Encryption (Zero-Knowledge Design)</h3>
          <p>
            Your journal entries are encrypted right inside your browser using <strong className="text-[var(--text)]">AES-256-GCM</strong> with a key derived from your password via <strong className="text-[var(--text)]">PBKDF2 (100,000 iterations, SHA-256)</strong> before anything is saved or synced. Your plaintext password and encryption key exist only in your browser's active memory while unlocked and are never sent to or stored on any server. Because of this, <strong className="text-[var(--text)]">no one—not even the developers or our database host—can read or decrypt your diary without your password.</strong>
          </p>

          <h3 className="font-serif text-lg text-[var(--text)] pt-2">3. Cloud Sync &amp; Local Offline Storage</h3>
          <p>
            To let you access your journal seamlessly on both your phone and computer, your encrypted account and encrypted entries are synced via <strong className="text-[var(--text)]">Supabase</strong>. We also keep an encrypted local copy and essential preferences (such as your light/dark theme, speech language, and active session) in your browser's <code className="text-xs">localStorage</code> and PWA cache so dearie loads quickly and works offline.
          </p>

          <h3 className="font-serif text-lg text-[var(--text)] pt-2">4. Voice-to-Text &amp; Microphone Access</h3>
          <p>
            dearie only requests microphone permission when you explicitly tap the <strong className="text-[var(--text)]">Speak</strong> button inside the editor. Speech-to-text transcription is powered by your browser's built-in Web Speech API (such as Chrome, Safari, or Edge). <strong className="text-[var(--text)]">dearie never records, saves, or uploads raw audio files.</strong> Please note that your browser provider (e.g., Google or Apple) may process voice audio according to their own privacy policy to convert speech into text. You can revoke microphone access anytime in your browser settings.
          </p>

          <h3 className="font-serif text-lg text-[var(--text)] pt-2">5. Third-Party Infrastructure &amp; No Tracking</h3>
          <p>
            dearie does <strong className="text-[var(--text)]">not</strong> sell your data, show ads, or use third-party behavioral ad trackers. To deliver the web app reliably, dearie uses <strong className="text-[var(--text)]">Vercel</strong> for website hosting, <strong className="text-[var(--text)]">Supabase</strong> for encrypted database sync, and standard public CDNs (Google Fonts, Tailwind, React, Lucide) to load interface assets.
          </p>

          <h3 className="font-serif text-lg text-[var(--text)] pt-2">6. Your Control, Exports &amp; Permanent Deletion</h3>
          <p>
            You are always in full control of your journal. At any time, you can export your entire diary as JSON or print/save it as a PDF from <strong className="text-[var(--text)]">Settings</strong>, delete individual pages, or click <strong className="text-[var(--text)]">Delete account</strong> to permanently erase your account and encrypted entries from both your device and our cloud database.
          </p>

          <h3 className="font-serif text-lg text-[var(--text)] pt-2">7. Open Source Transparency</h3>
          <p>
            dearie is open source. You are welcome to inspect how your data and encryption are handled anytime on our{' '}
            <a
              href="https://github.com/aaghmr/dearie"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--text)] underline underline-offset-4 hover:text-[#806E63] dark:hover:text-[#DDBBB7] transition"
            >
              GitHub repository
            </a>
            .
          </p>
        </div>
      ) : (
        <div className="space-y-5 text-sm text-[var(--text-muted)] leading-relaxed">
          <p>
            Welcome to <strong className="text-[var(--text)]">dearie</strong>. By accessing or using dearie, you agree to these Terms of Service. Please read them carefully—we've kept them plain, honest, and easy to understand.
          </p>

          <h3 className="font-serif text-lg text-[var(--text)] pt-2">1. Personal &amp; Lawful Use</h3>
          <p>
            dearie is a personal digital journaling space intended for private reflection and lawful personal expression. You agree not to misuse the service, attempt to disrupt or overload our infrastructure, or use automated tools to abuse account creation or storage.
          </p>

          <h3 className="font-serif text-lg text-[var(--text)] pt-2">2. Ownership of Your Content</h3>
          <p>
            Everything you write, dictate, or attach in dearie belongs <strong className="text-[var(--text)]">100% to you</strong>. We claim no ownership or rights over your journal entries or photos. Because your entries are end-to-end encrypted in your browser, we cannot view, moderate, or access your private content.
          </p>

          <h3 className="font-serif text-lg text-[var(--text)] pt-2">3. End-to-End Encryption &amp; Password Responsibility</h3>
          <p>
            Your password is the sole key used to decrypt your journal. You are solely responsible for remembering or safely storing your password.{' '}
            <strong className="text-[var(--text)]">
              If you forget your password, your encrypted journal will be permanently inaccessible and cannot be reset or recovered—even by the developers.
            </strong>
          </p>

          <h3 className="font-serif text-lg text-[var(--text)] pt-2">4. Accounts &amp; Usernames</h3>
          <p>
            Usernames are unique across dearie and claimed on a first-come basis. You may update your display name or switch to another available username anytime from <strong className="text-[var(--text)]">Settings</strong>. Please keep your login credentials and devices secure, and avoid storing sensitive financial credentials or regulated secrets inside diary entries.
          </p>

          <h3 className="font-serif text-lg text-[var(--text)] pt-2">5. Voice-to-Text &amp; Device Features</h3>
          <p>
            Optional features such as Voice-to-Text journaling and offline PWA installation depend on your device, microphone hardware, and browser support. We cannot guarantee speech recognition accuracy or availability on every browser or operating system.
          </p>

          <h3 className="font-serif text-lg text-[var(--text)] pt-2">6. Free Service, Availability &amp; Backups</h3>
          <p>
            dearie is provided free of charge and open source on an <strong className="text-[var(--text)]">"as is" and "as available"</strong> basis, without warranties of any kind. While we work hard to keep cloud sync and offline storage reliable, we cannot guarantee uninterrupted uptime or zero risk of data loss. <strong className="text-[var(--text)]">We strongly recommend exporting a personal JSON backup from Settings every so often</strong> to keep an extra copy of irreplaceable memories.
          </p>

          <h3 className="font-serif text-lg text-[var(--text)] pt-2">7. Account Deletion</h3>
          <p>
            You may stop using dearie or permanently delete your account at any time from <strong className="text-[var(--text)]">Settings</strong>. Account deletion is immediate and irreversible.
          </p>

          <h3 className="font-serif text-lg text-[var(--text)] pt-2">8. Changes to These Terms</h3>
          <p>
            As dearie grows and new features are added, we may update these Terms or our Privacy Policy. We will update the "Last updated" date at the top of this page and note meaningful changes in our Changelog. Continuing to use dearie after an update means you accept the revised terms.
          </p>
        </div>
      )}
    </div>
  );

  const renderCredits = () => {
    const { Icon } = window.Dearie;

    return (
      <div className="max-w-3xl mx-auto px-5 sm:px-8 py-16 sm:py-20 space-y-10">
        <div className="text-center space-y-3">
          <p className="text-xs uppercase tracking-[0.2em] text-[#806E63] dark:text-[#DDBBB7]">Legal &amp; Transparency</p>
          <h1 className="font-serif text-4xl sm:text-5xl text-[var(--text)]">Credits &amp; Notice</h1>
          <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-lg mx-auto">
            An honest, transparent look at how dearie is built, hosted, protected, and shared.
          </p>
        </div>

        <div className="space-y-5">
          {/* 01. Independent Personal Project */}
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-7 space-y-3">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-[var(--surface-alt)] flex items-center justify-center text-[var(--text)] shrink-0">
                <Icon name="Feather" size={15} />
              </span>
              <div>
                <p className="text-[11px] font-serif text-[#DDBBB7] tracking-widest">01</p>
                <h2 className="font-serif text-xl sm:text-2xl text-[var(--text)]">Independent Personal Project</h2>
              </div>
            </div>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              <strong className="text-[var(--text)]">dearie</strong> is an independent personal project created by{' '}
              <a
                href="https://github.com/aaghmr"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--text)] underline underline-offset-4 hover:text-[#806E63] dark:hover:text-[#DDBBB7] transition"
              >
                aayaam
              </a>
              . It is not affiliated with, endorsed by, sponsored by, or connected to any company, organization, or commercial brand.
            </p>
          </section>

          {/* 02. Built with Help from Gemini */}
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-7 space-y-3">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-[var(--surface-alt)] flex items-center justify-center text-[var(--text)] shrink-0">
                <Icon name="Sparkles" size={15} />
              </span>
              <div>
                <p className="text-[11px] font-serif text-[#DDBBB7] tracking-widest">02</p>
                <h2 className="font-serif text-xl sm:text-2xl text-[var(--text)]">Built with the Help of Gemini</h2>
              </div>
            </div>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              In the spirit of full transparency, <strong className="text-[var(--text)]">dearie</strong> was designed and built with the assistance of <strong className="text-[var(--text)]">Gemini</strong> (Google's AI) as a coding and creative collaborator—helping bring ideas, features, polish, and security improvements to life.
            </p>
          </section>

          {/* 03. Open Source & Secure Hosting */}
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-7 space-y-3">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-[var(--surface-alt)] flex items-center justify-center text-[var(--text)] shrink-0">
                <Icon name="Globe" size={15} />
              </span>
              <div>
                <p className="text-[11px] font-serif text-[#DDBBB7] tracking-widest">03</p>
                <h2 className="font-serif text-xl sm:text-2xl text-[var(--text)]">Open Source &amp; Hosting</h2>
              </div>
            </div>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              Every file that powers dearie is publicly available on{' '}
              <a
                href="https://github.com/aaghmr/dearie"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--text)] underline underline-offset-4 hover:text-[#806E63] dark:hover:text-[#DDBBB7] transition"
              >
                GitHub
              </a>{' '}
              so anyone can inspect how it works with zero hidden code. The live application is securely hosted and delivered online over HTTPS using <strong className="text-[var(--text)]">Vercel</strong>.
            </p>
          </section>

          {/* 04. Security & Safety Measures */}
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-7 space-y-4">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-[var(--surface-alt)] flex items-center justify-center text-[var(--text)] shrink-0">
                <Icon name="Lock" size={15} />
              </span>
              <div>
                <p className="text-[11px] font-serif text-[#DDBBB7] tracking-widest">04</p>
                <h2 className="font-serif text-xl sm:text-2xl text-[var(--text)]">Security &amp; Safety Architecture</h2>
              </div>
            </div>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              Your private writing is protected by multiple layers of client-side and cloud security:
            </p>
            <ul className="space-y-2.5 pl-5 text-sm text-[var(--text-muted)] leading-relaxed list-disc">
              <li>
                <strong className="text-[var(--text)]">AES-256-GCM End-to-End Encryption:</strong> Entries, titles, moods, tags, and photos are encrypted inside your browser via the native Web Crypto API using a key derived from your password with <strong className="text-[var(--text)]">PBKDF2 (100,000 iterations, SHA-256)</strong> before anything is saved or synced.
              </li>
              <li>
                <strong className="text-[var(--text)]">Zero Plaintext Passwords:</strong> Your password is never stored anywhere. Accounts use a random salt, an encrypted verifier, and a domain-separated authentication hash for cloud writes.
              </li>
              <li>
                <strong className="text-[var(--text)]">Locked-Down Cloud Sync (Supabase):</strong> Direct database table access is blocked via Row Level Security (RLS), and only scrambled ciphertext is ever stored in the cloud.
              </li>
              <li>
                <strong className="text-[var(--text)]">In-Memory Key Protection:</strong> Your encryption key lives only in active browser memory—refreshing the page automatically locks your diary behind the unlock screen.
              </li>
              <li>
                <strong className="text-[var(--text)]">HTML Sanitization &amp; Privacy First:</strong> Rich-text content is sanitized on paste, load, and save to strip unsafe tags or scripts. No email, phone number, ads, or behavioral trackers are used, and Voice-to-Text never records or uploads raw audio files.
              </li>
            </ul>
          </section>

          {/* 05. Fair Use, Inspiration & Anti-Copying Notice */}
          <section className="rounded-2xl border border-[#DDBBB7]/50 bg-[var(--surface-alt)]/70 p-6 sm:p-7 space-y-3">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-[var(--surface)] flex items-center justify-center text-[var(--text)] shrink-0">
                <Icon name="Heart" size={15} />
              </span>
              <div>
                <p className="text-[11px] font-serif text-[#DDBBB7] tracking-widest">05</p>
                <h2 className="font-serif text-xl sm:text-2xl text-[var(--text)]">Respect the Project — Don't Copy or Steal</h2>
              </div>
            </div>
            <div className="space-y-3 text-sm text-[var(--text-muted)] leading-relaxed">
              <p>
                Because dearie's files are public on GitHub, you are warmly welcome to <strong className="text-[var(--text)]">explore the code, learn from it, take inspiration</strong>, or <strong className="text-[var(--text)]">contribute</strong> bug fixes and improvements back to the project.
              </p>
              <p>
                However, please <strong className="text-[var(--text)]">do not copy, clone, rebrand, or steal dearie's design, branding, code, or concept</strong> to pass it off as your own app or deploy lookalike copies. A lot of care, thought, and late nights went into building this little space—please respect the work and build something uniquely yours.
              </p>
            </div>
          </section>
        </div>
      </div>
    );
  };

  Object.assign(window.Dearie, {
    renderHome,
    renderAbout,
    renderFeatures,
    renderPrompts,
    renderManual,
    renderChangelog,
    renderBrandKit,
    renderLegal,
    renderCredits
  });
})();
