(() => {
  window.Dearie = window.Dearie || {};

  const getPasswordStrength = (pw = '') => {
    if (!pw) return null;
    if (pw.length < 8) {
      return { level: 1, label: 'At least 8 characters required', color: '#B56E68', pct: 24 };
    }
    let score = 1;
    if (pw.length >= 10) score += 1;
    if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
    if (/[0-9]/.test(pw) || /[^A-Za-z0-9]/.test(pw)) score += 1;

    if (score <= 2) {
      return { level: 2, label: 'Fair password', color: '#FFE382', pct: 55 };
    }
    if (score === 3) {
      return { level: 3, label: 'Good password', color: '#A7F3D0', pct: 80 };
    }
    return { level: 4, label: 'Strong password', color: '#6EE7B7', pct: 100 };
  };

  const renderUnlock = (ctx) => {
    const { Icon } = window.Dearie;
    const {
      user,
      unlockPassword,
      setUnlockPassword,
      showUnlockPassword,
      setShowUnlockPassword,
      unlockError,
      setUnlockError,
      handleUnlockSubmit,
      handleLogout
    } = ctx;

    return (
      <div className="max-w-md mx-auto px-5 py-16 sm:py-24">
        <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-full bg-[var(--surface-alt)] border border-[var(--border)] flex items-center justify-center mx-auto text-[#806E63] dark:text-[#DDBBB7] mb-3">
              <Icon name="Lock" size={20} />
            </div>
            <h1 className="font-serif text-2xl text-[var(--text)]">Unlock your diary</h1>
            <p className="text-sm text-[var(--text-muted)]">
              Welcome back, <span className="text-[var(--text)] font-medium">{user?.name || user?.username}</span>. Enter your password to decrypt your journal.
            </p>
          </div>
          <form onSubmit={handleUnlockSubmit} className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-[var(--text-muted)] mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showUnlockPassword ? 'text' : 'password'}
                  required
                  autoFocus
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck="false"
                  value={unlockPassword}
                  onChange={(e) => {
                    setUnlockPassword(e.target.value);
                    if (unlockError) setUnlockError('');
                  }}
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm text-[var(--text)] focus:outline-none focus:border-[#DDBBB7] pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowUnlockPassword(!showUnlockPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
                  aria-label="Toggle password visibility"
                >
                  <Icon name={showUnlockPassword ? 'EyeOff' : 'Eye'} size={15} />
                </button>
              </div>
            </div>
            {unlockError && (
              <p className="text-xs text-[#9E5B55] dark:text-[#DDBBB7] bg-[#E8CFCA]/30 px-3 py-2 rounded-lg">{unlockError}</p>
            )}
            <button type="submit" className="w-full py-3 rounded-full bg-[var(--text)] text-[var(--bg)] text-sm font-medium hover:opacity-90 transition">
              Unlock diary
            </button>
          </form>
          <div className="text-center text-xs text-[var(--text-muted)] pt-1">
            Not @{user?.username || user?.email}?{' '}
            <button type="button" onClick={handleLogout} className="text-[var(--text)] font-medium underline underline-offset-2">
              Log out
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderAuth = (ctx) => {
    const { Icon, DearieLogo } = window.Dearie;
    const {
      authMode,
      setAuthMode,
      authName,
      setAuthName,
      authUsername,
      setAuthUsername,
      authUsernameStatus,
      authPassword,
      setAuthPassword,
      showPassword,
      setShowPassword,
      authMessage,
      setAuthMessage,
      handleAuthSubmit
    } = ctx;

    const strength = authMode === 'signup' ? getPasswordStrength(authPassword) : null;

    return (
      <div className="max-w-md mx-auto px-5 py-16 sm:py-24">
        <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <div className="flex justify-center mb-3"><DearieLogo size="lg" /></div>
            <h1 className="font-serif text-2xl text-[var(--text)]">
              {authMode === 'signup' ? 'Begin your diary' : authMode === 'forgot' ? 'Reset password' : 'Welcome back, dearie'}
            </h1>
            <p className="text-sm text-[var(--text-muted)]">
              {authMode === 'signup' ? 'Choose a unique username for your private diary.' : authMode === 'forgot' ? 'Need help getting back into your diary?' : 'Sign in with your username to open your journal.'}
            </p>
          </div>
          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {authMode === 'signup' && (
              <div>
                <label className="block text-xs uppercase tracking-wider text-[var(--text-muted)] mb-1.5">Your name</label>
                <input
                  type="text"
                  maxLength={60}
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  placeholder="Clara"
                  className="w-full px-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm text-[var(--text)] focus:outline-none focus:border-[#DDBBB7]"
                />
              </div>
            )}
            <div>
              <label className="block text-xs uppercase tracking-wider text-[var(--text-muted)] mb-1.5">Username</label>
              <input
                type="text"
                required
                minLength={authMode === 'signup' ? 2 : undefined}
                maxLength={32}
                value={authUsername}
                onChange={(e) => setAuthUsername(e.target.value)}
                placeholder="your_username"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck="false"
                className="w-full px-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm text-[var(--text)] focus:outline-none focus:border-[#DDBBB7]"
              />
              {authMode === 'signup' && authUsernameStatus && (
                <p className="text-[11px] mt-1.5 flex items-center gap-1.5">
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      authUsernameStatus.status === 'available'
                        ? 'bg-[#6F8F64]'
                        : 'bg-[#B56E68]'
                    }`}
                  />
                  <span
                    className={
                      authUsernameStatus.status === 'available'
                        ? 'text-[#6F8F64] dark:text-[#CCD4C5]'
                        : 'text-[#B56E68] dark:text-[#DDBBB7]'
                    }
                  >
                    {authUsernameStatus.text}
                  </span>
                </p>
              )}
            </div>
            {authMode !== 'forgot' && (
              <div>
                <label className="block text-xs uppercase tracking-wider text-[var(--text-muted)] mb-1.5">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={authMode === 'signup' ? 8 : undefined}
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck="false"
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder={authMode === 'signup' ? 'At least 8 characters' : '••••••••'}
                    className="w-full px-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm text-[var(--text)] focus:outline-none focus:border-[#DDBBB7] pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
                    aria-label="Toggle password visibility"
                  >
                    <Icon name={showPassword ? 'EyeOff' : 'Eye'} size={15} />
                  </button>
                </div>
                {authMode === 'signup' && strength && (
                  <div className="mt-2 space-y-1">
                    <div className="h-1.5 w-full rounded-full bg-[var(--surface-alt)] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${strength.pct}%`, backgroundColor: strength.color }}
                      />
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)]">{strength.label}</p>
                  </div>
                )}
              </div>
            )}
            {authMode === 'signup' && (
              <div className="rounded-xl border border-[#DDBBB7]/50 bg-[#E8CFCA]/20 dark:bg-[#6E4C47]/20 px-4 py-3 text-xs text-[var(--text)] leading-relaxed space-y-1">
                <p className="font-medium flex items-center gap-1.5">
                  <Icon name="Lock" size={13} className="text-[#806E63] dark:text-[#DDBBB7]" />
                  <span>Important: Save your password</span>
                </p>
                <p className="text-[var(--text-muted)]">
                  Your journal is <strong>end-to-end encrypted</strong> with your password. If you forget it, your journal is locked forever — not even the developers can recover it.
                </p>
              </div>
            )}
            {authMessage && <p className="text-xs text-[#9E5B55] dark:text-[#DDBBB7] bg-[#E8CFCA]/30 px-3 py-2 rounded-lg">{authMessage}</p>}
            <button type="submit" className="w-full py-3 rounded-full bg-[var(--text)] text-[var(--bg)] text-sm font-medium hover:opacity-90 transition">
              {authMode === 'signup' ? 'Create my journal' : authMode === 'forgot' ? 'Got it' : 'Log in'}
            </button>
          </form>
          <div className="text-center text-xs text-[var(--text-muted)] space-y-2 pt-2">
            {authMode === 'login' && (
              <>
                <button type="button" onClick={() => setAuthMode('forgot')} className="hover:text-[var(--text)] underline underline-offset-2">Forgot password?</button>
                <p>New to dearie? <button type="button" onClick={() => { setAuthMode('signup'); setAuthMessage(''); }} className="text-[var(--text)] font-medium underline underline-offset-2">Start writing</button></p>
              </>
            )}
            {authMode === 'signup' && <p>Already have a diary? <button type="button" onClick={() => { setAuthMode('login'); setAuthMessage(''); }} className="text-[var(--text)] font-medium underline underline-offset-2">Log in</button></p>}
            {authMode === 'forgot' && <button type="button" onClick={() => { setAuthMode('login'); setAuthMessage(''); }} className="text-[var(--text)] font-medium underline underline-offset-2">Back to log in</button>}
          </div>
        </div>
      </div>
    );
  };

  Object.assign(window.Dearie, { renderUnlock, renderAuth });
})();
