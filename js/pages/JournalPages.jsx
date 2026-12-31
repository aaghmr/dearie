(() => {
  window.Dearie = window.Dearie || {};

  const VOICE_LANGUAGES = [
    { code: 'en-US', label: 'English (US)' },
    { code: 'en-GB', label: 'English (UK)' },
    { code: 'ne-NP', label: 'Nepali' },
    { code: 'hi-IN', label: 'Hindi' },
    { code: 'es-ES', label: 'Spanish' },
    { code: 'fr-FR', label: 'French' },
    { code: 'de-DE', label: 'German' },
    { code: 'ja-JP', label: 'Japanese' },
    { code: 'ko-KR', label: 'Korean' },
    { code: 'zh-CN', label: 'Chinese' },
    { code: 'pt-BR', label: 'Portuguese' },
    { code: 'ar-SA', label: 'Arabic' }
  ];

  const renderDashboard = (ctx) => {
    const {
      Icon,
      JournalCalendar,
      WRITING_PROMPTS,
      getTimeGreeting,
      getMoodObj,
      formatDateShort,
      stripHtml
    } = window.Dearie;
    const {
      user,
      entries,
      writingStreak,
      promptIndex,
      setPromptIndex,
      darkMode,
      randomMemory,
      openNewEntry,
      openEntry,
      toggleFavoriteById,
      navigate
    } = ctx;

    const todayPrompt = WRITING_PROMPTS[promptIndex];
    const recentEntries = entries.slice(0, 3);

    return (
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 pb-6 border-b border-[var(--border)]">
          <div className="space-y-1.5">
            <p className="text-xs uppercase tracking-widest text-[var(--text-muted)]">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
            <h1 className="font-serif text-3xl sm:text-4xl text-[var(--text)]">{getTimeGreeting()}, {user?.name || 'dearie'}. Ready to unwind?</h1>
          </div>
          <button type="button" onClick={() => openNewEntry()} className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[var(--text)] text-[var(--bg)] text-sm font-medium hover:opacity-90 transition shadow-sm shrink-0">
            <Icon name="Feather" size={15} /> Write about today
          </button>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-8">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
                <p className="text-xs uppercase tracking-wider text-[var(--text-muted)]">Total entries</p>
                <p className="font-serif text-3xl text-[var(--text)] mt-1">{entries.length}</p>
              </div>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
                <p className="text-xs uppercase tracking-wider text-[var(--text-muted)]">Writing streak</p>
                <p className="font-serif text-3xl text-[var(--text)] mt-1">{writingStreak} <span className="text-sm font-sans text-[var(--text-muted)]">days</span></p>
              </div>
              <div className="col-span-2 sm:col-span-1 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
                <p className="text-xs uppercase tracking-wider text-[var(--text-muted)]">Favorites</p>
                <p className="font-serif text-3xl text-[var(--text)] mt-1">{entries.filter((e) => e.favorite).length}</p>
              </div>
            </div>
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-alt)] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-[#806E63] dark:text-[#DDBBB7]">
                  <Icon name="Sparkles" size={13} /> Daily writing prompt
                </span>
                <button type="button" onClick={() => setPromptIndex((promptIndex + 1) % WRITING_PROMPTS.length)} className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)] hover:text-[var(--text)] transition">
                  <Icon name="RefreshCw" size={12} /> Another prompt
                </button>
              </div>
              <p className="font-serif text-xl sm:text-2xl text-[var(--text)] leading-snug">{todayPrompt}</p>
              <button type="button" onClick={() => openNewEntry(todayPrompt)} className="text-sm font-medium text-[var(--text)] underline underline-offset-4 hover:opacity-75 transition">Answer this prompt →</button>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl text-[var(--text)]">Recent pages</h2>
                <button type="button" onClick={() => navigate('journal')} className="text-xs text-[var(--text-muted)] hover:text-[var(--text)] transition">View all →</button>
              </div>
              {recentEntries.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[var(--border)] p-10 text-center space-y-3">
                  <p className="font-serif text-lg text-[var(--text)]">Your diary is waiting for its first page.</p>
                  <button type="button" onClick={() => openNewEntry()} className="px-5 py-2 rounded-full bg-[var(--text)] text-[var(--bg)] text-sm">
                    Write your first entry
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentEntries.map((entry) => {
                    const mood = getMoodObj(entry.mood);
                    return (
                      <div key={entry.id} onClick={() => openEntry(entry)} className="cursor-pointer rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 hover:border-[#DDBBB7] transition group">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-xs text-[var(--text-muted)]">{formatDateShort(entry.createdAt)}</span>
                          <div className="flex items-center gap-2">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px]" style={{ backgroundColor: darkMode ? mood.darkColor : mood.color }}>
                              <Icon name={mood.icon} size={11} /> {mood.label}
                            </span>
                            <button type="button" onClick={(e) => toggleFavoriteById(entry.id, e)} className="text-[var(--text-muted)] hover:text-[#DDBBB7]">
                              <Icon name="Star" size={14} fill={entry.favorite ? '#DDBBB7' : 'none'} className={entry.favorite ? 'text-[#DDBBB7]' : ''} />
                            </button>
                          </div>
                        </div>
                        <h3 className="font-serif text-lg text-[var(--text)] group-hover:underline underline-offset-2">{entry.title || 'Untitled page'}</h3>
                        <p className="text-sm text-[var(--text-muted)] line-clamp-2 mt-1">{stripHtml(entry.content) || 'Empty page...'}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
          <div className="lg:col-span-4 space-y-6">
            <JournalCalendar entries={entries} compact onSelectEntry={(entry) => openEntry(entry)} onSelectDate={(date) => openNewEntry('', date)} />
            {randomMemory && (
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3">
                <span className="text-xs uppercase tracking-widest text-[#806E63] dark:text-[#DDBBB7]">A little memory</span>
                <p className="font-serif text-lg text-[var(--text)]">{randomMemory.title || 'Untitled memory'}</p>
                <p className="text-xs text-[var(--text-muted)] line-clamp-3 leading-relaxed">{stripHtml(randomMemory.content)}</p>
                <button type="button" onClick={() => openEntry(randomMemory)} className="text-xs font-medium text-[var(--text)] underline underline-offset-2">Revisit {formatDateShort(randomMemory.createdAt)} →</button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderJournal = (ctx) => {
    const { Icon, JournalCalendar, YearInPixels, MOODS, getMoodObj, formatDateShort, stripHtml } = window.Dearie;
    const {
      entries,
      filteredEntries,
      searchQuery,
      setSearchQuery,
      filterMood,
      setFilterMood,
      sortBy,
      setSortBy,
      filterFavorites,
      setFilterFavorites,
      viewMode,
      setViewMode,
      darkMode,
      openNewEntry,
      openEntry,
      toggleFavoriteById
    } = ctx;

    return (
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl text-[var(--text)]">Your Journal</h1>
            <p className="text-sm text-[var(--text-muted)] mt-1">{entries.length} saved pages</p>
          </div>
          <button type="button" onClick={() => openNewEntry()} className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[var(--text)] text-[var(--bg)] text-sm font-medium hover:opacity-90 transition">
            <Icon name="Plus" size={16} /> New entry
          </button>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 flex flex-col lg:flex-row gap-3 lg:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Icon name="Search" size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search titles, words, moods, or #tags..." className="w-full pl-10 pr-4 py-2 rounded-full border border-[var(--border)] bg-[var(--bg)] text-sm text-[var(--text)] focus:outline-none focus:border-[#DDBBB7]" />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select value={filterMood} onChange={(e) => setFilterMood(e.target.value)} className="px-3 py-2 rounded-full border border-[var(--border)] bg-[var(--bg)] text-xs text-[var(--text)] focus:outline-none">
              <option value="all">All moods</option>
              {MOODS.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
            </select>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="px-3 py-2 rounded-full border border-[var(--border)] bg-[var(--bg)] text-xs text-[var(--text)] focus:outline-none">
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="updated">Recently edited</option>
            </select>
            <button type="button" onClick={() => setFilterFavorites(!filterFavorites)} className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full border text-xs transition ${filterFavorites ? 'border-[#DDBBB7] bg-[#E8CFCA]/40 text-[var(--text)]' : 'border-[var(--border)] text-[var(--text-muted)] hover:bg-[var(--surface-alt)]'}`}>
              <Icon name="Star" size={12} fill={filterFavorites ? '#DDBBB7' : 'none'} /> Favorites
            </button>
            <div className="flex items-center border border-[var(--border)] rounded-full p-0.5 bg-[var(--bg)]">
              <button type="button" onClick={() => setViewMode('grid')} className={`p-1.5 rounded-full transition ${viewMode === 'grid' ? 'bg-[var(--surface-alt)] text-[var(--text)]' : 'text-[var(--text-muted)]'}`} aria-label="Grid view" title="Grid view"><Icon name="Grid" size={14} /></button>
              <button type="button" onClick={() => setViewMode('list')} className={`p-1.5 rounded-full transition ${viewMode === 'list' ? 'bg-[var(--surface-alt)] text-[var(--text)]' : 'text-[var(--text-muted)]'}`} aria-label="List view" title="List view"><Icon name="AlignLeft" size={14} /></button>
              <button type="button" onClick={() => setViewMode('calendar')} className={`p-1.5 rounded-full transition ${viewMode === 'calendar' ? 'bg-[var(--surface-alt)] text-[var(--text)]' : 'text-[var(--text-muted)]'}`} aria-label="Calendar view" title="Calendar view"><Icon name="Calendar" size={14} /></button>
              <button type="button" onClick={() => setViewMode('pixels')} className={`p-1.5 rounded-full transition ${viewMode === 'pixels' ? 'bg-[var(--surface-alt)] text-[var(--text)]' : 'text-[var(--text-muted)]'}`} aria-label="Year in Pixels" title="Year in Pixels"><Icon name="Palette" size={14} /></button>
            </div>
          </div>
        </div>
        {viewMode === 'calendar' ? (
          <JournalCalendar entries={filteredEntries} onSelectEntry={(entry) => openEntry(entry)} onSelectDate={(date) => openNewEntry('', date)} />
        ) : viewMode === 'pixels' ? (
          <YearInPixels entries={filteredEntries} darkMode={darkMode} onSelectEntry={(entry) => openEntry(entry)} onSelectDate={(date) => openNewEntry('', date)} />
        ) : filteredEntries.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[var(--border)] p-14 text-center space-y-3">
            <p className="font-serif text-2xl text-[var(--text)]">No matching pages found.</p>
            <p className="text-sm text-[var(--text-muted)]">Try clearing your filters or write something new today.</p>
          </div>
        ) : (
          <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5' : 'space-y-3'}>
            {filteredEntries.map((entry) => {
              const mood = getMoodObj(entry.mood);
              return (
                <div key={entry.id} onClick={() => openEntry(entry)} className="cursor-pointer rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 hover:border-[#DDBBB7] hover:shadow-sm transition flex flex-col justify-between group">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs text-[var(--text-muted)]">{formatDateShort(entry.createdAt)}</span>
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px]" style={{ backgroundColor: darkMode ? mood.darkColor : mood.color }}>
                          <Icon name={mood.icon} size={11} /> {mood.label}
                        </span>
                        <button type="button" onClick={(e) => toggleFavoriteById(entry.id, e)} className="text-[var(--text-muted)] hover:text-[#DDBBB7]">
                          <Icon name="Star" size={14} fill={entry.favorite ? '#DDBBB7' : 'none'} className={entry.favorite ? 'text-[#DDBBB7]' : ''} />
                        </button>
                      </div>
                    </div>
                    <h3 className="font-serif text-xl text-[var(--text)] mb-2 group-hover:underline underline-offset-2">{entry.title || 'Untitled page'}</h3>
                    <p className="text-sm text-[var(--text-muted)] line-clamp-3 leading-relaxed">{stripHtml(entry.content) || 'Dear diary, ...'}</p>
                  </div>
                  {entry.tags?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-4 pt-3 border-t border-[var(--border)]/60">
                      {entry.tags.slice(0, 3).map((t) => <span key={t} className="text-[11px] text-[var(--text-muted)]">#{t}</span>)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  const renderEditor = (ctx) => {
    const { Icon, MOODS, countWords, getMoodObj, formatDateLong } = window.Dearie;
    const {
      activeEntry,
      activeEntryId,
      editorTitle,
      setEditorTitle,
      editorMood,
      setEditorMood,
      editorTags,
      setEditorTags,
      tagInput,
      setTagInput,
      editorImages,
      setEditorImages,
      editorFavorite,
      setEditorFavorite,
      editorContent,
      setEditorContent,
      saveStatus,
      editorRef,
      darkMode,
      saveCurrentEntry,
      scheduleAutosave,
      handleDeleteEntry,
      handleExecCommand,
      handleEditorPaste,
      handleImageUpload,
      handleAddTag,
      voiceSupported,
      isListening,
      voiceInterim,
      voiceLang,
      voiceError,
      setVoiceError,
      toggleVoiceRecording,
      stopVoiceRecording,
      handleVoiceLangChange,
      navigate
    } = ctx;

    const words = countWords(editorContent);
    const activeMood = getMoodObj(editorMood);
    const hasCurrentLang = VOICE_LANGUAGES.some((l) => l.code === voiceLang);

    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-6">
        <div className="flex items-center justify-between gap-3">
          <button type="button" onClick={() => { stopVoiceRecording(); saveCurrentEntry(); navigate('journal'); }} className="inline-flex items-center gap-1.5 text-sm text-[var(--text-muted)] hover:text-[var(--text)] transition">
            <Icon name="ArrowLeft" size={16} /> Back to journal
          </button>
          <div className="flex items-center gap-2">
            <span className="text-xs text-[var(--text-muted)] flex items-center gap-1.5 mr-2">
              <span className={`w-1.5 h-1.5 rounded-full ${saveStatus === 'Saving...' ? 'bg-[#DDBBB7] animate-pulse' : 'bg-[#CCD4C5]'}`} />
              {saveStatus}
            </span>
            <button type="button" onClick={() => { const nextFav = !editorFavorite; setEditorFavorite(nextFav); saveCurrentEntry({ favorite: nextFav }); }} className="p-2 rounded-full border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-alt)] transition" title="Bookmark entry">
              <Icon name="Star" size={16} fill={editorFavorite ? '#DDBBB7' : 'none'} className={editorFavorite ? 'text-[#DDBBB7]' : 'text-[var(--text-muted)]'} />
            </button>
            <button type="button" onClick={() => handleDeleteEntry(activeEntryId)} className="p-2 rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:text-[#B56E68] hover:border-[#B56E68]/50 transition" title="Delete entry">
              <Icon name="Trash2" size={16} />
            </button>
          </div>
        </div>
        <article className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-12 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[var(--border)]">
            <p className="font-serif italic text-sm text-[var(--text-muted)]">{activeEntry ? formatDateLong(activeEntry.createdAt) : formatDateLong(new Date().toISOString())}</p>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs self-start" style={{ backgroundColor: darkMode ? activeMood.darkColor : activeMood.color }}>
              <Icon name={activeMood.icon} size={12} /> {activeMood.label}
            </span>
          </div>
          <input type="text" value={editorTitle} onChange={(e) => { setEditorTitle(e.target.value); scheduleAutosave({ title: e.target.value }); }} placeholder="Give this day a title..." className="w-full bg-transparent font-serif text-3xl sm:text-4xl text-[var(--text)] placeholder:text-[var(--text-muted)]/45 focus:outline-none" />
          <div className="flex flex-wrap items-center gap-1 py-2 border-y border-[var(--border)]/70">
            {[
              { icon: 'Bold', cmd: 'bold', label: 'Bold' },
              { icon: 'Italic', cmd: 'italic', label: 'Italic' },
              { icon: 'Heading2', cmd: 'formatBlock', val: 'H3', label: 'Heading' },
              { icon: 'List', cmd: 'insertUnorderedList', label: 'Bullets' },
              { icon: 'ListOrdered', cmd: 'insertOrderedList', label: 'Numbers' },
              { icon: 'Quote', cmd: 'formatBlock', val: 'BLOCKQUOTE', label: 'Quote' }
            ].map((tool, i) => (
              <button key={i} type="button" onClick={() => handleExecCommand(tool.cmd, tool.val || null)} className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-alt)] transition" title={tool.label}>
                <Icon name={tool.icon} size={15} />
              </button>
            ))}

            <div className="ml-auto flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleVoiceRecording}
                className={`px-3 py-1.5 rounded-full inline-flex items-center gap-1.5 text-xs transition ${
                  isListening
                    ? 'bg-[#B56E68] text-white shadow-sm'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-alt)]'
                }`}
                title={voiceSupported ? (isListening ? 'Stop voice typing' : 'Speak to write') : 'Voice typing works in Chrome, Safari, or Edge'}
                aria-pressed={isListening}
              >
                <span className="relative inline-flex items-center justify-center">
                  {isListening && (
                    <span className="absolute inline-flex h-full w-full rounded-full bg-white/60 opacity-75 animate-ping" />
                  )}
                  <Icon name={isListening ? 'MicOff' : 'Mic'} size={14} />
                </span>
                <span className="hidden sm:inline">{isListening ? 'Stop' : 'Speak'}</span>
              </button>

              <label className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-alt)] transition cursor-pointer inline-flex items-center gap-1.5 text-xs">
                <Icon name="Image" size={15} />
                <span className="hidden sm:inline">Add photo</span>
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
              </label>
            </div>
          </div>

          {/* Live Voice-to-Text Listening Bar */}
          {isListening && (
            <div className="rounded-2xl border border-[#DDBBB7]/60 bg-[var(--surface-alt)] px-4 py-3 space-y-2 animate-fadeIn">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-medium text-[var(--text)]">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#B56E68] opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#B56E68]" />
                  </span>
                  <span>Listening… speak naturally</span>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={voiceLang}
                    onChange={(e) => handleVoiceLangChange(e.target.value)}
                    aria-label="Speech language"
                    className="px-2.5 py-1 rounded-full border border-[var(--border)] bg-[var(--surface)] text-[11px] text-[var(--text)] focus:outline-none"
                  >
                    {!hasCurrentLang && <option value={voiceLang}>{voiceLang}</option>}
                    {VOICE_LANGUAGES.map((l) => (
                      <option key={l.code} value={l.code}>{l.label}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={stopVoiceRecording}
                    className="px-3 py-1 rounded-full bg-[var(--text)] text-[var(--bg)] text-[11px] font-medium hover:opacity-90 transition"
                  >
                    Done
                  </button>
                </div>
              </div>
              {voiceInterim && (
                <p className="text-xs italic text-[var(--text-muted)] leading-relaxed">
                  “{voiceInterim}…”
                </p>
              )}
            </div>
          )}

          {/* Friendly Microphone / Permission Notice */}
          {voiceError && (
            <div className="rounded-2xl border border-[#DDBBB7]/50 bg-[#E8CFCA]/20 dark:bg-[#6E4C47]/20 px-4 py-3 flex items-start justify-between gap-3 text-xs text-[var(--text)] animate-fadeIn">
              <div className="flex items-start gap-2">
                <Icon name="MicOff" size={14} className="text-[#9E5B55] dark:text-[#DDBBB7] mt-0.5" />
                <p className="leading-relaxed text-[var(--text-muted)]">{voiceError}</p>
              </div>
              <button
                type="button"
                onClick={() => setVoiceError('')}
                className="text-[var(--text-muted)] hover:text-[var(--text)] p-0.5"
                aria-label="Dismiss notice"
              >
                <Icon name="X" size={13} />
              </button>
            </div>
          )}

          {editorImages.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {editorImages.map((img) => (
                <div key={img.id} className="relative rounded-2xl overflow-hidden border border-[var(--border)] group">
                  <img src={img.src} alt={img.name} className="w-full h-48 object-cover" />
                  <button type="button" onClick={() => { const next = editorImages.filter((i) => i.id !== img.id); setEditorImages(next); saveCurrentEntry({ images: next }); }} className="absolute top-2 right-2 p-1.5 rounded-full bg-black/50 text-white opacity-0 group-hover:opacity-100 transition" aria-label="Remove image">
                    <Icon name="X" size={13} />
                  </button>
                </div>
              ))}
            </div>
          )}
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            onInput={(e) => { const html = e.currentTarget.innerHTML; setEditorContent(html); scheduleAutosave({ content: html }); }}
            onPaste={handleEditorPaste}
            data-placeholder={"Dear diary,\nTell me about your day — or tap Speak to talk it out..."}
            className="dearie-editor min-h-[320px] text-base leading-[1.85] text-[var(--text)] focus:outline-none"
          />
          <div className="pt-6 border-t border-[var(--border)] space-y-3">
            <p className="text-xs uppercase tracking-widest text-[var(--text-muted)]">How are you feeling?</p>
            <div className="flex flex-wrap gap-2">
              {MOODS.map((m) => (
                <button key={m.id} type="button" onClick={() => { setEditorMood(m.id); saveCurrentEntry({ mood: m.id }); }} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs border transition ${editorMood === m.id ? 'border-[#806E63] dark:border-[#DDBBB7] font-medium' : 'border-[var(--border)] opacity-75 hover:opacity-100'}`} style={{ backgroundColor: editorMood === m.id ? (darkMode ? m.darkColor : m.color) : 'transparent' }}>
                  <Icon name={m.icon} size={12} /> {m.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {editorTags.map((t) => (
              <span key={t} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-[var(--surface-alt)] text-[var(--text)]">
                #{t}
                <button type="button" onClick={() => { const next = editorTags.filter((x) => x !== t); setEditorTags(next); saveCurrentEntry({ tags: next }); }} className="hover:opacity-60">
                  <Icon name="X" size={11} />
                </button>
              </span>
            ))}
            <input type="text" value={tagInput} onChange={(e) => setTagInput(e.target.value)} onKeyDown={handleAddTag} placeholder="Add a tag and press Enter..." className="bg-transparent text-xs text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none py-1" />
          </div>
          <div className="pt-4 border-t border-[var(--border)]/60 flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>{words} {words === 1 ? 'word' : 'words'}</span>
            <span>Last saved {activeEntry ? new Date(activeEntry.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'just now'}</span>
          </div>
        </article>
      </div>
    );
  };

  const renderSettings = (ctx) => {
    const { Icon, MOODS } = window.Dearie;
    const {
      user,
      handleNameChange,
      settingsUsername,
      setSettingsUsername,
      settingsUsernameMsg,
      setSettingsUsernameMsg,
      settingsUsernameStatus,
      handleChangeUsername,
      darkMode,
      toggleTheme,
      moodCounts,
      handleExportJSON,
      handleExportPDF,
      handleDeleteAccount,
      handleLogout,
      setViewMode,
      navigate
    } = ctx;

    return (
      <div className="max-w-2xl mx-auto px-5 sm:px-8 py-12 space-y-8">
        <h1 className="font-serif text-3xl sm:text-4xl text-[var(--text)]">Account &amp; Preferences</h1>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-4">
          <h2 className="font-serif text-xl text-[var(--text)]">Your profile</h2>
          <div className="space-y-3">
            <div>
              <label className="block text-xs uppercase tracking-wider text-[var(--text-muted)] mb-1">Name</label>
              <input type="text" value={user?.name || ''} onChange={(e) => handleNameChange(e.target.value)} className="w-full px-4 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm text-[var(--text)]" />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-[var(--text-muted)] mb-1">Username</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={settingsUsername}
                  onChange={(e) => {
                    setSettingsUsername(e.target.value);
                    if (settingsUsernameMsg) setSettingsUsernameMsg('');
                  }}
                  placeholder="your_username"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck="false"
                  className="flex-1 px-4 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm text-[var(--text)] focus:outline-none focus:border-[#DDBBB7]"
                />
                <button
                  type="button"
                  onClick={handleChangeUsername}
                  className="px-4 py-2 rounded-xl bg-[var(--text)] text-[var(--bg)] text-xs font-medium hover:opacity-90 transition shrink-0"
                >
                  Save
                </button>
              </div>
              {settingsUsernameMsg ? (
                <p className="text-[11px] text-[#9E5B55] dark:text-[#DDBBB7] mt-1.5">{settingsUsernameMsg}</p>
              ) : (
                settingsUsernameStatus && settingsUsernameStatus.status !== 'current' && (
                  <p className="text-[11px] mt-1.5 flex items-center gap-1.5">
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        settingsUsernameStatus.status === 'available'
                          ? 'bg-[#6F8F64]'
                          : 'bg-[#B56E68]'
                      }`}
                    />
                    <span
                      className={
                        settingsUsernameStatus.status === 'available'
                          ? 'text-[#6F8F64] dark:text-[#CCD4C5]'
                          : 'text-[#B56E68] dark:text-[#DDBBB7]'
                      }
                    >
                      {settingsUsernameStatus.text}
                    </span>
                  </p>
                )
              )}
            </div>
          </div>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 flex items-center justify-between">
          <div>
            <h2 className="font-serif text-xl text-[var(--text)]">Appearance</h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">{darkMode ? 'Cozy nighttime journal mode' : 'Warm ivory daylight mode'}</p>
          </div>
          <button type="button" onClick={toggleTheme} className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[var(--border)] bg-[var(--bg)] text-sm text-[var(--text)] hover:bg-[var(--surface-alt)] transition">
            <Icon name={darkMode ? 'Sun' : 'Moon'} size={15} /> {darkMode ? 'Light mode' : 'Dark mode'}
          </button>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-serif text-xl text-[var(--text)]">Your mood history</h2>
            <button
              type="button"
              onClick={() => {
                setViewMode('pixels');
                navigate('journal');
              }}
              className="text-xs font-medium text-[#806E63] dark:text-[#DDBBB7] hover:underline underline-offset-4"
            >
              Year in Pixels →
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {MOODS.filter((m) => moodCounts[m.id]).map((m) => (
              <div key={m.id} className="px-3.5 py-1.5 rounded-full text-xs flex items-center gap-1.5" style={{ backgroundColor: darkMode ? m.darkColor : m.color }}>
                <Icon name={m.icon} size={12} /><span>{m.label}</span><span className="font-semibold ml-1">{moodCounts[m.id]}</span>
              </div>
            ))}
            {Object.keys(moodCounts).length === 0 && (
              <p className="text-xs text-[var(--text-muted)]">Start writing to see your mood patterns.</p>
            )}
          </div>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-4">
          <h2 className="font-serif text-xl text-[var(--text)]">Export &amp; Backup</h2>
          <p className="text-xs text-[var(--text-muted)]">Keep a personal backup of all your diary entries anytime.</p>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={handleExportJSON} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-[var(--border)] text-sm text-[var(--text)] hover:bg-[var(--surface-alt)] transition">
              <Icon name="FileJson" size={15} /> Download JSON
            </button>
            <button type="button" onClick={handleExportPDF} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-[var(--border)] text-sm text-[var(--text)] hover:bg-[var(--surface-alt)] transition">
              <Icon name="Printer" size={15} /> Print / Save PDF
            </button>
          </div>
        </div>
        <div className="pt-2 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={handleDeleteAccount}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#B56E68]/40 text-sm text-[#B56E68] hover:bg-[#B56E68]/10 transition"
          >
            <Icon name="Trash2" size={15} /> Delete account
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[var(--border)] text-sm text-[var(--text)] hover:bg-[var(--surface-alt)] transition"
          >
            <Icon name="LogOut" size={15} /> Log out
          </button>
        </div>
      </div>
    );
  };

  Object.assign(window.Dearie, {
    renderDashboard,
    renderJournal,
    renderEditor,
    renderSettings
  });
})();


Step 4 — Update js/pages/StaticPages.jsx

GitHub file to edit: js/pages/StaticPages.jsx
(Adds v1.6 — Year in Pixels to the Changelog, updates Features & User Manual, and includes your updated aaghmr GitHub links.)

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
                Explore your month on an interactive calendar or zoom out to Year in Pixels—a colorful mood mosaic of every day you wrote.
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
            { icon: 'Palette', title: 'Year in Pixels', desc: 'A sleek 12-month mood mosaic turning every day you write into a colorful visual tapestry.' },
            { icon: 'Lock', title: 'Encrypted Cloud Sync', desc: 'Access your diary on both phone and computer—encrypted with AES-256-GCM before it ever leaves your device.' },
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
          'Pick one of 9 moods at the bottom of the editor (Happy, Peaceful, Grateful, Loved, Excited, Tired, Sad, Anxious, or Neutral).',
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
          'In Year in Pixels, every day of the year appears as a soft mood-colored square — click any colored pixel to open that day\'s entry, or tap a mood in the legend to highlight matching days.'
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
        version: 'v1.6',
        badge: 'Latest',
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
