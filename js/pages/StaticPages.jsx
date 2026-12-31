(() => {
  window.Dearie = window.Dearie || {};

  const renderHome = (ctx) => {
    const { Icon, InteractiveMoodJar } = window.Dearie;
    const { darkMode, entries, user, isInstalled, handleInstallClick, openNewEntry, setAuthMode, navigate } = ctx;

    return (
      <div className="space-y-20 sm:space-y-28 pb-24">
        <section className="max-w-5xl mx-auto px-5 sm:px-8 pt-12 sm:pt-20">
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
                  onClick={() => (user ? openNewEntry() : (setAuthMode('signup'), navigate('auth')))}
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
                Free forever · End-to-end encrypted · Works offline on phone &amp; desktop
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
                  No feeds, no followers, no one peeking. Locked with your password using AES-256 encryption right in your browser.
                </p>
              </div>
              <p className="text-xs font-serif italic text-[var(--text-muted)] pt-3">
                Stored locally. Export anytime.
              </p>
            </div>

            <div className="reveal reveal-delay-3 md:col-span-5 rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-7 sm:p-8 space-y-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--surface-alt)] text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                <Icon name="Calendar" size={12} /> Calendar
              </span>
              <h3 className="font-serif text-2xl text-[var(--text)]">Your month, at a glance.</h3>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                See every day you wrote highlighted on an interactive calendar and jump back into old memories in one tap.
              </p>
            </div>

            <div className="reveal reveal-delay-4 md:col-span-7 rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-7 sm:p-8 space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--surface-alt)] text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                <Icon name="Sparkles" size={12} /> Daily reflection
              </span>
              <h3 className="font-serif text-2xl text-[var(--text)]">Never stare at a blank page.</h3>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                Gentle daily writing prompts, a random memory card, and 9 soft moods make building a journaling habit feel calm and effortless.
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
                a: 'Yes. Your entries stay locally in your browser and are protected with AES-256-GCM end-to-end encryption using your password. No one else can read them.'
              },
              {
                q: 'What happens if I forget my password?',
                a: 'Because dearie uses true end-to-end encryption with zero server storage, forgotten passwords cannot be recovered. We recommend keeping your password somewhere safe and downloading JSON backups.'
              },
              {
                q: 'Can I use dearie offline?',
                a: 'Yes! Click "Download dearie" to install it on your phone or laptop—it opens full-screen and works even without internet.'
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
                  href="https://github.com/aayxxm/dearie"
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
            href="https://github.com/aayxxm"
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
            { icon: 'Smile', title: 'Mood Tracking', desc: 'Tag every entry with one of nine gentle moods and see your emotional history at a glance.' },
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
        title: 'Getting started',
        items: [
          'Click "Start your journal" on the homepage or "Start writing" in the top bar to create your diary.',
          'Your account and entries are stored locally in your browser — no external servers or complicated setup required.',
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
          'Pick one of 9 moods at the bottom of the editor (Happy, Peaceful, Grateful, Loved, Excited, Tired, Sad, Anxious, or Neutral).',
          'Type a word in the tag field and press Enter to organize entries by topic (for example: #morning, #travel, #gratitude).',
          'Tap the star icon on any entry or inside the editor to bookmark meaningful pages as Favorites.'
        ]
      },
      {
        num: '04',
        title: 'Finding old memories',
        items: [
          'Open "Journal" to search across titles, entry text, moods, and #tags.',
          'Filter by Mood or Favorites, and sort by Newest, Oldest, or Recently edited.',
          'Switch between Grid, List, and Calendar views using the toggle icons in the toolbar.',
          'In Calendar view, highlighted dates indicate days you wrote — tap a date to open that entry or start a new one for that day.'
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
          'Because entries live in your browser storage, we recommend saving a JSON backup every once in a while.',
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
            A simple guide to every corner of your diary — from your first page to voice typing, backups, and offline use.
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
        version: 'v1.4',
        badge: 'Latest',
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

  const renderLegal = (type) => (
    <div className="max-w-3xl mx-auto px-5 sm:px-8 py-16 space-y-6">
      <p className="text-xs uppercase tracking-widest text-[#806E63] dark:text-[#DDBBB7]">Legal</p>
      <h1 className="font-serif text-4xl text-[var(--text)]">{type === 'privacy' ? 'Privacy Policy' : 'Terms of Service'}</h1>
      <p className="text-xs text-[var(--text-muted)]">Last updated: December 2026</p>
      {type === 'privacy' ? (
        <div className="space-y-4 text-sm text-[var(--text-muted)] leading-relaxed">
          <p>At dearie, your journal entries are personal. In this browser-based edition, your account details, theme preferences, and diary entries are stored locally in your browser's <code className="text-xs">localStorage</code> and are not transmitted to external servers.</p>
          <h3 className="font-serif text-lg text-[var(--text)] pt-2">End-to-End Encryption</h3>
          <p>Your journal entries are protected with client-side <strong>AES-256-GCM end-to-end encryption</strong> using a key derived from your password via PBKDF2. Your encryption key exists only in your browser's active memory while you are signed in and is never stored on any server. Because of this, no one — not even the developers — can read or decrypt your diary without your password.</p>
          <h3 className="font-serif text-lg text-[var(--text)] pt-2">Data Storage &amp; Deletion</h3>
          <p>You remain in full control of your data. You can delete individual entries anytime, export your entire journal as JSON or PDF, or delete your account to permanently remove all local data.</p>
          <h3 className="font-serif text-lg text-[var(--text)] pt-2">Cookies &amp; Preferences</h3>
          <p>We store only essential local preferences, such as your selected light or dark theme and active session.</p>
        </div>
      ) : (
        <div className="space-y-4 text-sm text-[var(--text-muted)] leading-relaxed">
          <p>Welcome to dearie. By using this personal journaling platform, you agree to use it respectfully and solely for lawful personal expression.</p>
          <h3 className="font-serif text-lg text-[var(--text)] pt-2">Your Content</h3>
          <p>Everything you write in dearie belongs to you. Because entries in this version are saved locally on your device, we recommend regularly exporting a JSON backup of your journal.</p>
          <h3 className="font-serif text-lg text-[var(--text)] pt-2">End-to-End Encryption &amp; Password Responsibility</h3>
          <p>dearie encrypts your journal entries using your password. You are solely responsible for remembering or safely storing your password. <strong>If you forget your password, your encrypted journal will be permanently inaccessible and cannot be recovered, even by the developers.</strong></p>
          <h3 className="font-serif text-lg text-[var(--text)] pt-2">Account Security</h3>
          <p>Please keep your device and login credentials secure. Do not store sensitive financial passwords or regulated secrets in plain diary entries.</p>
        </div>
      )}
    </div>
  );

  Object.assign(window.Dearie, {
    renderHome,
    renderAbout,
    renderFeatures,
    renderPrompts,
    renderManual,
    renderChangelog,
    renderLegal
  });
})();
