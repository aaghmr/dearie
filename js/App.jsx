(() => {
  const { useState, useEffect, useRef, useMemo, useCallback } = React;

  const DEFAULT_REGISTER = {
    currency: 'Rs.',
    monthlyBudget: 0,
    items: []
  };

  const normalizeRegister = (raw) => ({
    currency: typeof raw?.currency === 'string' && raw.currency ? raw.currency : 'Rs.',
    monthlyBudget: Number(raw?.monthlyBudget) > 0 ? Number(raw.monthlyBudget) : 0,
    items: Array.isArray(raw?.items) ? raw.items : []
  });

  const normalizeDeletedMap = (raw) => {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
    const out = {};
    Object.entries(raw).forEach(([k, v]) => {
      if (typeof k === 'string' && typeof v === 'string') out[k] = v;
    });
    return out;
  };

  // Backwards-compatible vault unpacker (supports legacy entry arrays & v2 vault objects)
  const unpackVault = (decrypted, fallbackEntries) => {
    if (Array.isArray(decrypted)) {
      return {
        entries: decrypted,
        register: DEFAULT_REGISTER,
        deletedEntryIds: {},
        deletedRegisterIds: {},
        vaultUpdatedAt: null
      };
    }
    if (decrypted && typeof decrypted === 'object' && Array.isArray(decrypted.entries)) {
      return {
        entries: decrypted.entries,
        register: normalizeRegister(decrypted.register),
        deletedEntryIds: normalizeDeletedMap(decrypted.deletedEntryIds),
        deletedRegisterIds: normalizeDeletedMap(decrypted.deletedRegisterIds),
        vaultUpdatedAt: typeof decrypted.vaultUpdatedAt === 'string' ? decrypted.vaultUpdatedAt : null
      };
    }
    return {
      entries: fallbackEntries,
      register: DEFAULT_REGISTER,
      deletedEntryIds: {},
      deletedRegisterIds: {},
      vaultUpdatedAt: null
    };
  };

  const toMs = (iso) => {
    const t = iso ? Date.parse(iso) : 0;
    return Number.isFinite(t) ? t : 0;
  };

  // Merge two vaults safely by item ID, keeping newest edits and honoring deletions
  const mergeVaults = (localVault, cloudVault) => {
    const mergedDeletedEntries = { ...cloudVault.deletedEntryIds };
    Object.entries(localVault.deletedEntryIds || {}).forEach(([id, ts]) => {
      if (!mergedDeletedEntries[id] || toMs(ts) > toMs(mergedDeletedEntries[id])) {
        mergedDeletedEntries[id] = ts;
      }
    });

    const mergedDeletedRegister = { ...cloudVault.deletedRegisterIds };
    Object.entries(localVault.deletedRegisterIds || {}).forEach(([id, ts]) => {
      if (!mergedDeletedRegister[id] || toMs(ts) > toMs(mergedDeletedRegister[id])) {
        mergedDeletedRegister[id] = ts;
      }
    });

    // 1. Merge journal entries
    const entryMap = new Map();
    const addEntry = (e) => {
      if (!e || !e.id) return;
      const existing = entryMap.get(e.id);
      if (!existing) {
        entryMap.set(e.id, e);
        return;
      }
      const existingTime = toMs(existing.updatedAt || existing.createdAt);
      const nextTime = toMs(e.updatedAt || e.createdAt);
      if (nextTime > existingTime) {
        entryMap.set(e.id, e);
      }
    };
    (cloudVault.entries || []).forEach(addEntry);
    (localVault.entries || []).forEach(addEntry);

    const mergedEntries = Array.from(entryMap.values())
      .filter((e) => {
        const delTs = mergedDeletedEntries[e.id];
        if (!delTs) return true;
        return toMs(e.updatedAt || e.createdAt) > toMs(delTs);
      })
      .sort((a, b) => toMs(b.createdAt) - toMs(a.createdAt));

    // 2. Merge register items
    const regMap = new Map();
    const addRegItem = (item) => {
      if (!item || !item.id) return;
      const existing = regMap.get(item.id);
      if (!existing) {
        regMap.set(item.id, item);
        return;
      }
      const existingTime = toMs(existing.updatedAt || existing.createdAt);
      const nextTime = toMs(item.updatedAt || item.createdAt);
      if (nextTime > existingTime) {
        regMap.set(item.id, item);
      }
    };
    (cloudVault.register?.items || []).forEach(addRegItem);
    (localVault.register?.items || []).forEach(addRegItem);

    const mergedRegItems = Array.from(regMap.values())
      .filter((item) => {
        const delTs = mergedDeletedRegister[item.id];
        if (!delTs) return true;
        return toMs(item.updatedAt || item.createdAt) > toMs(delTs);
      })
      .sort((a, b) => {
        const dCmp = (b.date || '').localeCompare(a.date || '');
        if (dCmp !== 0) return dCmp;
        return toMs(b.createdAt) - toMs(a.createdAt);
      });

    // 3. Pick newer register preferences (currency & monthly budget)
    const localNewer = toMs(localVault.vaultUpdatedAt) > toMs(cloudVault.vaultUpdatedAt);
    const prefSource = localNewer ? localVault.register : cloudVault.register;
    const fallbackSource = localNewer ? cloudVault.register : localVault.register;

    const mergedRegister = normalizeRegister({
      currency: prefSource?.currency || fallbackSource?.currency || 'Rs.',
      monthlyBudget:
        Number(prefSource?.monthlyBudget) > 0
          ? Number(prefSource.monthlyBudget)
          : Number(fallbackSource?.monthlyBudget) || 0,
      items: mergedRegItems
    });

    const latestTs = new Date(
      Math.max(toMs(localVault.vaultUpdatedAt), toMs(cloudVault.vaultUpdatedAt), Date.now())
    ).toISOString();

    return {
      entries: mergedEntries,
      register: mergedRegister,
      deletedEntryIds: mergedDeletedEntries,
      deletedRegisterIds: mergedDeletedRegister,
      vaultUpdatedAt: latestTs
    };
  };

  // Detect whether a merged vault has changes that need to be pushed back to the cloud
  const vaultsDiffer = (a, b) => {
    try {
      const strip = (v) => ({
        entries: v.entries || [],
        register: normalizeRegister(v.register),
        deletedEntryIds: v.deletedEntryIds || {},
        deletedRegisterIds: v.deletedRegisterIds || {}
      });
      return JSON.stringify(strip(a)) !== JSON.stringify(strip(b));
    } catch {
      return true;
    }
  };

  // Resize & compress uploaded photos on an offscreen canvas (max 1200px, JPEG 0.78)
  const compressImageFile = (file, maxDim = 1200, quality = 0.78) =>
    new Promise((resolve, reject) => {
      if (!file || !file.type || !file.type.startsWith('image/')) {
        reject(new Error('not_image'));
        return;
      }

      const objectUrl = URL.createObjectURL(file);
      const img = new Image();

      img.onload = () => {
        try {
          let width = img.naturalWidth || img.width;
          let height = img.naturalHeight || img.height;
          if (!width || !height) {
            URL.revokeObjectURL(objectUrl);
            reject(new Error('invalid_image'));
            return;
          }

          if (width > maxDim || height > maxDim) {
            const scale = Math.min(maxDim / width, maxDim / height);
            width = Math.max(1, Math.round(width * scale));
            height = Math.max(1, Math.round(height * scale));
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx2d = canvas.getContext('2d');
          if (!ctx2d) {
            URL.revokeObjectURL(objectUrl);
            reject(new Error('canvas_unavailable'));
            return;
          }

          ctx2d.fillStyle = '#FFFFFF';
          ctx2d.fillRect(0, 0, width, height);
          ctx2d.drawImage(img, 0, 0, width, height);

          let dataUrl = canvas.toDataURL('image/jpeg', quality);
          if (dataUrl.length > 600000) {
            dataUrl = canvas.toDataURL('image/jpeg', 0.62);
          }

          URL.revokeObjectURL(objectUrl);
          resolve(dataUrl);
        } catch (err) {
          URL.revokeObjectURL(objectUrl);
          reject(err);
        }
      };

      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error('load_failed'));
      };

      img.src = objectUrl;
    });

  const PAGE_TO_PATH = {
    home: '/',
    about: '/about',
    features: '/features',
    moodjar: '/moodjar',
    prompts: '/prompts',
    manual: '/manual',
    changelog: '/changelogs',
    brandkit: '/brandkit',
    auth: '/login',
    dashboard: '/dashboard',
    journal: '/journal',
    editor: '/editor',
    settings: '/settings',
    privacy: '/privacy',
    terms: '/terms',
    credits: '/credits'
  };

  const PATH_TO_PAGE = {
    '/': 'home',
    '/index.html': 'home',
    '/about': 'about',
    '/features': 'features',
    '/moodjar': 'moodjar',
    '/mood-jar': 'moodjar',
    '/prompts': 'prompts',
    '/manual': 'manual',
    '/changelog': 'changelog',
    '/changelogs': 'changelog',
    '/brandkit': 'brandkit',
    '/brand-kit': 'brandkit',
    '/brand': 'brandkit',
    '/login': 'auth',
    '/signup': 'auth',
    '/auth': 'auth',
    '/dashboard': 'dashboard',
    '/journal': 'journal',
    '/editor': 'editor',
    '/settings': 'settings',
    '/privacy': 'privacy',
    '/terms': 'terms',
    '/credits': 'credits',
    '/notice': 'credits',
    '/disclosure': 'credits'
  };

  const PAGE_TITLES = {
    home: 'dearie — A little space for your everything',
    about: 'About — dearie',
    features: 'Features — dearie',
    moodjar: 'Mood Jar — dearie',
    prompts: 'Writing Prompts — dearie',
    manual: 'User Manual — dearie',
    changelog: 'Changelog — dearie',
    brandkit: 'Brand Kit — dearie',
    auth: 'Sign In — dearie',
    dashboard: 'Dashboard — dearie',
    journal: 'Your Journal — dearie',
    editor: 'Write — dearie',
    settings: 'Settings — dearie',
    privacy: 'Privacy Policy — dearie',
    terms: 'Terms of Service — dearie',
    credits: 'Credits & Notice — dearie'
  };

  const getPageFromPath = (pathname) => {
    const clean = (pathname || '/').toLowerCase().replace(/\/+$/, '') || '/';
    return PATH_TO_PAGE[clean] || 'home';
  };

  const normalizeVoiceLang = (lang) => {
    if (!lang) return 'en-US';
    const lower = lang.toLowerCase();
    if (lower === 'en') return 'en-US';
    if (lower === 'ne') return 'ne-NP';
    if (lower === 'hi') return 'hi-IN';
    if (lower === 'es') return 'es-ES';
    if (lower === 'fr') return 'fr-FR';
    if (lower === 'de') return 'de-DE';
    if (lower === 'ja') return 'ja-JP';
    if (lower === 'ko') return 'ko-KR';
    if (lower === 'zh') return 'zh-CN';
    if (lower === 'pt') return 'pt-BR';
    if (lower === 'ar') return 'ar-SA';
    return lang;
  };

  const formatSpokenText = (rawText, lang, existingText) => {
    let text = (rawText || '').replace(/\s+/g, ' ').trim();
    if (!text) return '';

    const isEnglish = (lang || 'en-US').toLowerCase().startsWith('en');
    if (isEnglish) {
      text = text
        .replace(/\bnew paragraph\b/gi, '\n\n')
        .replace(/\bnext paragraph\b/gi, '\n\n')
        .replace(/\bnew line\b/gi, '\n')
        .replace(/\bfull stop\b/gi, '.')
        .replace(/\bperiod\b/gi, '.')
        .replace(/\bcomma\b/gi, ',')
        .replace(/\bquestion mark\b/gi, '?')
        .replace(/\bexclamation (mark|point)\b/gi, '!')
        .replace(/\s+([.,!?;:])/g, '$1')
        .replace(/\bi\b/g, 'I')
        .replace(/\bi'm\b/gi, "I'm")
        .replace(/\bi've\b/gi, "I've")
        .replace(/\bi'll\b/gi, "I'll")
        .replace(/\bi'd\b/gi, "I'd");
    }

    text = text.replace(/([.!?]\s+|\n+)([a-z])/g, (_, sep, ch) => sep + ch.toUpperCase());

    const trimmedExisting = (existingText || '').trimEnd();
    const startsWithNewline = text.startsWith('\n');
    const startsWithPunct = /^[.,!?;:]/.test(text);
    const needsCap =
      !startsWithNewline &&
      !startsWithPunct &&
      (trimmedExisting.length === 0 || /[.!?\n]$/.test(trimmedExisting));

    if (needsCap) {
      text = text.charAt(0).toUpperCase() + text.slice(1);
    }

    const needsSpace =
      !startsWithNewline &&
      !startsWithPunct &&
      (existingText || '').length > 0 &&
      !/[\s\n]$/.test(existingText);

    return (needsSpace ? ' ' : '') + text;
  };

  function App() {
    const {
      STORAGE_KEYS,
      WRITING_PROMPTS,
      DEMO_ENTRIES,
      E2EE,
      Cloud,
      generateId,
      sanitizeHtml,
      stripHtml,
      calculateStreak,
      Icon,
      DearieLogo,
      ConfirmModal,
      Toast,
      FooterWordmark,
      renderHome,
      renderAbout,
      renderFeatures,
      renderPrompts,
      renderManual,
      renderChangelog,
      renderBrandKit,
      renderLegal,
      renderCredits,
      renderMoodJar,
      renderUnlock,
      renderAuth,
      renderDashboard,
      renderJournal,
      renderEditor,
      renderSettings
    } = window.Dearie;

    const [darkMode, setDarkMode] = useState(() => {
      try { return localStorage.getItem(STORAGE_KEYS.THEME) !== 'light'; } catch { return true; }
    });

    const [page, setPage] = useState(() => getPageFromPath(window.location.pathname));
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const [isOnline, setIsOnline] = useState(() =>
      typeof navigator !== 'undefined' ? navigator.onLine : true
    );

    const [user, setUser] = useState(() => {
      try {
        const raw = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
        return raw ? JSON.parse(raw) : null;
      } catch { return null; }
    });
    const encryptionKeyRef = useRef(null);
    const authHashRef = useRef(null);
    const nameSyncTimerRef = useRef(null);
    const [isLocked, setIsLocked] = useState(false);
    const [entriesReady, setEntriesReady] = useState(false);
    const [unlockPassword, setUnlockPassword] = useState('');
    const [showUnlockPassword, setShowUnlockPassword] = useState(false);
    const [unlockError, setUnlockError] = useState('');
    const [pendingPrompt, setPendingPrompt] = useState('');

    // Vault state: Journal entries + Register ledger + Deletion tombstones
    const [entries, setEntries] = useState([]);
    const [registerData, setRegisterData] = useState(DEFAULT_REGISTER);
    const entriesRef = useRef([]);
    const registerDataRef = useRef(DEFAULT_REGISTER);
    const deletedEntryIdsRef = useRef({});
    const deletedRegisterIdsRef = useRef({});
    const [activeEntryId, setActiveEntryId] = useState(null);

    // Sequential save queue & sync error tracking
    const pendingVaultRef = useRef(null);
    const vaultSyncingRef = useRef(false);
    const unsyncedCloudRef = useRef(null);
    const lastSyncToastRef = useRef(0);
    const [syncState, setSyncState] = useState('synced'); // 'synced' | 'saving' | 'offline' | 'error'

    const [editorTitle, setEditorTitle] = useState('');
    const [editorMood, setEditorMood] = useState('peaceful');
    const [editorTags, setEditorTags] = useState([]);
    const [tagInput, setTagInput] = useState('');
    const [editorImages, setEditorImages] = useState([]);
    const [editorFavorite, setEditorFavorite] = useState(false);
    const [editorContent, setEditorContent] = useState('');
    const [saveStatus, setSaveStatus] = useState('All changes saved.');
    const editorRef = useRef(null);
    const saveTimerRef = useRef(null);

    const voiceSupported = useMemo(
      () => typeof window !== 'undefined' && !!(window.SpeechRecognition || window.webkitSpeechRecognition),
      []
    );
    const [isListening, setIsListening] = useState(false);
    const [isVoiceStarting, setIsVoiceStarting] = useState(false);
    const [voiceInterim, setVoiceInterim] = useState('');
    const [voiceError, setVoiceError] = useState('');
    const [canUndoVoice, setCanUndoVoice] = useState(false);
    const [voiceLang, setVoiceLang] = useState(() => {
      try {
        return normalizeVoiceLang(localStorage.getItem('dearie_voice_lang') || navigator.language || 'en-US');
      } catch {
        return 'en-US';
      }
    });
    const recognitionRef = useRef(null);
    const wantListeningRef = useRef(false);
    const voiceRestartTimerRef = useRef(null);
    const voiceSessionIdRef = useRef(0);
    const voiceInterimRef = useRef('');
    const lastFinalRef = useRef({ text: '', time: 0 });
    const lastVoiceSnapshotRef = useRef(null);
    const insertSpokenTextRef = useRef(null);
    const startSpeechSessionRef = useRef(null);

    const [searchQuery, setSearchQuery] = useState('');
    const [filterMood, setFilterMood] = useState('all');
    const [filterFavorites, setFilterFavorites] = useState(false);
    const [sortBy, setSortBy] = useState('newest');
    const [viewMode, setViewMode] = useState('grid');
    const [journalTab, setJournalTab] = useState('pages');

    const [promptIndex, setPromptIndex] = useState(() => Math.floor(Math.random() * WRITING_PROMPTS.length));
    const [toast, setToast] = useState(null);
    const [confirmState, setConfirmState] = useState({ isOpen: false });

    const [authMode, setAuthMode] = useState(() => {
      const clean = (window.location.pathname || '').toLowerCase().replace(/\/+$/, '');
      return clean === '/signup' ? 'signup' : 'login';
    });
    const [authName, setAuthName] = useState('');
    const [authUsername, setAuthUsername] = useState('');
    const [authPassword, setAuthPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [authMessage, setAuthMessage] = useState('');
    const [authUsernameStatus, setAuthUsernameStatus] = useState(null);
    const [settingsUsername, setSettingsUsername] = useState(() => user?.username || user?.email || '');
    const [settingsUsernameMsg, setSettingsUsernameMsg] = useState('');
    const [settingsUsernameStatus, setSettingsUsernameStatus] = useState(null);

    const showToast = useCallback((msg) => {
      setToast(msg);
      setTimeout(() => setToast(null), 3200);
    }, []);

    useEffect(() => {
      setSettingsUsername(user?.username || user?.email || '');
      setSettingsUsernameMsg('');
    }, [user?.username, user?.email]);

    const stopVoiceRecording = useCallback((flushPending = true) => {
      wantListeningRef.current = false;
      voiceSessionIdRef.current += 1;

      if (voiceRestartTimerRef.current) {
        clearTimeout(voiceRestartTimerRef.current);
        voiceRestartTimerRef.current = null;
      }

      if (flushPending && voiceInterimRef.current && insertSpokenTextRef.current) {
        const pending = voiceInterimRef.current;
        voiceInterimRef.current = '';
        setVoiceInterim('');
        insertSpokenTextRef.current(pending);
      } else {
        voiceInterimRef.current = '';
        setVoiceInterim('');
      }

      if (recognitionRef.current) {
        try {
          recognitionRef.current.onstart = null;
          recognitionRef.current.onend = null;
          recognitionRef.current.onerror = null;
          recognitionRef.current.onresult = null;
          recognitionRef.current.stop();
        } catch {}
        recognitionRef.current = null;
      }
      setIsListening(false);
      setIsVoiceStarting(false);
    }, []);

    useEffect(() => {
      return () => {
        if (saveTimerRef.current) {
          clearTimeout(saveTimerRef.current);
          saveTimerRef.current = null;
        }
        if (nameSyncTimerRef.current) {
          clearTimeout(nameSyncTimerRef.current);
          nameSyncTimerRef.current = null;
        }
        stopVoiceRecording(false);
      };
    }, [stopVoiceRecording]);

    useEffect(() => {
      document.title = PAGE_TITLES[page] || 'dearie';
    }, [page]);

    useEffect(() => {
      const handlePopState = () => {
        const nextPage = getPageFromPath(window.location.pathname);
        if (nextPage !== 'editor') {
          stopVoiceRecording(true);
          setVoiceError('');
        }
        const clean = (window.location.pathname || '').toLowerCase().replace(/\/+$/, '');
        if (clean === '/signup') setAuthMode('signup');
        else if (clean === '/login') setAuthMode('login');
        setPage(nextPage);
        setMobileMenuOpen(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      };
      window.addEventListener('popstate', handlePopState);
      return () => window.removeEventListener('popstate', handlePopState);
    }, [stopVoiceRecording]);

    useEffect(() => {
      if (page === 'editor' && user && !isLocked && entriesReady && !activeEntryId) {
        setPage('journal');
        try {
          window.history.replaceState({ page: 'journal' }, '', PAGE_TO_PATH.journal);
        } catch {}
      }
    }, [page, user, isLocked, entriesReady, activeEntryId]);

    const upsertLocalUser = (record) => {
      try {
        const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
        const key = (record.username || '').toLowerCase();
        const exists = users.some((u) => (u.username || u.email || '').toLowerCase() === key);
        const updated = exists
          ? users.map((u) =>
              (u.username || u.email || '').toLowerCase() === key
                ? { name: record.name, username: record.username, salt: record.salt, verifier: record.verifier }
                : u
            )
          : [...users, { name: record.name, username: record.username, salt: record.salt, verifier: record.verifier }];
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(updated));
      } catch {}
    };

    const checkUsernameLocal = useCallback((cleaned, exclude) => {
      try {
        const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
        const taken = users.some(
          (u) =>
            (u.username || u.email || '').toLowerCase() === cleaned &&
            (u.username || u.email || '').toLowerCase() !== exclude
        );
        return taken
          ? { status: 'taken', text: 'Username is already taken' }
          : { status: 'available', text: 'Username is available' };
      } catch {
        return null;
      }
    }, []);

    useEffect(() => {
      if (authMode !== 'signup') {
        setAuthUsernameStatus(null);
        return;
      }
      const cleaned = (authUsername || '').trim().toLowerCase().replace(/^@+/, '');
      if (!cleaned) {
        setAuthUsernameStatus(null);
        return;
      }
      if (/\s/.test(cleaned)) {
        setAuthUsernameStatus({ status: 'invalid', text: 'Usernames cannot contain spaces.' });
        return;
      }
      if (cleaned.length < 2 || cleaned.length > 32) {
        setAuthUsernameStatus({ status: 'invalid', text: 'Usernames must be 2–32 characters.' });
        return;
      }
      if (!Cloud || !Cloud.isEnabled()) {
        setAuthUsernameStatus(checkUsernameLocal(cleaned, ''));
        return;
      }
      let cancelled = false;
      const timer = setTimeout(async () => {
        const res = await Cloud.checkUsername(cleaned);
        if (cancelled) return;
        if (res.ok) {
          setAuthUsernameStatus(
            res.taken
              ? { status: 'taken', text: 'Username is already taken' }
              : { status: 'available', text: 'Username is available' }
          );
        } else {
          setAuthUsernameStatus(checkUsernameLocal(cleaned, ''));
        }
      }, 320);
      return () => {
        cancelled = true;
        clearTimeout(timer);
      };
    }, [authMode, authUsername, Cloud, checkUsernameLocal]);

    useEffect(() => {
      const exclude = (user?.username || user?.email || '').trim().toLowerCase();
      const cleaned = (settingsUsername || '').trim().toLowerCase().replace(/^@+/, '');
      if (!cleaned) {
        setSettingsUsernameStatus(null);
        return;
      }
      if (/\s/.test(cleaned)) {
        setSettingsUsernameStatus({ status: 'invalid', text: 'Usernames cannot contain spaces.' });
        return;
      }
      if (cleaned.length < 2 || cleaned.length > 32) {
        setSettingsUsernameStatus({ status: 'invalid', text: 'Usernames must be 2–32 characters.' });
        return;
      }
      if (exclude && cleaned === exclude) {
        setSettingsUsernameStatus({ status: 'current', text: 'Current username' });
        return;
      }
      if (!Cloud || !Cloud.isEnabled()) {
        setSettingsUsernameStatus(checkUsernameLocal(cleaned, exclude));
        return;
      }
      let cancelled = false;
      const timer = setTimeout(async () => {
        const res = await Cloud.checkUsername(cleaned);
        if (cancelled) return;
        if (res.ok) {
          setSettingsUsernameStatus(
            res.taken
              ? { status: 'taken', text: 'Username is already taken' }
              : { status: 'available', text: 'Username is available' }
          );
        } else {
          setSettingsUsernameStatus(checkUsernameLocal(cleaned, exclude));
        }
      }, 320);
      return () => {
        cancelled = true;
        clearTimeout(timer);
      };
    }, [settingsUsername, user, Cloud, checkUsernameLocal]);

    const [installPromptEvent, setInstallPromptEvent] = useState(null);
    const [isInstalled, setIsInstalled] = useState(() => {
      try {
        return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
      } catch { return false; }
    });

    useEffect(() => {
      const handleBeforeInstallPrompt = (e) => {
        e.preventDefault();
        setInstallPromptEvent(e);
      };
      const handleAppInstalled = () => {
        setIsInstalled(true);
        setInstallPromptEvent(null);
        showToast('dearie has been installed!');
      };
      window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.addEventListener('appinstalled', handleAppInstalled);
      return () => {
        window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
        window.removeEventListener('appinstalled', handleAppInstalled);
      };
    }, [showToast]);

    const handleInstallClick = async () => {
      if (installPromptEvent) {
        installPromptEvent.prompt();
        const { outcome } = await installPromptEvent.userChoice;
        if (outcome === 'accepted') {
          setIsInstalled(true);
          setInstallPromptEvent(null);
        }
      } else {
        const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
        if (isIOS) {
          showToast('Tap Share → "Add to Home Screen" to install dearie.');
        } else {
          showToast('Open your browser menu (⋮) and tap "Install app" to install dearie.');
        }
      }
    };

    useEffect(() => {
      try { localStorage.setItem(STORAGE_KEYS.THEME, darkMode ? 'dark' : 'light'); } catch {}
    }, [darkMode]);

    const toggleTheme = useCallback(() => {
      const root = document.documentElement;
      root.classList.add('theme-transitioning');
      setDarkMode((prev) => !prev);
      setTimeout(() => {
        root.classList.remove('theme-transitioning');
      }, 320);
    }, []);

    useEffect(() => {
      if (page !== 'home') return;
      const els = document.querySelectorAll('.reveal');
      if (!els.length) return;
      if (!('IntersectionObserver' in window)) {
        els.forEach((el) => el.classList.add('is-visible'));
        return;
      }
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
      );
      els.forEach((el) => observer.observe(el));
      return () => observer.disconnect();
    }, [page]);

    // Load & decrypt vault (entries + register + tombstones) for active user
    useEffect(() => {
      let cancelled = false;
      const loadUserEntries = async () => {
        if (!user) {
          if (!cancelled) {
            entriesRef.current = [];
            registerDataRef.current = DEFAULT_REGISTER;
            deletedEntryIdsRef.current = {};
            deletedRegisterIdsRef.current = {};
            setEntries([]);
            setRegisterData(DEFAULT_REGISTER);
            setIsLocked(false);
            setEntriesReady(false);
          }
          return;
        }
        if (!cancelled) setEntriesReady(false);
        try {
          const userKey = user.username || user.email;
          const key = `${STORAGE_KEYS.ENTRIES_PREFIX}${userKey}`;
          const raw = localStorage.getItem(key);
          if (!raw) {
            if (!encryptionKeyRef.current && Cloud && Cloud.isEnabled()) {
              if (!cancelled) {
                entriesRef.current = [];
                registerDataRef.current = DEFAULT_REGISTER;
                deletedEntryIdsRef.current = {};
                deletedRegisterIdsRef.current = {};
                setEntries([]);
                setRegisterData(DEFAULT_REGISTER);
                setIsLocked(true);
                setEntriesReady(false);
              }
              return;
            }
            const initialVault = {
              __dearieVault: 2,
              vaultUpdatedAt: new Date().toISOString(),
              entries: DEMO_ENTRIES,
              register: DEFAULT_REGISTER,
              deletedEntryIds: {},
              deletedRegisterIds: {}
            };
            if (!cancelled) {
              entriesRef.current = DEMO_ENTRIES;
              registerDataRef.current = DEFAULT_REGISTER;
              deletedEntryIdsRef.current = {};
              deletedRegisterIdsRef.current = {};
              setEntries(DEMO_ENTRIES);
              setRegisterData(DEFAULT_REGISTER);
              setIsLocked(false);
              setEntriesReady(true);
            }
            if (encryptionKeyRef.current && window.crypto && window.crypto.subtle) {
              const encrypted = await E2EE.encryptJson(initialVault, encryptionKeyRef.current);
              localStorage.setItem(key, encrypted);
            } else {
              localStorage.setItem(key, JSON.stringify(initialVault));
            }
            return;
          }
          const parsed = JSON.parse(raw);
          if (parsed && parsed.__e2ee) {
            if (!encryptionKeyRef.current) {
              if (!cancelled) {
                entriesRef.current = [];
                registerDataRef.current = DEFAULT_REGISTER;
                deletedEntryIdsRef.current = {};
                deletedRegisterIdsRef.current = {};
                setEntries([]);
                setRegisterData(DEFAULT_REGISTER);
                setIsLocked(true);
                setEntriesReady(false);
              }
              return;
            }
            const decrypted = await E2EE.decryptJson(raw, encryptionKeyRef.current);
            const vault = unpackVault(decrypted, DEMO_ENTRIES);
            if (!cancelled) {
              entriesRef.current = vault.entries;
              registerDataRef.current = vault.register;
              deletedEntryIdsRef.current = vault.deletedEntryIds;
              deletedRegisterIdsRef.current = vault.deletedRegisterIds;
              setEntries(vault.entries);
              setRegisterData(vault.register);
              setIsLocked(false);
              setEntriesReady(true);
            }
          } else {
            const vault = unpackVault(parsed, DEMO_ENTRIES);
            if (!cancelled) {
              entriesRef.current = vault.entries;
              registerDataRef.current = vault.register;
              deletedEntryIdsRef.current = vault.deletedEntryIds;
              deletedRegisterIdsRef.current = vault.deletedRegisterIds;
              setEntries(vault.entries);
              setRegisterData(vault.register);
              setIsLocked(false);
              setEntriesReady(true);
            }
            if (encryptionKeyRef.current) {
              const encrypted = await E2EE.encryptJson(
                {
                  __dearieVault: 2,
                  vaultUpdatedAt: new Date().toISOString(),
                  entries: vault.entries,
                  register: vault.register,
                  deletedEntryIds: vault.deletedEntryIds,
                  deletedRegisterIds: vault.deletedRegisterIds
                },
                encryptionKeyRef.current
              );
              localStorage.setItem(key, encrypted);
            }
          }
        } catch {
          if (!cancelled) {
            entriesRef.current = DEMO_ENTRIES;
            registerDataRef.current = DEFAULT_REGISTER;
            deletedEntryIdsRef.current = {};
            deletedRegisterIdsRef.current = {};
            setEntries(DEMO_ENTRIES);
            setRegisterData(DEFAULT_REGISTER);
            setIsLocked(false);
            setEntriesReady(true);
          }
        }
      };
      loadUserEntries();
      return () => { cancelled = true; };
    }, [user, Cloud]);

    // Sequential vault saver: guarantees in-order cloud writes and surfaces real errors
    const flushVaultQueue = useCallback(async () => {
      if (vaultSyncingRef.current) return;
      vaultSyncingRef.current = true;

      try {
        while (pendingVaultRef.current) {
          const job = pendingVaultRef.current;
          pendingVaultRef.current = null;

          const storageKey = `${STORAGE_KEYS.ENTRIES_PREFIX}${job.userKey}`;
          let serialized = '';
          let isEncrypted = false;

          try {
            if (job.key && window.crypto && window.crypto.subtle) {
              serialized = await E2EE.encryptJson(job.payload, job.key);
              isEncrypted = true;
            } else {
              serialized = JSON.stringify(job.payload);
            }
          } catch {
            setSyncState('error');
            setSaveStatus('Encryption failed — Retry');
            showToast('Could not encrypt changes. Please try again.');
            continue;
          }

          let localSaved = true;
          try {
            localStorage.setItem(storageKey, serialized);
          } catch (err) {
            localSaved = false;
            const isQuota =
              err &&
              (err.name === 'QuotaExceededError' ||
                err.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
                err.code === 22 ||
                err.code === 1014);
            setSyncState('error');
            setSaveStatus(isQuota ? 'Storage full — Remove a photo' : 'Local save failed');
            if (Date.now() - lastSyncToastRef.current > 6000) {
              lastSyncToastRef.current = Date.now();
              showToast(
                isQuota
                  ? 'Browser storage is full! Remove a large photo or export a JSON backup.'
                  : 'Could not save to browser storage. Please export a backup.'
              );
            }
          }

          if (isEncrypted && Cloud && Cloud.isEnabled() && job.authHash) {
            if (typeof navigator !== 'undefined' && !navigator.onLine) {
              unsyncedCloudRef.current = {
                userKey: job.userKey,
                authHash: job.authHash,
                encrypted: serialized
              };
              if (localSaved) {
                setSyncState('offline');
                setSaveStatus('Saved locally · Offline');
              }
            } else {
              const res = await Cloud.saveEntries({
                username: job.userKey,
                authHash: job.authHash,
                encryptedEntries: serialized
              });

              if (res && res.ok) {
                unsyncedCloudRef.current = null;
                if (!pendingVaultRef.current && localSaved) {
                  setSyncState('synced');
                  setSaveStatus('All changes saved.');
                }
              } else {
                const isTooLarge = res && res.error === 'too_large';
                unsyncedCloudRef.current = {
                  userKey: job.userKey,
                  authHash: job.authHash,
                  encrypted: serialized
                };
                if (localSaved) {
                  setSyncState('error');
                  setSaveStatus(isTooLarge ? 'Cloud limit (5MB) — Remove a photo' : 'Sync failed — Retry');
                  if (Date.now() - lastSyncToastRef.current > 8000) {
                    lastSyncToastRef.current = Date.now();
                    showToast(
                      isTooLarge
                        ? 'Your vault reached the 5 MB cloud limit. Remove a photo or export a JSON backup.'
                        : 'Saved locally, but cloud sync failed. Tap Retry to sync.'
                    );
                  }
                }
              }
            }
          } else if (localSaved && !pendingVaultRef.current) {
            setSyncState('synced');
            setSaveStatus('All changes saved.');
          }
        }
      } finally {
        vaultSyncingRef.current = false;
        if (pendingVaultRef.current) {
          flushVaultQueue();
        }
      }
    }, [Cloud, STORAGE_KEYS.ENTRIES_PREFIX, showToast]);

    const persistVault = useCallback((nextEntries, nextRegister, deletedOverrides = null) => {
      if (!user || isLocked) return;
      const nowIso = new Date().toISOString();
      const safeReg = normalizeRegister(nextRegister);

      // Automatically record tombstones for removed entries or register items
      const nextDelEntries = { ...(deletedOverrides?.deletedEntryIds || deletedEntryIdsRef.current) };
      const nextEntryIds = new Set(nextEntries.map((e) => e.id));
      entriesRef.current.forEach((oldE) => {
        if (oldE && oldE.id && !nextEntryIds.has(oldE.id)) {
          nextDelEntries[oldE.id] = nowIso;
        }
      });
      nextEntries.forEach((e) => {
        if (e && e.id && nextDelEntries[e.id]) delete nextDelEntries[e.id];
      });

      const nextDelRegister = { ...(deletedOverrides?.deletedRegisterIds || deletedRegisterIdsRef.current) };
      const nextRegIds = new Set(safeReg.items.map((i) => i.id));
      (registerDataRef.current.items || []).forEach((oldI) => {
        if (oldI && oldI.id && !nextRegIds.has(oldI.id)) {
          nextDelRegister[oldI.id] = nowIso;
        }
      });
      safeReg.items.forEach((i) => {
        if (i && i.id && nextDelRegister[i.id]) delete nextDelRegister[i.id];
      });

      entriesRef.current = nextEntries;
      registerDataRef.current = safeReg;
      deletedEntryIdsRef.current = nextDelEntries;
      deletedRegisterIdsRef.current = nextDelRegister;
      setEntries(nextEntries);
      setRegisterData(safeReg);

      const userKey = (user.username || user.email || '').toLowerCase();
      pendingVaultRef.current = {
        userKey,
        payload: {
          __dearieVault: 2,
          vaultUpdatedAt: nowIso,
          entries: nextEntries,
          register: safeReg,
          deletedEntryIds: nextDelEntries,
          deletedRegisterIds: nextDelRegister
        },
        key: encryptionKeyRef.current,
        authHash: authHashRef.current
      };

      setSyncState('saving');
      setSaveStatus('Saving...');
      flushVaultQueue();
    }, [user, isLocked, flushVaultQueue]);

    const retryCloudSync = useCallback(async (silent = false) => {
      if (!user || isLocked) return;
      if (!Cloud || !Cloud.isEnabled() || !authHashRef.current) return;
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        if (!silent) showToast('You are still offline. Changes are saved locally.');
        return;
      }

      const pending = unsyncedCloudRef.current;
      if (!pending) {
        persistVault(entriesRef.current, registerDataRef.current);
        return;
      }

      setSyncState('saving');
      setSaveStatus('Syncing...');
      const res = await Cloud.saveEntries({
        username: pending.userKey,
        authHash: authHashRef.current,
        encryptedEntries: pending.encrypted
      });

      if (res && res.ok) {
        unsyncedCloudRef.current = null;
        setSyncState('synced');
        setSaveStatus('All changes saved.');
        showToast(silent ? 'Back online · Changes synced to cloud.' : 'Synced to cloud.');
      } else {
        const isTooLarge = res && res.error === 'too_large';
        setSyncState('error');
        setSaveStatus(isTooLarge ? 'Cloud limit (5MB) — Remove a photo' : 'Sync failed — Retry');
        if (!silent) {
          showToast(
            isTooLarge
              ? 'Your vault is over the 5 MB cloud limit. Remove a photo to sync.'
              : 'Cloud sync failed again. Your changes are still safe locally.'
          );
        }
      }
    }, [user, isLocked, Cloud, persistVault, showToast]);

    // Auto-sync queued offline changes when internet reconnects
    useEffect(() => {
      const handleOnline = () => {
        setIsOnline(true);
        if (unsyncedCloudRef.current) {
          retryCloudSync(true);
        }
      };
      const handleOffline = () => {
        setIsOnline(false);
        if (syncState === 'saving') {
          setSyncState('offline');
          setSaveStatus('Saved locally · Offline');
        }
      };
      window.addEventListener('online', handleOnline);
      window.addEventListener('offline', handleOffline);
      return () => {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
      };
    }, [retryCloudSync, syncState]);

    const persistEntries = useCallback((updatedEntries) => {
      persistVault(updatedEntries, registerDataRef.current);
    }, [persistVault]);

    const persistRegister = useCallback((updatedRegister) => {
      const nowIso = new Date().toISOString();
      const prevMap = new Map((registerDataRef.current.items || []).map((i) => [i.id, i]));
      const stampedItems = (updatedRegister.items || []).map((item) => {
        const prev = prevMap.get(item.id);
        if (!prev || JSON.stringify(prev) !== JSON.stringify(item)) {
          return { ...item, updatedAt: nowIso };
        }
        return item;
      });
      persistVault(entriesRef.current, { ...updatedRegister, items: stampedItems });
    }, [persistVault]);

    const navigate = (target) => {
      if (target !== 'editor') {
        stopVoiceRecording(true);
        setVoiceError('');
      }
      setPage(target);
      setMobileMenuOpen(false);
      const nextPath = PAGE_TO_PATH[target] || '/';
      try {
        if (window.location.pathname !== nextPath) {
          window.history.pushState({ page: target }, '', nextPath);
        }
      } catch {}
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const activeEntry = useMemo(() => entries.find((e) => e.id === activeEntryId) || null, [entries, activeEntryId]);
    const writingStreak = useMemo(() => calculateStreak(entries), [entries]);
    const randomMemoryId = useMemo(
      () => (entries.length ? entries[Math.floor(Math.random() * entries.length)].id : null),
      [entries.length]
    );
    const randomMemory = useMemo(
      () => entries.find((e) => e.id === randomMemoryId) || entries[0] || null,
      [entries, randomMemoryId]
    );

    const moodCounts = useMemo(() => {
      const counts = {};
      entries.forEach((e) => { if (e.mood) counts[e.mood] = (counts[e.mood] || 0) + 1; });
      return counts;
    }, [entries]);

    const filteredEntries = useMemo(() => {
      const q = searchQuery.trim().toLowerCase();
      return entries
        .filter((e) => {
          if (filterFavorites && !e.favorite) return false;
          if (filterMood !== 'all' && e.mood !== filterMood) return false;
          if (!q) return true;
          return (
            (e.title || '').toLowerCase().includes(q) ||
            stripHtml(e.content).toLowerCase().includes(q) ||
            (e.tags || []).some((t) => t.toLowerCase().includes(q)) ||
            (e.mood || '').toLowerCase().includes(q)
          );
        })
        .sort((a, b) => {
          if (sortBy === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
          if (sortBy === 'updated') return new Date(b.updatedAt) - new Date(a.updatedAt);
          return new Date(b.createdAt) - new Date(a.createdAt);
        });
    }, [entries, searchQuery, filterMood, filterFavorites, sortBy]);

    // Helper: Smart-merge local & cloud encrypted blobs using derivedKey
    const resolveAndMergeVault = async ({ userKey, cloudEncrypted, derivedKey, authHash }) => {
      const storageKey = `${STORAGE_KEYS.ENTRIES_PREFIX}${userKey}`;
      const localRaw = localStorage.getItem(storageKey);

      let cloudVault = null;
      if (cloudEncrypted) {
        try {
          const decCloud = await E2EE.decryptJson(cloudEncrypted, derivedKey);
          cloudVault = unpackVault(decCloud, DEMO_ENTRIES);
        } catch {}
      }

      let localVault = null;
      if (localRaw && localRaw !== cloudEncrypted) {
        try {
          const decLocal = await E2EE.decryptJson(localRaw, derivedKey);
          localVault = unpackVault(decLocal, DEMO_ENTRIES);
        } catch {}
      }

      let finalVault = null;
      let mergedLocalEdits = false;

      if (cloudVault && localVault) {
        finalVault = mergeVaults(localVault, cloudVault);
        mergedLocalEdits = vaultsDiffer(finalVault, cloudVault);
      } else if (cloudVault) {
        finalVault = cloudVault;
      } else if (localVault) {
        finalVault = localVault;
      } else {
        finalVault = {
          entries: DEMO_ENTRIES,
          register: DEFAULT_REGISTER,
          deletedEntryIds: {},
          deletedRegisterIds: {},
          vaultUpdatedAt: new Date().toISOString()
        };
      }

      const payload = {
        __dearieVault: 2,
        vaultUpdatedAt: finalVault.vaultUpdatedAt || new Date().toISOString(),
        entries: finalVault.entries,
        register: finalVault.register,
        deletedEntryIds: finalVault.deletedEntryIds,
        deletedRegisterIds: finalVault.deletedRegisterIds
      };

      if (mergedLocalEdits) {
        const reEncrypted = await E2EE.encryptJson(payload, derivedKey);
        try {
          localStorage.setItem(storageKey, reEncrypted);
        } catch {}
        if (Cloud && Cloud.isEnabled() && authHash) {
          Cloud.saveEntries({
            username: userKey,
            authHash,
            encryptedEntries: reEncrypted
          });
        }
      } else if (cloudEncrypted) {
        try {
          localStorage.setItem(storageKey, cloudEncrypted);
        } catch {}
      }

      return { vault: finalVault, mergedLocalEdits };
    };

    // Authenticated 2-step cloud login & hardened signup
    const handleAuthSubmit = async (e) => {
      e.preventDefault();
      setAuthMessage('');
      const username = authUsername.trim().toLowerCase().replace(/^@+/, '');
      if (!username) {
        setAuthMessage('Please enter a username.');
        return;
      }
      if (/\s/.test(username)) {
        setAuthMessage('Usernames cannot contain spaces.');
        return;
      }
      if (authMode === 'forgot') {
        setAuthMessage('Because dearie uses end-to-end encryption, forgotten passwords cannot be reset or recovered—even by the developers.');
        return;
      }

      const cloudEnabled = !!(Cloud && Cloud.isEnabled());

      try {
        if (authMode === 'signup') {
          if (username.length < 2 || username.length > 32) {
            setAuthMessage('Usernames must be between 2 and 32 characters.');
            return;
          }
          if (!authPassword || authPassword.length < 8) {
            setAuthMessage('Please choose a password with at least 8 characters to protect your diary.');
            return;
          }

          const salt = E2EE.generateSalt();
          const derivedKey = await E2EE.deriveKey(authPassword, salt);
          const verifier = await E2EE.createVerifier(derivedKey);
          const authHash = await E2EE.deriveAuthHash(authPassword, salt);
          const encryptedDemo = await E2EE.encryptJson(
            {
              __dearieVault: 2,
              vaultUpdatedAt: new Date().toISOString(),
              entries: DEMO_ENTRIES,
              register: DEFAULT_REGISTER,
              deletedEntryIds: {},
              deletedRegisterIds: {}
            },
            derivedKey
          );
          const displayName = (authName.trim() || username).slice(0, 60);

          if (cloudEnabled) {
            const res = await Cloud.signup({
              username,
              name: displayName,
              salt,
              verifier,
              authHash,
              encryptedEntries: encryptedDemo
            });
            if (!res.ok) {
              if (res.error === 'taken') {
                setAuthMessage('That username is already taken. Please choose a different one.');
              } else if (res.error === 'invalid_username') {
                setAuthMessage('Usernames must be 2–32 characters with no spaces.');
              } else {
                setAuthMessage('Could not reach cloud sync. Please check your internet and try again.');
              }
              return;
            }
          } else {
            const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
            const taken = users.some((u) => (u.username || u.email || '').toLowerCase() === username);
            if (taken) {
              setAuthMessage('That username is already taken. Please choose a different one.');
              return;
            }
          }

          encryptionKeyRef.current = derivedKey;
          authHashRef.current = authHash;
          upsertLocalUser({ name: displayName, username, salt, verifier });
          localStorage.setItem(`${STORAGE_KEYS.ENTRIES_PREFIX}${username}`, encryptedDemo);
          localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify({ name: displayName, username }));
          setUser({ name: displayName, username });
          setIsLocked(false);
          setAuthPassword('');
          showToast(`Welcome to dearie, ${displayName}!`);
          navigate('dashboard');
          return;
        }

        // 2-STEP AUTHENTICATED CLOUD LOGIN + SMART MERGE
        if (cloudEnabled) {
          const saltRes = await Cloud.getSalt(username);
          if (saltRes.ok && saltRes.salt) {
            const authHash = await E2EE.deriveAuthHash(authPassword, saltRes.salt);
            const cloudRes = await Cloud.login({ username, authHash });
            if (cloudRes.ok) {
              const derivedKey = await E2EE.deriveKey(authPassword, cloudRes.salt);
              const ok = await E2EE.verifyKey(cloudRes.verifier, derivedKey);
              if (!ok) {
                setAuthMessage('Incorrect username or password. Please try again.');
                return;
              }
              encryptionKeyRef.current = derivedKey;
              authHashRef.current = authHash;

              upsertLocalUser({
                name: cloudRes.name,
                username: cloudRes.username,
                salt: cloudRes.salt,
                verifier: cloudRes.verifier
              });

              const { mergedLocalEdits } = await resolveAndMergeVault({
                userKey: cloudRes.username,
                cloudEncrypted: cloudRes.encrypted_entries || null,
                derivedKey,
                authHash
              });

              localStorage.setItem(
                STORAGE_KEYS.CURRENT_USER,
                JSON.stringify({ name: cloudRes.name, username: cloudRes.username })
              );
              setUser({ name: cloudRes.name, username: cloudRes.username });
              setIsLocked(false);
              setAuthPassword('');
              if (mergedLocalEdits) {
                showToast('Signed in · Offline changes merged & synced.');
              }
              navigate('dashboard');
              return;
            }
            if (cloudRes.error === 'unauthorized') {
              setAuthMessage('Incorrect username or password. Please try again.');
              return;
            }
          }
        }

        // Offline fallback or legacy local-only account migration
        const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
        const found = users.find((u) => (u.username || u.email || '').toLowerCase() === username);
        if (!found) {
          setAuthMessage('Incorrect username or password. Please try again.');
          return;
        }

        let derivedKey = null;
        let salt = found.salt;
        let verifier = found.verifier;
        if (found.verifier && found.salt) {
          derivedKey = await E2EE.deriveKey(authPassword, found.salt);
          const ok = await E2EE.verifyKey(found.verifier, derivedKey);
          if (!ok) {
            setAuthMessage('Incorrect username or password. Please try again.');
            return;
          }
        } else {
          if (found.password !== authPassword) {
            setAuthMessage('Incorrect username or password. Please try again.');
            return;
          }
          salt = found.salt || E2EE.generateSalt();
          derivedKey = await E2EE.deriveKey(authPassword, salt);
          verifier = await E2EE.createVerifier(derivedKey);
          upsertLocalUser({ name: found.name, username: found.username || found.email, salt, verifier });
        }

        const resolvedUsername = (found.username || found.email).toLowerCase();
        const authHash = await E2EE.deriveAuthHash(authPassword, salt);
        encryptionKeyRef.current = derivedKey;
        authHashRef.current = authHash;

        if (cloudEnabled) {
          const storageKey = `${STORAGE_KEYS.ENTRIES_PREFIX}${resolvedUsername}`;
          let rawEntries = localStorage.getItem(storageKey);
          let encryptedEntries = null;
          if (rawEntries) {
            try {
              const parsed = JSON.parse(rawEntries);
              encryptedEntries = parsed && parsed.__e2ee
                ? rawEntries
                : await E2EE.encryptJson(parsed, derivedKey);
            } catch {
              encryptedEntries = await E2EE.encryptJson(
                { __dearieVault: 2, vaultUpdatedAt: new Date().toISOString(), entries: DEMO_ENTRIES, register: DEFAULT_REGISTER },
                derivedKey
              );
            }
          } else {
            encryptedEntries = await E2EE.encryptJson(
              { __dearieVault: 2, vaultUpdatedAt: new Date().toISOString(), entries: DEMO_ENTRIES, register: DEFAULT_REGISTER },
              derivedKey
            );
          }
          const migrated = await Cloud.signup({
            username: resolvedUsername,
            name: found.name || resolvedUsername,
            salt,
            verifier,
            authHash,
            encryptedEntries
          });
          if (migrated.ok) {
            showToast('Your diary is now synced to the cloud!');
          }
        }

        localStorage.setItem(
          STORAGE_KEYS.CURRENT_USER,
          JSON.stringify({ name: found.name, username: resolvedUsername })
        );
        setUser({ name: found.name, username: resolvedUsername });
        setIsLocked(false);
        setAuthPassword('');
        navigate('dashboard');
      } catch {
        setAuthMessage('Unable to access storage or encryption. Please check your browser settings.');
      }
    };

    // Smart-merging Unlock handler (protects offline & multi-device edits)
    const handleUnlockSubmit = async (e) => {
      e.preventDefault();
      setUnlockError('');
      if (!user) return;
      try {
        const userKey = (user.username || user.email || '').toLowerCase();
        const cloudEnabled = !!(Cloud && Cloud.isEnabled());

        let record = null;
        let cloudEncrypted = null;
        if (cloudEnabled) {
          const saltRes = await Cloud.getSalt(userKey);
          if (saltRes.ok && saltRes.salt) {
            const candidateHash = await E2EE.deriveAuthHash(unlockPassword, saltRes.salt);
            const cloudRes = await Cloud.login({ username: userKey, authHash: candidateHash });
            if (cloudRes.ok) {
              record = cloudRes;
              cloudEncrypted = cloudRes.encrypted_entries || null;
            } else if (cloudRes.error === 'unauthorized') {
              setUnlockError('Incorrect password. Please try again.');
              return;
            }
          }
        }

        if (!record) {
          const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
          record = users.find((u) => (u.username || u.email || '').toLowerCase() === userKey);
        }

        if (!record) {
          setUnlockError('Account record not found. Please log out and sign in again.');
          return;
        }

        let derivedKey = null;
        let salt = record.salt;
        let verifier = record.verifier;
        if (record.verifier && record.salt) {
          derivedKey = await E2EE.deriveKey(unlockPassword, record.salt);
          const ok = await E2EE.verifyKey(record.verifier, derivedKey);
          if (!ok) {
            setUnlockError('Incorrect password. Please try again.');
            return;
          }
        } else {
          if (record.password !== unlockPassword) {
            setUnlockError('Incorrect password. Please try again.');
            return;
          }
          salt = record.salt || E2EE.generateSalt();
          derivedKey = await E2EE.deriveKey(unlockPassword, salt);
          verifier = await E2EE.createVerifier(derivedKey);
          upsertLocalUser({ name: record.name, username: userKey, salt, verifier });
        }

        const authHash = await E2EE.deriveAuthHash(unlockPassword, salt);
        const { vault, mergedLocalEdits } = await resolveAndMergeVault({
          userKey,
          cloudEncrypted,
          derivedKey,
          authHash
        });

        if (cloudEncrypted) {
          upsertLocalUser({ name: record.name, username: userKey, salt, verifier });
        }

        encryptionKeyRef.current = derivedKey;
        authHashRef.current = authHash;
        entriesRef.current = vault.entries;
        registerDataRef.current = vault.register;
        deletedEntryIdsRef.current = vault.deletedEntryIds;
        deletedRegisterIdsRef.current = vault.deletedRegisterIds;
        setEntries(vault.entries);
        setRegisterData(vault.register);
        setIsLocked(false);
        setEntriesReady(true);
        setUnlockPassword('');
        setSyncState('synced');
        setSaveStatus('All changes saved.');
        showToast(mergedLocalEdits ? 'Diary unlocked · Merged offline changes.' : 'Diary unlocked.');
      } catch {
        setUnlockError('Incorrect password or unable to decrypt your diary.');
      }
    };

    const handleLogout = () => {
      stopVoiceRecording(false);
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      pendingVaultRef.current = null;
      unsyncedCloudRef.current = null;
      encryptionKeyRef.current = null;
      authHashRef.current = null;
      entriesRef.current = [];
      registerDataRef.current = DEFAULT_REGISTER;
      deletedEntryIdsRef.current = {};
      deletedRegisterIdsRef.current = {};
      setRegisterData(DEFAULT_REGISTER);
      setSyncState('synced');
      setIsLocked(false);
      setEntriesReady(false);
      setPendingPrompt('');
      setUnlockPassword('');
      setUnlockError('');
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
      setUser(null);
      setActiveEntryId(null);
      showToast('You have been logged out.');
      navigate('home');
    };

    const handleNameChange = (newName) => {
      if (!user) return;
      const safeName = newName.slice(0, 60);
      const updatedUser = { ...user, name: safeName };
      setUser(updatedUser);
      const currentKey = (user.username || user.email || '').toLowerCase();
      try {
        localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(updatedUser));
        const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
        const updatedUsers = users.map((u) =>
          (u.username || u.email || '').toLowerCase() === currentKey
            ? { ...u, name: safeName }
            : u
        );
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(updatedUsers));
      } catch {}

      if (Cloud && Cloud.isEnabled() && authHashRef.current) {
        if (nameSyncTimerRef.current) clearTimeout(nameSyncTimerRef.current);
        nameSyncTimerRef.current = setTimeout(() => {
          Cloud.updateProfile({
            username: currentKey,
            authHash: authHashRef.current,
            newName: safeName.trim() || currentKey
          });
        }, 500);
      }
    };

    const handleChangeUsername = async () => {
      setSettingsUsernameMsg('');
      const currentKey = (user?.username || user?.email || '').toLowerCase();
      const nextUsername = settingsUsername.trim().toLowerCase().replace(/^@+/, '');

      if (!nextUsername) {
        setSettingsUsernameMsg('Please enter a username.');
        return;
      }
      if (/\s/.test(nextUsername)) {
        setSettingsUsernameMsg('Usernames cannot contain spaces.');
        return;
      }
      if (nextUsername.length < 2 || nextUsername.length > 32) {
        setSettingsUsernameMsg('Usernames must be between 2 and 32 characters.');
        return;
      }
      if (nextUsername === currentKey) {
        setSettingsUsernameMsg('That is already your current username.');
        return;
      }

      try {
        if (Cloud && Cloud.isEnabled() && authHashRef.current) {
          const res = await Cloud.updateProfile({
            username: currentKey,
            authHash: authHashRef.current,
            newUsername: nextUsername
          });
          if (!res.ok) {
            if (res.error === 'taken') {
              setSettingsUsernameMsg('That username is already taken. Please choose another.');
            } else if (res.error === 'invalid_username') {
              setSettingsUsernameMsg('Usernames must be 2–32 characters with no spaces.');
            } else {
              setSettingsUsernameMsg('Unable to update username in the cloud. Please try again.');
            }
            return;
          }
        } else {
          const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
          const taken = users.some(
            (u) =>
              (u.username || u.email || '').toLowerCase() === nextUsername &&
              (u.username || u.email || '').toLowerCase() !== currentKey
          );
          if (taken) {
            setSettingsUsernameMsg('That username is already taken. Please choose another.');
            return;
          }
        }

        const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
        const updatedUsers = users.map((u) => {
          if ((u.username || u.email || '').toLowerCase() === currentKey) {
            return { ...u, username: nextUsername };
          }
          return u;
        });
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(updatedUsers));

        const oldEntriesKey = `${STORAGE_KEYS.ENTRIES_PREFIX}${currentKey}`;
        const newEntriesKey = `${STORAGE_KEYS.ENTRIES_PREFIX}${nextUsername}`;
        const existingEntries = localStorage.getItem(oldEntriesKey);
        if (existingEntries !== null) {
          localStorage.setItem(newEntriesKey, existingEntries);
          localStorage.removeItem(oldEntriesKey);
        }

        const updatedUser = { name: user.name, username: nextUsername };
        localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(updatedUser));
        setUser(updatedUser);
        setSettingsUsername(nextUsername);
        showToast('Username updated!');
      } catch {
        setSettingsUsernameMsg('Unable to update username. Please try again.');
      }
    };

    const handleDeleteAccount = () => {
      if (!user) return;
      const userKey = (user.username || user.email || '').toLowerCase();
      setConfirmState({
        isOpen: true,
        title: 'Delete your account?',
        message:
          'This action cannot be undone. All your journal entries, register records, photos, moods, and everything saved in your account will be permanently deleted.',
        confirmText: 'Delete permanently',
        cancelText: 'Cancel',
        danger: true,
        onCancel: () => setConfirmState({ isOpen: false }),
        onConfirm: async () => {
          stopVoiceRecording(false);
          pendingVaultRef.current = null;
          unsyncedCloudRef.current = null;
          if (Cloud && Cloud.isEnabled() && authHashRef.current) {
            await Cloud.deleteAccount({
              username: userKey,
              authHash: authHashRef.current
            });
          }
          try {
            const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
            const remaining = users.filter(
              (u) => (u.username || u.email || '').toLowerCase() !== userKey
            );
            localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(remaining));
            localStorage.removeItem(`${STORAGE_KEYS.ENTRIES_PREFIX}${userKey}`);
            localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
          } catch {}
          setConfirmState({ isOpen: false });
          encryptionKeyRef.current = null;
          authHashRef.current = null;
          entriesRef.current = [];
          registerDataRef.current = DEFAULT_REGISTER;
          deletedEntryIdsRef.current = {};
          deletedRegisterIdsRef.current = {};
          setSyncState('synced');
          setIsLocked(false);
          setEntriesReady(false);
          setUser(null);
          setEntries([]);
          setRegisterData(DEFAULT_REGISTER);
          setActiveEntryId(null);
          showToast('Your account and saved entries have been deleted.');
          navigate('home');
        }
      });
    };

    const openEntry = (entry) => {
      stopVoiceRecording(false);
      setVoiceError('');
      setCanUndoVoice(false);
      lastVoiceSnapshotRef.current = null;
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      const safeContent = sanitizeHtml(entry.content || '');
      setActiveEntryId(entry.id);
      setEditorTitle(entry.title || '');
      setEditorMood(entry.mood || 'peaceful');
      setEditorTags(entry.tags || []);
      setEditorImages(entry.images || []);
      setEditorFavorite(!!entry.favorite);
      setEditorContent(safeContent);
      if (syncState === 'synced') setSaveStatus('All changes saved.');
      navigate('editor');
      setTimeout(() => {
        if (editorRef.current) editorRef.current.innerHTML = safeContent;
      }, 0);
    };

    const openNewEntry = (promptTitle = '', customDate = null, initialMood = 'peaceful') => {
      if (!user) {
        if (promptTitle) setPendingPrompt(promptTitle);
        showToast(promptTitle ? 'Sign in to start writing this prompt.' : 'Sign in to start writing.');
        setAuthMode('login');
        navigate('auth');
        return;
      }
      if (isLocked) {
        if (promptTitle) setPendingPrompt(promptTitle);
        showToast('Unlock your diary first to start a new page.');
        navigate('dashboard');
        return;
      }
      const nowIso = customDate ? customDate.toISOString() : new Date().toISOString();
      const newEntry = {
        id: generateId(),
        title: promptTitle || '',
        content: '',
        mood: initialMood || 'peaceful',
        tags: [],
        favorite: false,
        images: [],
        createdAt: nowIso,
        updatedAt: nowIso
      };
      persistEntries([newEntry, ...entriesRef.current]);
      openEntry(newEntry);
    };

    useEffect(() => {
      if (!pendingPrompt || !user || isLocked || !entriesReady) return;
      const promptToOpen = pendingPrompt;
      setPendingPrompt('');
      openNewEntry(promptToOpen);
    }, [pendingPrompt, user, isLocked, entriesReady]);

    const saveCurrentEntry = useCallback((overrides = {}) => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      if (!activeEntryId) return;
      try {
        const updatedAt = new Date().toISOString();
        const nextEntries = entriesRef.current.map((e) => {
          if (e.id !== activeEntryId) return e;
          const rawContent = overrides.content !== undefined ? overrides.content : editorContent;
          return {
            ...e,
            title: overrides.title !== undefined ? overrides.title : editorTitle,
            content: sanitizeHtml(rawContent),
            mood: overrides.mood !== undefined ? overrides.mood : editorMood,
            tags: overrides.tags !== undefined ? overrides.tags : editorTags,
            images: overrides.images !== undefined ? overrides.images : editorImages,
            favorite: overrides.favorite !== undefined ? overrides.favorite : editorFavorite,
            updatedAt
          };
        });
        persistEntries(nextEntries);
      } catch {
        setSyncState('error');
        setSaveStatus('Unable to save — Retry');
      }
    }, [activeEntryId, editorTitle, editorContent, editorMood, editorTags, editorImages, editorFavorite, persistEntries]);

    const scheduleAutosave = useCallback((overrides = {}) => {
      setSyncState('saving');
      setSaveStatus('Saving...');
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(() => saveCurrentEntry(overrides), 550);
    }, [saveCurrentEntry]);

    const insertSpokenText = useCallback((rawText) => {
      const el = editorRef.current;
      if (!el) return;
      const cleanedRaw = (rawText || '').trim();
      if (!cleanedRaw) return;

      const now = Date.now();
      const normKey = cleanedRaw.toLowerCase();
      if (
        lastFinalRef.current.text === normKey &&
        now - lastFinalRef.current.time < 1200
      ) {
        return;
      }
      lastFinalRef.current = { text: normKey, time: now };

      const existingText = el.innerText || '';
      const formatted = formatSpokenText(cleanedRaw, voiceLang, existingText);
      if (!formatted) return;

      lastVoiceSnapshotRef.current = el.innerHTML;
      setCanUndoVoice(true);

      const frag = document.createDocumentFragment();
      const parts = formatted.split('\n');
      let lastNode = null;
      parts.forEach((part, idx) => {
        if (idx > 0) {
          const br = document.createElement('br');
          frag.appendChild(br);
          lastNode = br;
        }
        if (part.length > 0) {
          const tn = document.createTextNode(part);
          frag.appendChild(tn);
          lastNode = tn;
        }
      });

      const sel = window.getSelection();
      const isInsideEditor =
        sel &&
        sel.rangeCount > 0 &&
        el.contains(sel.anchorNode);

      if (isInsideEditor) {
        const range = sel.getRangeAt(0);
        range.deleteContents();
        range.insertNode(frag);
        if (lastNode) {
          range.setStartAfter(lastNode);
          range.collapse(true);
          sel.removeAllRanges();
          sel.addRange(range);
        }
      } else {
        el.appendChild(frag);
        if (lastNode && sel) {
          const range = document.createRange();
          range.setStartAfter(lastNode);
          range.collapse(true);
          sel.removeAllRanges();
          sel.addRange(range);
        }
      }

      const html = el.innerHTML;
      setEditorContent(html);
      scheduleAutosave({ content: html });
    }, [voiceLang, scheduleAutosave]);

    useEffect(() => {
      insertSpokenTextRef.current = insertSpokenText;
    }, [insertSpokenText]);

    const undoLastVoicePhrase = useCallback(() => {
      const el = editorRef.current;
      if (!el || lastVoiceSnapshotRef.current === null) return;
      const restored = lastVoiceSnapshotRef.current;
      lastVoiceSnapshotRef.current = null;
      setCanUndoVoice(false);
      el.innerHTML = restored;
      setEditorContent(restored);
      scheduleAutosave({ content: restored });
      showToast('Removed last spoken phrase.');
    }, [scheduleAutosave, showToast]);

    const startSpeechSession = useCallback((langToUse) => {
      const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognitionAPI) {
        setVoiceError('Voice journaling works best in Chrome, Safari, or Edge.');
        setIsVoiceStarting(false);
        setIsListening(false);
        return;
      }

      if (recognitionRef.current) {
        try {
          recognitionRef.current.onstart = null;
          recognitionRef.current.onend = null;
          recognitionRef.current.onerror = null;
          recognitionRef.current.onresult = null;
          recognitionRef.current.abort();
        } catch {}
        recognitionRef.current = null;
      }

      const sessionId = ++voiceSessionIdRef.current;
      const isAndroid = /Android/i.test(navigator.userAgent || '');

      const recognition = new SpeechRecognitionAPI();
      recognition.continuous = !isAndroid;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognition.lang = normalizeVoiceLang(langToUse);

      let finalizedCount = 0;

      recognition.onstart = () => {
        if (sessionId !== voiceSessionIdRef.current) return;
        setIsVoiceStarting(false);
        setIsListening(true);
        setVoiceError('');
      };

      recognition.onresult = (event) => {
        if (sessionId !== voiceSessionIdRef.current) return;
        let interim = '';
        let finalChunk = '';

        const startIdx = Math.max(event.resultIndex || 0, finalizedCount);
        for (let i = startIdx; i < event.results.length; i++) {
          const result = event.results[i];
          const text = result[0]?.transcript || '';
          if (result.isFinal) {
            finalChunk += (finalChunk ? ' ' : '') + text.trim();
            finalizedCount = i + 1;
          } else {
            interim += text;
          }
        }

        const cleanInterim = interim.trim();
        voiceInterimRef.current = cleanInterim;
        setVoiceInterim(cleanInterim);

        if (finalChunk.trim() && insertSpokenTextRef.current) {
          insertSpokenTextRef.current(finalChunk);
        }
      };

      recognition.onerror = (event) => {
        if (sessionId !== voiceSessionIdRef.current) return;
        const err = event.error;
        if (err === 'no-speech' || err === 'aborted') {
          return;
        }
        wantListeningRef.current = false;
        setIsVoiceStarting(false);
        setIsListening(false);
        voiceInterimRef.current = '';
        setVoiceInterim('');
        if (err === 'not-allowed' || err === 'service-not-allowed') {
          setVoiceError('Microphone access was blocked. Allow microphone permission in your browser bar and tap Speak again.');
        } else if (err === 'audio-capture') {
          setVoiceError('No microphone was detected on your device.');
        } else if (err === 'network') {
          setVoiceError('Voice typing needs an internet connection to transcribe speech.');
        } else {
          setVoiceError('Could not start voice typing. Please try tapping Speak again.');
        }
      };

      recognition.onend = () => {
        if (sessionId !== voiceSessionIdRef.current) return;

        if (voiceInterimRef.current && insertSpokenTextRef.current) {
          const leftover = voiceInterimRef.current;
          voiceInterimRef.current = '';
          setVoiceInterim('');
          insertSpokenTextRef.current(leftover);
        } else {
          voiceInterimRef.current = '';
          setVoiceInterim('');
        }

        if (wantListeningRef.current) {
          voiceRestartTimerRef.current = setTimeout(() => {
            if (!wantListeningRef.current || sessionId !== voiceSessionIdRef.current) return;
            if (startSpeechSessionRef.current) {
              startSpeechSessionRef.current(langToUse);
            }
          }, 120);
        } else {
          setIsVoiceStarting(false);
          setIsListening(false);
        }
      };

      recognitionRef.current = recognition;
      try {
        recognition.start();
      } catch {
        wantListeningRef.current = false;
        setIsVoiceStarting(false);
        setIsListening(false);
        setVoiceError('Could not start voice typing. Please try again.');
      }
    }, []);

    useEffect(() => {
      startSpeechSessionRef.current = startSpeechSession;
    }, [startSpeechSession]);

    const toggleVoiceRecording = useCallback(() => {
      if (isListening || isVoiceStarting || wantListeningRef.current) {
        stopVoiceRecording(true);
        return;
      }

      if (!voiceSupported) {
        showToast('Voice journaling works best in Chrome, Safari, or Edge.');
        return;
      }

      setVoiceError('');
      setIsVoiceStarting(true);
      wantListeningRef.current = true;
      startSpeechSession(voiceLang);
    }, [isListening, isVoiceStarting, voiceSupported, voiceLang, stopVoiceRecording, startSpeechSession, showToast]);

    const handleVoiceLangChange = useCallback((nextLang) => {
      const normalized = normalizeVoiceLang(nextLang);
      setVoiceLang(normalized);
      try { localStorage.setItem('dearie_voice_lang', normalized); } catch {}
      if (wantListeningRef.current) {
        stopVoiceRecording(true);
        setTimeout(() => {
          setIsVoiceStarting(true);
          wantListeningRef.current = true;
          startSpeechSession(normalized);
        }, 120);
      }
    }, [stopVoiceRecording, startSpeechSession]);

    const handleDeleteEntry = (id) => {
      if (!id) return;
      setConfirmState({
        isOpen: true,
        title: 'Delete this page?',
        message: 'This journal entry will be permanently removed from your diary.',
        confirmText: 'Delete page',
        onCancel: () => setConfirmState({ isOpen: false }),
        onConfirm: () => {
          stopVoiceRecording(false);
          if (saveTimerRef.current) {
            clearTimeout(saveTimerRef.current);
            saveTimerRef.current = null;
          }
          persistEntries(entriesRef.current.filter((e) => e.id !== id));
          setConfirmState({ isOpen: false });
          if (activeEntryId === id) setActiveEntryId(null);
          showToast('Page deleted.');
          navigate('journal');
        }
      });
    };

    const toggleFavoriteById = (id, e) => {
      if (e) e.stopPropagation();
      const nowIso = new Date().toISOString();
      persistEntries(
        entriesRef.current.map((item) =>
          item.id === id ? { ...item, favorite: !item.favorite, updatedAt: nowIso } : item
        )
      );
    };

    const handleExecCommand = (cmd, val = null) => {
      document.execCommand(cmd, false, val);
      if (editorRef.current) {
        const html = editorRef.current.innerHTML;
        setEditorContent(html);
        scheduleAutosave({ content: html });
      }
    };

    const handleEditorPaste = (e) => {
      e.preventDefault();
      const htmlData = e.clipboardData?.getData('text/html');
      const textData = e.clipboardData?.getData('text/plain') || '';
      if (htmlData) {
        const cleanHtml = sanitizeHtml(htmlData);
        if (cleanHtml) {
          document.execCommand('insertHTML', false, cleanHtml);
        }
      } else if (textData) {
        document.execCommand('insertText', false, textData);
      }
      if (editorRef.current) {
        const html = editorRef.current.innerHTML;
        setEditorContent(html);
        scheduleAutosave({ content: html });
      }
    };

    const handleImageUpload = async (e) => {
      const file = e.target.files?.[0];
      e.target.value = '';
      if (!file) return;

      try {
        const compressedSrc = await compressImageFile(file, 1200, 0.78);
        const next = [...editorImages, { id: generateId(), src: compressedSrc, name: file.name }];
        setEditorImages(next);
        saveCurrentEntry({ images: next });
        showToast('Photo optimized and added to your page.');
      } catch {
        showToast('Could not process that photo. Please try a JPG or PNG image.');
      }
    };

    const handleAddTag = (e) => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      const clean = tagInput.trim().toLowerCase().replace(/^#/, '');
      if (!clean || editorTags.includes(clean)) { setTagInput(''); return; }
      const next = [...editorTags, clean];
      setEditorTags(next);
      setTagInput('');
      saveCurrentEntry({ tags: next });
    };

    const handleExportJSON = () => {
      const backup = {
        exportedAt: new Date().toISOString(),
        entries,
        register: registerData
      };
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `dearie-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Journal & Register exported as JSON.');
    };

    // Safely validate, sanitize, and merge an imported dearie JSON backup
    const handleImportJSON = async (e) => {
      const file = e.target.files?.[0];
      e.target.value = '';
      if (!file || !user || isLocked) return;

      try {
        const text = await file.text();
        const parsed = JSON.parse(text);

        const rawEntries = Array.isArray(parsed)
          ? parsed
          : parsed && Array.isArray(parsed.entries)
            ? parsed.entries
            : null;
        const rawRegister =
          parsed && !Array.isArray(parsed) && parsed.register && typeof parsed.register === 'object'
            ? parsed.register
            : null;

        if (!rawEntries && !rawRegister) {
          showToast('Invalid backup file. Please choose a dearie JSON backup.');
          return;
        }

        const nowIso = new Date().toISOString();

        // Sanitize imported entries
        const existingEntryMap = new Map(entriesRef.current.map((en) => [en.id, en]));
        let addedEntries = 0;
        let updatedEntries = 0;

        (rawEntries || []).forEach((item) => {
          if (!item || typeof item !== 'object') return;
          const id = typeof item.id === 'string' && item.id.trim() ? item.id.trim() : generateId();
          const cleanEntry = {
            id,
            title: typeof item.title === 'string' ? item.title.slice(0, 300) : '',
            content: sanitizeHtml(typeof item.content === 'string' ? item.content : ''),
            mood: typeof item.mood === 'string' ? item.mood : 'peaceful',
            tags: Array.isArray(item.tags)
              ? item.tags.filter((t) => typeof t === 'string').slice(0, 20)
              : [],
            favorite: !!item.favorite,
            images: Array.isArray(item.images)
              ? item.images.filter((im) => im && typeof im.src === 'string' && im.src.startsWith('data:image/'))
              : [],
            createdAt:
              typeof item.createdAt === 'string' && !Number.isNaN(Date.parse(item.createdAt))
                ? item.createdAt
                : nowIso,
            updatedAt:
              typeof item.updatedAt === 'string' && !Number.isNaN(Date.parse(item.updatedAt))
                ? item.updatedAt
                : nowIso
          };

          const prev = existingEntryMap.get(id);
          if (!prev) {
            existingEntryMap.set(id, cleanEntry);
            addedEntries += 1;
          } else if (toMs(cleanEntry.updatedAt) > toMs(prev.updatedAt || prev.createdAt)) {
            existingEntryMap.set(id, cleanEntry);
            updatedEntries += 1;
          }
        });

        const mergedEntries = Array.from(existingEntryMap.values()).sort(
          (a, b) => toMs(b.createdAt) - toMs(a.createdAt)
        );

        // Sanitize imported register items
        const existingRegMap = new Map((registerDataRef.current.items || []).map((it) => [it.id, it]));
        let addedRegister = 0;

        (rawRegister?.items || []).forEach((item) => {
          if (!item || typeof item !== 'object') return;
          const amount = Number(item.amount);
          if (!Number.isFinite(amount) || amount <= 0) return;
          const id =
            typeof item.id === 'string' && item.id.trim()
              ? item.id.trim()
              : `reg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
          const cleanItem = {
            id,
            type: item.type === 'income' ? 'income' : 'expense',
            title: typeof item.title === 'string' ? item.title.trim().slice(0, 140) : 'Untitled',
            amount: Math.round(amount * 100) / 100,
            category: typeof item.category === 'string' ? item.category : 'other',
            date:
              typeof item.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(item.date)
                ? item.date
                : nowIso.slice(0, 10),
            createdAt: typeof item.createdAt === 'string' ? item.createdAt : nowIso,
            updatedAt: typeof item.updatedAt === 'string' ? item.updatedAt : nowIso
          };

          if (!existingRegMap.has(id)) {
            existingRegMap.set(id, cleanItem);
            addedRegister += 1;
          }
        });

        const mergedRegister = normalizeRegister({
          currency: registerDataRef.current.currency || rawRegister?.currency || 'Rs.',
          monthlyBudget:
            registerDataRef.current.monthlyBudget > 0
              ? registerDataRef.current.monthlyBudget
              : Number(rawRegister?.monthlyBudget) || 0,
          items: Array.from(existingRegMap.values()).sort((a, b) => {
            const dCmp = (b.date || '').localeCompare(a.date || '');
            if (dCmp !== 0) return dCmp;
            return toMs(b.createdAt) - toMs(a.createdAt);
          })
        });

        if (addedEntries === 0 && updatedEntries === 0 && addedRegister === 0) {
          showToast('Backup is already up to date — no new items found.');
          return;
        }

        persistVault(mergedEntries, mergedRegister);

        const parts = [];
        if (addedEntries > 0) parts.push(`${addedEntries} ${addedEntries === 1 ? 'entry' : 'entries'}`);
        if (updatedEntries > 0) parts.push(`${updatedEntries} updated`);
        if (addedRegister > 0) parts.push(`${addedRegister} register ${addedRegister === 1 ? 'item' : 'items'}`);
        showToast(`Imported ${parts.join(', ')}!`);
      } catch {
        showToast('Could not read that JSON file. Make sure it is a valid dearie backup.');
      }
    };

    const handleExportPDF = () => window.print();

    const ctx = {
      darkMode,
      toggleTheme,
      showToast,
      user,
      entries,
      filteredEntries,
      registerData,
      persistRegister,
      journalTab,
      setJournalTab,
      activeEntry,
      activeEntryId,
      writingStreak,
      randomMemory,
      moodCounts,
      promptIndex,
      setPromptIndex,
      isInstalled,
      handleInstallClick,
      openNewEntry,
      openEntry,
      toggleFavoriteById,
      navigate,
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
      handleAuthSubmit,
      unlockPassword,
      setUnlockPassword,
      showUnlockPassword,
      setShowUnlockPassword,
      unlockError,
      setUnlockError,
      handleUnlockSubmit,
      handleLogout,
      handleNameChange,
      settingsUsername,
      setSettingsUsername,
      settingsUsernameMsg,
      setSettingsUsernameMsg,
      settingsUsernameStatus,
      handleChangeUsername,
      handleExportJSON,
      handleImportJSON,
      handleExportPDF,
      handleDeleteAccount,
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
      undoLastVoicePhrase
    };

    const renderNavbar = () => (
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/85 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <DearieLogo onClick={() => navigate(user ? 'dashboard' : 'home')} />

          <nav
            aria-label="Main navigation"
            className="hidden md:flex items-center gap-1 p-1 rounded-full border border-[var(--border)] bg-[var(--surface)]/70 text-sm text-[var(--text-muted)]"
          >
            {[
              { id: 'home', label: 'Home' },
              { id: 'about', label: 'About' },
              { id: 'features', label: 'Features' },
              { id: 'moodjar', label: 'Mood Jar' },
              { id: 'prompts', label: 'Prompts' },
              { id: 'manual', label: 'Manual' },
              ...(user
                ? [
                    { id: 'dashboard', label: 'Dashboard' },
                    { id: 'journal', label: 'Journal' }
                  ]
                : [])
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`px-3.5 py-1.5 rounded-full transition-colors whitespace-nowrap ${
                  page === item.id
                    ? 'bg-[var(--surface-alt)] text-[var(--text)] font-medium'
                    : 'hover:text-[var(--text)] hover:bg-[var(--surface-alt)]/50'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-alt)] transition shrink-0"
              aria-label="Toggle theme"
            >
              <Icon name={darkMode ? 'Sun' : 'Moon'} size={15} />
            </button>

            {user ? (
              <button
                type="button"
                onClick={() => navigate('settings')}
                className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-full border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-alt)] transition shrink-0"
                aria-label="Settings"
                title="Settings"
              >
                <Icon name="Settings" size={15} />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => { setAuthMode('login'); navigate('auth'); }}
                className="hidden sm:inline-flex px-4 py-2 text-sm text-[var(--text-muted)] hover:text-[var(--text)] transition"
              >
                Log in
              </button>
            )}

            <button
              type="button"
              onClick={() => (user ? openNewEntry() : (setAuthMode('signup'), navigate('auth')))}
              className="hidden sm:inline-flex px-5 py-2 rounded-full bg-[var(--text)] text-[var(--bg)] text-sm font-medium hover:opacity-90 transition"
            >
              Start writing
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-full text-[var(--text)]"
              aria-label="Toggle menu"
            >
              <Icon name={mobileMenuOpen ? 'X' : 'Menu'} size={20} />
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[var(--border)] bg-[var(--surface)] px-5 py-4 space-y-3 text-sm">
            <button type="button" onClick={() => navigate('home')} className="block w-full text-left py-1.5">Home</button>
            <button type="button" onClick={() => navigate('about')} className="block w-full text-left py-1.5">About</button>
            <button type="button" onClick={() => navigate('features')} className="block w-full text-left py-1.5">Features</button>
            <button type="button" onClick={() => navigate('moodjar')} className="block w-full text-left py-1.5">Mood Jar</button>
            <button type="button" onClick={() => navigate('prompts')} className="block w-full text-left py-1.5">Prompts</button>
            <button type="button" onClick={() => navigate('manual')} className="block w-full text-left py-1.5">Manual</button>
            {user ? (
              <>
                <button type="button" onClick={() => navigate('dashboard')} className="block w-full text-left py-1.5">Dashboard</button>
                <button type="button" onClick={() => navigate('journal')} className="block w-full text-left py-1.5">Journal</button>
                <button type="button" onClick={() => navigate('settings')} className="block w-full text-left py-1.5">Settings</button>
              </>
            ) : (
              <button type="button" onClick={() => { setAuthMode('login'); navigate('auth'); }} className="block w-full text-left py-1.5">Log in</button>
            )}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                if (user) openNewEntry();
                else { setAuthMode('signup'); navigate('auth'); }
              }}
              className="sm:hidden w-full mt-2 px-5 py-2.5 rounded-full bg-[var(--text)] text-[var(--bg)] text-sm font-medium text-center hover:opacity-90 transition"
            >
              Start writing
            </button>
          </div>
        )}
      </header>
    );

    const renderFooter = () => (
      <div className="mt-auto">
        {FooterWordmark && <FooterWordmark darkMode={darkMode} />}
        <footer className="relative z-10 border-t border-[var(--border)] bg-[var(--surface)]/50">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-12 grid grid-cols-2 lg:grid-cols-4 gap-8 text-sm">
            <div className="col-span-2 sm:col-span-1 space-y-3">
              <DearieLogo size="md" onClick={() => navigate('home')} />
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">A little space for your everything.</p>

              <button
                type="button"
                onClick={() =>
                  showToast(
                    isOnline
                      ? 'All systems operational · Encrypted cloud sync active.'
                      : 'You are offline · Your entries are still safely cached locally.'
                  )
                }
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)]/80 hover:bg-[var(--surface-alt)] text-[11px] text-[var(--text-muted)] hover:text-[var(--text)] transition"
                title={isOnline ? 'Encrypted cloud sync is online' : 'Offline mode active'}
              >
                <span className="relative flex h-2 w-2 shrink-0">
                  <span
                    className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
                    style={{
                      backgroundColor: isOnline
                        ? darkMode
                          ? '#A7F3D0'
                          : '#34D399'
                        : '#FFC48C'
                    }}
                  />
                  <span
                    className="relative inline-flex rounded-full h-2 w-2"
                    style={{
                      backgroundColor: isOnline
                        ? darkMode
                          ? '#A7F3D0'
                          : '#10B981'
                        : '#F59E0B',
                      boxShadow: isOnline
                        ? darkMode
                          ? '0 0 8px rgba(167, 243, 208, 0.75)'
                          : '0 0 6px rgba(16, 185, 129, 0.45)'
                        : '0 0 6px rgba(245, 158, 11, 0.45)'
                    }}
                  />
                </span>
                <span>{isOnline ? 'All systems operational' : 'Offline · Local mode'}</span>
              </button>
            </div>
            <div className="space-y-2.5">
              <h4 className="font-serif text-[var(--text)]">Explore</h4>
              <div className="flex flex-col items-start gap-1.5 text-xs text-[var(--text-muted)]">
                <button type="button" onClick={() => navigate('about')} className="hover:text-[var(--text)]">About</button>
                <button type="button" onClick={() => navigate('features')} className="hover:text-[var(--text)]">Features</button>
                <button type="button" onClick={() => navigate('moodjar')} className="hover:text-[var(--text)]">Mood Jar</button>
                <button type="button" onClick={() => navigate(user ? 'journal' : 'auth')} className="hover:text-[var(--text)]">Journal</button>
              </div>
            </div>
            <div className="space-y-2.5">
              <h4 className="font-serif text-[var(--text)]">Resources</h4>
              <div className="flex flex-col items-start gap-1.5 text-xs text-[var(--text-muted)]">
                <button type="button" onClick={() => navigate('prompts')} className="hover:text-[var(--text)]">Writing prompts</button>
                <button type="button" onClick={() => navigate('manual')} className="hover:text-[var(--text)]">User manual</button>
                <button type="button" onClick={() => navigate('changelog')} className="hover:text-[var(--text)]">Changelog</button>
                <button type="button" onClick={() => navigate('brandkit')} className="hover:text-[var(--text)]">Brand kit</button>
              </div>
            </div>
            <div className="space-y-2.5">
              <h4 className="font-serif text-[var(--text)]">Legal</h4>
              <div className="flex flex-col items-start gap-1.5 text-xs text-[var(--text-muted)]">
                <button type="button" onClick={() => navigate('privacy')} className="hover:text-[var(--text)]">Privacy Policy</button>
                <button type="button" onClick={() => navigate('terms')} className="hover:text-[var(--text)]">Terms of Service</button>
                <button type="button" onClick={() => navigate('credits')} className="hover:text-[var(--text)]">Credits &amp; Notice</button>
              </div>
            </div>
          </div>
          <div className="border-t border-[var(--border)]/60 py-5 px-5 sm:px-8 text-center text-xs text-[var(--text-muted)]">
            Made with love, for all your little moments. ♡ · © {new Date().getFullYear()} dearie
          </div>
        </footer>
      </div>
    );

    const renderProtected = (view) => {
      if (!user) return renderAuth(ctx);
      if (isLocked) return renderUnlock(ctx);
      return view(ctx);
    };

    const renderContent = () => {
      switch (page) {
        case 'about': return renderAbout();
        case 'features': return renderFeatures();
        case 'moodjar': return renderMoodJar ? renderMoodJar(ctx) : renderHome(ctx);
        case 'auth': return renderAuth(ctx);
        case 'dashboard': return renderProtected(renderDashboard);
        case 'journal': return renderProtected(renderJournal);
        case 'editor': return renderProtected(renderEditor);
        case 'prompts': return renderPrompts(ctx);
        case 'manual': return renderManual(ctx);
        case 'changelog': return renderChangelog(ctx);
        case 'brandkit': return renderBrandKit(ctx);
        case 'settings': return renderProtected(renderSettings);
        case 'privacy': return renderLegal('privacy');
        case 'terms': return renderLegal('terms');
        case 'credits': return renderCredits();
        case 'home':
        default: return renderHome(ctx);
      }
    };

    const showMobileBottomNav = !!(user && !isLocked && page !== 'editor');

    const renderMobileBottomNav = () => (
      <nav
        aria-label="Mobile navigation"
        className="mobile-bottom-nav md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-lg px-2 pt-1.5 no-print"
      >
        <div className="max-w-md mx-auto grid grid-cols-5 items-center">
          {[
            { id: 'dashboard', label: 'Home', icon: 'Home' },
            { id: 'journal', label: 'Journal', icon: 'BookOpen' }
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.id)}
              className={`flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl text-[10px] font-medium transition ${
                page === item.id ? 'text-[var(--text)]' : 'text-[var(--text-muted)]'
              }`}
            >
              <Icon name={item.icon} size={18} />
              <span>{item.label}</span>
            </button>
          ))}

          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => openNewEntry()}
              aria-label="Write new entry"
              className="w-11 h-11 rounded-full bg-[var(--text)] text-[var(--bg)] flex items-center justify-center shadow-md"
            >
              <Icon name="Plus" size={20} />
            </button>
          </div>

          {[
            { id: 'moodjar', label: 'Mood Jar', icon: 'Sparkles' },
            { id: 'settings', label: 'Settings', icon: 'Settings' }
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.id)}
              className={`flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl text-[10px] font-medium transition ${
                page === item.id ? 'text-[var(--text)]' : 'text-[var(--text-muted)]'
              }`}
            >
              <Icon name={item.icon} size={18} />
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </nav>
    );

    return (
      <div
        className={`min-h-screen flex flex-col transition-colors duration-300 ${darkMode ? 'dark-theme dark' : 'light-theme'} ${showMobileBottomNav ? 'mobile-has-bottom-nav' : ''}`}
        style={{ backgroundColor: 'var(--bg)', color: 'var(--text)', fontFamily: "'DM Sans', sans-serif" }}
      >
        {renderNavbar()}
        {page !== 'home' && page !== 'editor' && (
          <div className="max-w-6xl w-full mx-auto px-5 sm:px-8 pt-6 no-print">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="inline-flex items-center gap-1.5 text-sm text-[var(--text-muted)] hover:text-[var(--text)] transition"
              aria-label="Back to home"
            >
              <Icon name="ArrowLeft" size={15} />
              <span>Back to home</span>
            </button>
          </div>
        )}
        <main className="flex-1">
          <div key={page} className="page-enter">
            {renderContent()}
          </div>
        </main>
        {page !== 'editor' && renderFooter()}
        {showMobileBottomNav && renderMobileBottomNav()}
        <ConfirmModal {...confirmState} />
        <Toast toast={toast} />
      </div>
    );
  }

  const root = ReactDOM.createRoot(document.getElementById('root'));
  root.render(<App />);
})();
