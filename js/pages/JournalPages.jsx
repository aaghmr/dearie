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
      getMoodPillStyle,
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
                            <span
                              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium"
                              style={getMoodPillStyle(mood, darkMode)}
                            >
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
    const {
      Icon,
      JournalCalendar,
      YearInPixels,
      JournalRegister,
      MOODS,
      getMoodPillStyle,
      getMoodObj,
      formatDateShort,
      stripHtml
    } = window.Dearie;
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
      journalTab,
      setJournalTab,
      registerData,
      persistRegister,
      syncState,
      saveStatus,
      retryCloudSync,
      showToast,
      darkMode,
      openNewEntry,
      openEntry,
      toggleFavoriteById
    } = ctx;

    const isRegister = journalTab === 'register';
    const registerCount = Array.isArray(registerData?.items) ? registerData.items.length : 0;

    return (
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-3">
            <div>
              <h1 className="font-serif text-3xl sm:text-4xl text-[var(--text)]">Your Journal</h1>
              <p className="text-sm text-[var(--text-muted)] mt-1">
                {isRegister
                  ? `${registerCount} ${registerCount === 1 ? 'entry' : 'entries'} in your register`
                  : `${entries.length} saved pages`}
              </p>
            </div>

            {/* Clean Pages | Register Switcher inside Journal */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center p-1 rounded-full border border-[var(--border)] bg-[var(--surface)] text-xs">
                <button
                  type="button"
                  onClick={() => setJournalTab('pages')}
                  className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full transition ${
                    !isRegister
                      ? 'bg-[var(--text)] text-[var(--bg)] font-medium'
                      : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                  }`}
                >
                  <Icon name="BookOpen" size={13} />
                  <span>Pages</span>
                </button>
                <button
                  type="button"
                  onClick={() => setJournalTab('register')}
                  className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full transition ${
                    isRegister
                      ? 'bg-[var(--text)] text-[var(--bg)] font-medium'
                      : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                  }`}
                >
                  <Icon name="Wallet" size={13} />
                  <span>Register</span>
                </button>
              </div>

              {(syncState === 'error' || syncState === 'offline') && (
                <button
                  type="button"
                  onClick={() => retryCloudSync(false)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs transition ${
                    syncState === 'error'
                      ? 'border-[#B56E68]/60 bg-[#B56E68]/10 text-[#B56E68] dark:text-[#FFAFA3]'
                      : 'border-[#FFC48C]/60 bg-[#FFC48C]/10 text-[var(--text-muted)]'
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${syncState === 'error' ? 'bg-[#B56E68]' : 'bg-[#FFC48C]'}`} />
                  <span>{saveStatus}</span>
                </button>
              )}
            </div>
          </div>

          {!isRegister && (
            <button type="button" onClick={() => openNewEntry()} className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[var(--text)] text-[var(--bg)] text-sm font-medium hover:opacity-90 transition self-start sm:self-auto">
              <Icon name="Plus" size={16} /> New entry
            </button>
          )}
        </div>

        {isRegister && JournalRegister ? (
          <JournalRegister
            registerData={registerData}
            onUpdateRegister={persistRegister}
            darkMode={darkMode}
            showToast={showToast}
            onReflectMonth={(promptTitle) => openNewEntry(promptTitle)}
          />
        ) : (
          <>
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 flex flex-col lg:flex-row gap-3 lg:items-center justify-between">
              <div className="relative flex-1 max-w-md">
                <Icon name="Search" size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search titles, words, moods, or #tags..." className="w-full pl-10 pr-4 py-2 rounded-full border border-[var(--border)] bg-[var(--bg)] text-sm text-[var(--text)] focus:outline-none focus:border-[#DDBBB7]" />
              </div>
              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
                <select value={filterMood} onChange={(e) => setFilterMood(e.target.value)} className="w-full sm:w-auto px-3 py-2 rounded-full border border-[var(--border)] bg-[var(--bg)] text-xs text-[var(--text)] focus:outline-none">
                  <option value="all">All moods</option>
                  {MOODS.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
                </select>
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="w-full sm:w-auto px-3 py-2 rounded-full border border-[var(--border)] bg-[var(--bg)] text-xs text-[var(--text)] focus:outline-none">
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                  <option value="updated">Recently edited</option>
                </select>
                <button type="button" onClick={() => setFilterFavorites(!filterFavorites)} className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full border text-xs transition ${filterFavorites ? 'border-[#DDBBB7] bg-[#E8CFCA]/40 text-[var(--text)]' : 'border-[var(--border)] text-[var(--text-muted)] hover:bg-[var(--surface-alt)]'}`}>
                  <Icon name="Star" size={12} fill={filterFavorites ? '#DDBBB7' : 'none'} /> Favorites
                </button>
                <div className="flex items-center justify-self-end sm:justify-self-auto border border-[var(--border)] rounded-full p-0.5 bg-[var(--bg)]">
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
                            <span
                              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium"
                              style={getMoodPillStyle(mood, darkMode)}
                            >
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
          </>
        )}
      </div>
    );
  };

  const renderEditor = (ctx) => {
    const { Icon, MOODS, getMoodPillStyle, countWords, getMoodObj, formatDateLong } = window.Dearie;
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
      syncState,
      retryCloudSync,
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
      isVoiceStarting,
      voiceInterim,
      voiceLang,
      voiceError,
      setVoiceError,
      canUndoVoice,
      toggleVoiceRecording,
      stopVoiceRecording,
      handleVoiceLangChange,
      undoLastVoicePhrase,
      navigate
    } = ctx;

    const words = countWords(editorContent);
    const activeMood = getMoodObj(editorMood);
    const hasCurrentLang = VOICE_LANGUAGES.some((l) => l.code === voiceLang);
    const voiceActive = isListening || isVoiceStarting;

    const statusDotClass =
      syncState === 'saving'
        ? 'bg-[#DDBBB7] animate-pulse'
        : syncState === 'error'
          ? 'bg-[#B56E68]'
          : syncState === 'offline'
            ? 'bg-[#FFC48C]'
            : 'bg-[#A7F3D0]';

    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-6">
        <div className="flex items-center justify-between gap-3">
          <button type="button" onClick={() => { stopVoiceRecording(true); saveCurrentEntry(); navigate('journal'); }} className="inline-flex items-center gap-1.5 text-sm text-[var(--text-muted)] hover:text-[var(--text)] transition">
            <Icon name="ArrowLeft" size={16} /> Back to journal
          </button>
          <div className="flex items-center gap-2">
            {syncState === 'error' || syncState === 'offline' ? (
              <button
                type="button"
                onClick={() => retryCloudSync(false)}
                className={`text-xs flex items-center gap-1.5 mr-2 px-2.5 py-1 rounded-full border transition ${
                  syncState === 'error'
                    ? 'border-[#B56E68]/50 text-[#B56E68] dark:text-[#FFAFA3] hover:bg-[#B56E68]/10'
                    : 'border-[#FFC48C]/50 text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
                title="Tap to retry cloud sync"
              >
                <span className={`w-1.5 h-1.5 rounded-full ${statusDotClass}`} />
                <span>{saveStatus}</span>
              </button>
            ) : (
              <span className="text-xs text-[var(--text-muted)] flex items-center gap-1.5 mr-2">
                <span className={`w-1.5 h-1.5 rounded-full ${statusDotClass}`} />
                {saveStatus}
              </span>
            )}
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
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium self-start"
              style={getMoodPillStyle(activeMood, darkMode)}
            >
              <Icon name={activeMood.icon} size={12} /> {activeMood.label}
            </span>
          </div>
          <input type="text" value={editorTitle} onChange={(e) => { setEditorTitle(e.target.value); scheduleAutosave({ title: e.target.value }); }} placeholder="Give this day a title..." className="w-full bg-transparent font-serif text-3xl sm:text-4xl text-[var(--text)] placeholder:text-[var(--text-muted)]/45 focus:outline-none" />
          <div className="flex flex-nowrap sm:flex-wrap items-center gap-1 py-2 border-y border-[var(--border)]/70 overflow-x-auto no-scrollbar">
            {[
              { icon: 'Bold', cmd: 'bold', label: 'Bold' },
              { icon: 'Italic', cmd: 'italic', label: 'Italic' },
              { icon: 'Heading2', cmd: 'formatBlock', val: 'H3', label: 'Heading' },
              { icon: 'List', cmd: 'insertUnorderedList', label: 'Bullets' },
              { icon: 'ListOrdered', cmd: 'insertOrderedList', label: 'Numbers' },
              { icon: 'Quote', cmd: 'formatBlock', val: 'BLOCKQUOTE', label: 'Quote' }
            ].map((tool, i) => (
              <button
                key={i}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => handleExecCommand(tool.cmd, tool.val || null)}
                className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-alt)] transition shrink-0"
                title={tool.label}
              >
                <Icon name={tool.icon} size={15} />
              </button>
            ))}

            <div className="ml-auto flex items-center gap-1.5 shrink-0 pl-2 sm:pl-0">
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={toggleVoiceRecording}
                className={`px-3 py-1.5 rounded-full inline-flex items-center gap-1.5 text-xs font-medium transition ${
                  voiceActive
                    ? 'bg-[#E25A6B] text-white shadow-sm'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-alt)]'
                }`}
                style={voiceActive ? { boxShadow: '0 0 16px rgba(255, 107, 122, 0.45)' } : undefined}
                title={voiceSupported ? (voiceActive ? 'Stop voice typing' : 'Speak to write') : 'Voice typing works in Chrome, Safari, or Edge'}
                aria-pressed={voiceActive}
              >
                <span className="relative inline-flex items-center justify-center">
                  {voiceActive && (
                    <span className="absolute inline-flex h-full w-full rounded-full bg-white/60 opacity-75 animate-ping" />
                  )}
                  <Icon name={voiceActive ? 'MicOff' : 'Mic'} size={14} />
                </span>
                <span className="hidden sm:inline">
                  {isVoiceStarting ? 'Starting…' : isListening ? 'Stop' : 'Speak'}
                </span>
              </button>

              <label className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-alt)] transition cursor-pointer inline-flex items-center gap-1.5 text-xs">
                <Icon name="Image" size={15} />
                <span className="hidden sm:inline">Add photo</span>
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
              </label>
            </div>
          </div>

          {voiceActive && (
            <div className="rounded-2xl border border-[#FFB8C9]/55 bg-[var(--surface-alt)] px-4 py-3.5 space-y-2.5 animate-fadeIn">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 text-xs font-medium text-[var(--text)]">
                  <div className="flex items-center gap-[3px] h-4" aria-hidden="true">
                    {[0, 0.16, 0.32, 0.12].map((delay, idx) => (
                      <span
                        key={idx}
                        className={`voice-wave-bar ${voiceInterim ? 'is-speaking' : ''}`}
                        style={{ animationDelay: `${delay}s` }}
                      />
                    ))}
                  </div>
                  <span>
                    {isVoiceStarting
                      ? 'Opening microphone…'
                      : voiceInterim
                        ? 'Transcribing live…'
                        : 'Listening… speak naturally'}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {canUndoVoice && (
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={undoLastVoicePhrase}
                      className="px-2.5 py-1 rounded-full border border-[var(--border)] bg-[var(--surface)] text-[11px] text-[var(--text-muted)] hover:text-[var(--text)] transition"
                      title="Undo last spoken phrase"
                    >
                      Undo last
                    </button>
                  )}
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
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => stopVoiceRecording(true)}
                    className="px-3 py-1 rounded-full bg-[var(--text)] text-[var(--bg)] text-[11px] font-medium hover:opacity-90 transition"
                  >
                    Done
                  </button>
                </div>
              </div>

              {voiceInterim ? (
                <p className="text-sm font-serif italic text-[var(--text)] leading-relaxed bg-[var(--surface)]/70 rounded-xl px-3 py-2 border border-[var(--border)]/60">
                  “{voiceInterim}…”
                </p>
              ) : (
                <p className="text-[11px] text-[var(--text-muted)]">
                  Tip: Say <span className="text-[var(--text)]">“period”</span>, <span className="text-[var(--text)]">“comma”</span>, <span className="text-[var(--text)]">“question mark”</span>, or <span className="text-[var(--text)]">“new paragraph”</span> as you speak.
                </p>
              )}
            </div>
          )}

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
                  <button
                    type="button"
                    onClick={() => { const next = editorImages.filter((i) => i.id !== img.id); setEditorImages(next); saveCurrentEntry({ images: next }); }}
                    className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 text-white opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition"
                    aria-label="Remove image"
                  >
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
              {MOODS.map((m) => {
                const isSelected = editorMood === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => { setEditorMood(m.id); saveCurrentEntry({ mood: m.id }); }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs border transition ${
                      isSelected
                        ? 'font-medium'
                        : 'border-[var(--border)] text-[var(--text)] opacity-80 hover:opacity-100'
                    }`}
                    style={isSelected ? getMoodPillStyle(m, darkMode) : undefined}
                  >
                    {!isSelected && (
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: m.color, boxShadow: `0 0 6px ${m.glow}` }}
                      />
                    )}
                    <Icon name={m.icon} size={12} /> {m.label}
                  </button>
                );
              })}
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
    const { Icon, MOODS, getMoodPillStyle } = window.Dearie;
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
      handleImportJSON,
      handleExportPDF,
      handleDeleteAccount,
      handleLogout,
      setViewMode,
      setJournalTab,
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
                setJournalTab('pages');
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
              <div
                key={m.id}
                className="px-3.5 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5"
                style={getMoodPillStyle(m, darkMode)}
              >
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
          <p className="text-xs text-[var(--text-muted)]">Download a backup of your diary and register, or safely merge a previous JSON backup without overwriting existing pages.</p>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={handleExportJSON} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-[var(--border)] text-sm text-[var(--text)] hover:bg-[var(--surface-alt)] transition">
              <Icon name="FileJson" size={15} /> Download JSON
            </button>
            <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-[var(--border)] text-sm text-[var(--text)] hover:bg-[var(--surface-alt)] transition cursor-pointer">
              <Icon name="Upload" size={15} />
              <span>Import JSON</span>
              <input type="file" accept=".json,application/json" onChange={handleImportJSON} className="hidden" />
            </label>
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
