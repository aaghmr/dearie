import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Feather,
  Search,
  Plus,
  Calendar as CalendarIcon,
  Sparkles,
  Sun,
  Moon,
  LogOut,
  Settings,
  Trash2,
  Star,
  Image as ImageIcon,
  Bold,
  Italic,
  Heading2,
  List,
  ListOrdered,
  Quote,
  ArrowLeft,
  Check,
  Grid,
  AlignLeft,
  Menu,
  X,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  FileJson,
  Printer,
  Eye,
  EyeOff,
  Lock,
  ChevronDown
} from 'lucide-react';
import {
  STORAGE_KEYS,
  MOODS,
  WRITING_PROMPTS,
  DEMO_ENTRIES,
  generateId,
  stripHtml,
  countWords,
  formatDateLong,
  formatDateShort,
  getTimeGreeting,
  calculateStreak,
  getMoodObj
} from './utils/constants.js';
import MoodJar, { MoodIcon } from './components/MoodJar.jsx';

// Iconic 3-loop sprout / leaf crest logo (consistent across app & favicon)
const DearieLogo = ({ size = 'md', onClick, className = '' }) => {
  const textSizes = { sm: 'text-xl', md: 'text-2xl', lg: 'text-3xl', xl: 'text-5xl' };
  const iconSizes = { sm: 20, md: 24, lg: 28, xl: 38 };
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
        className="transition-transform duration-300 group-hover:-rotate-3 shrink-0"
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fadeIn">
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
              danger ? 'bg-[#B56E68] text-white hover:bg-[#9E5B55]' : 'bg-[var(--accent)] text-[var(--text)] hover:opacity-90'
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
      <Check size={15} className="text-[#CCD4C5]" />
      <span>{toast}</span>
    </div>
  );
};

const JournalCalendar = ({ entries, onSelectEntry, onSelectDate, compact = false }) => {
  const [viewDate, setViewDate] = useState(new Date());
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const entriesByDay = useMemo(() => {
    const map = {};
    entries.forEach((entry) => {
      const d = new Date(entry.createdAt);
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      if (!map[key]) map[key] = [];
      map[key].push(entry);
    });
    return map;
  }, [entries]);

  const monthLabel = viewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const dayNames = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  const today = new Date();

  return (
    <div className={`rounded-2xl border border-[var(--border)] bg-[var(--surface)] ${compact ? 'p-4' : 'p-6'}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className={`font-serif text-[var(--text)] ${compact ? 'text-base' : 'text-xl'}`}>{monthLabel}</h3>
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => setViewDate(new Date(year, month - 1, 1))} className="p-1.5 rounded-full hover:bg-[var(--surface-alt)] text-[var(--text-muted)] transition" aria-label="Previous month">
            <ChevronLeft size={16} />
          </button>
          <button type="button" onClick={() => setViewDate(new Date(year, month + 1, 1))} className="p-1.5 rounded-full hover:bg-[var(--surface-alt)] text-[var(--text-muted)] transition" aria-label="Next month">
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center mb-2">
        {dayNames.map((n, i) => (
          <div key={i} className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] font-medium py-1">{n}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((day, idx) => {
          if (!day) return <div key={idx} />;
          const key = `${year}-${month}-${day}`;
          const dayEntries = entriesByDay[key] || [];
          const isToday = today.getFullYear() === year && today.getMonth() === month && today.getDate() === day;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => (dayEntries.length > 0 ? onSelectEntry(dayEntries[0]) : onSelectDate && onSelectDate(new Date(year, month, day)))}
              className={`relative aspect-square rounded-xl flex flex-col items-center justify-center text-xs transition ${
                isToday ? 'border border-[#DDBBB7] font-semibold text-[var(--text)]' : 'text-[var(--text-muted)] hover:bg-[var(--surface-alt)]'
              } ${dayEntries.length > 0 ? 'bg-[#E8CFCA]/45 dark:bg-[#6E4C47]/40 text-[var(--text)] font-medium' : ''}`}
            >
              <span>{day}</span>
              {dayEntries.length > 0 && <span className="w-1 h-1 rounded-full bg-[#806E63] dark:bg-[#DDBBB7] mt-0.5" />}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default function App() {
  const [darkMode, setDarkMode] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.THEME);
      return saved ? saved === 'dark' : true;
    } catch {
      return true;
    }
  });

  const [page, setPage] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [entries, setEntries] = useState([]);
  const [activeEntryId, setActiveEntryId] = useState(null);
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

  const [searchQuery, setSearchQuery] = useState('');
  const [filterMood, setFilterMood] = useState('all');
  const [filterFavorites, setFilterFavorites] = useState(false);
  const [sortBy, setSortBy] = useState('newest');
  const [viewMode, setViewMode] = useState('grid');
  const [promptIndex, setPromptIndex] = useState(() => Math.floor(Math.random() * WRITING_PROMPTS.length));
  const [toast, setToast] = useState(null);
  const [confirmState, setConfirmState] = useState({ isOpen: false });

  const [authMode, setAuthMode] = useState('login');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authMessage, setAuthMessage] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, darkMode ? 'dark' : 'light');
    } catch {}
  }, [darkMode]);

  const toggleTheme = useCallback(() => {
    document.documentElement.classList.add('theme-transitioning');
    setDarkMode((prev) => !prev);
    window.setTimeout(() => {
      document.documentElement.classList.remove('theme-transitioning');
    }, 320);
  }, []);

  // Subtle scroll-reveal observer for homepage sections
  useEffect(() => {
    if (page !== 'home') return;
    const targets = document.querySelectorAll('.reveal');
    if (!targets.length) return;
    const observer = new IntersectionObserver(
      (entriesObs) => {
        entriesObs.forEach((item) => {
          if (item.isIntersecting) {
            item.target.classList.add('is-visible');
            observer.unobserve(item.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [page]);

  // Load entries
  useEffect(() => {
    if (!user) {
      setEntries([]);
      return;
    }
    try {
      const key = `${STORAGE_KEYS.ENTRIES_PREFIX}${user.email}`;
      const raw = localStorage.getItem(key);
      if (raw) {
        setEntries(JSON.parse(raw));
      } else {
        setEntries(DEMO_ENTRIES);
        localStorage.setItem(key, JSON.stringify(DEMO_ENTRIES));
      }
    } catch {
      setEntries(DEMO_ENTRIES);
    }
  }, [user]);

  const persistEntries = useCallback(
    (updated) => {
      setEntries(updated);
      if (!user) return;
      try {
        localStorage.setItem(`${STORAGE_KEYS.ENTRIES_PREFIX}${user.email}`, JSON.stringify(updated));
      } catch {}
    },
    [user]
  );

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  const navigate = (target) => {
    setPage(target);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeEntry = useMemo(() => entries.find((e) => e.id === activeEntryId) || null, [entries, activeEntryId]);
  const writingStreak = useMemo(() => calculateStreak(entries), [entries]);
  const randomMemory = useMemo(() => (entries.length ? entries[Math.floor(Math.random() * entries.length)] : null), [entries.length]);

  const moodCounts = useMemo(() => {
    const counts = {};
    entries.forEach((e) => {
      if (e.mood) counts[e.mood] = (counts[e.mood] || 0) + 1;
    });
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

  const handleAuthSubmit = (e) => {
    e.preventDefault();
    setAuthMessage('');
    const email = authEmail.trim().toLowerCase();
    if (!email) return;
    try {
      const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
      if (authMode === 'signup') {
        if (users.some((u) => u.email === email)) {
          setAuthMessage('An account with this username/email already exists.');
          return;
        }
        const newUser = { name: authName.trim() || email.split('@')[0], email, password: authPassword };
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify([...users, newUser]));
        localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify({ name: newUser.name, email: newUser.email }));
        setUser({ name: newUser.name, email: newUser.email });
        showToast(`Welcome to dearie, ${newUser.name}!`);
        navigate('dashboard');
      } else {
        const found = users.find((u) => u.email === email && u.password === authPassword);
        if (!found && users.length > 0) {
          setAuthMessage('Incorrect credentials. Please try again.');
          return;
        }
        const activeUser = found ? { name: found.name, email: found.email } : { name: email.split('@')[0], email };
        localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(activeUser));
        setUser(activeUser);
        navigate('dashboard');
      }
    } catch {
      setAuthMessage('Unable to access local storage.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    setUser(null);
    setActiveEntryId(null);
    showToast('You have been logged out.');
    navigate('home');
  };

  const openEntry = (entry) => {
    setActiveEntryId(entry.id);
    setEditorTitle(entry.title || '');
    setEditorMood(entry.mood || 'peaceful');
    setEditorTags(entry.tags || []);
    setEditorImages(entry.images || []);
    setEditorFavorite(!!entry.favorite);
    setEditorContent(entry.content || '');
    setSaveStatus('All changes saved.');
    navigate('editor');
    setTimeout(() => {
      if (editorRef.current) editorRef.current.innerHTML = entry.content || '';
    }, 0);
  };

  const openNewEntry = (promptTitle = '', customDate = null, initialMood = 'peaceful') => {
    const nowIso = customDate ? customDate.toISOString() : new Date().toISOString();
    const newEntry = {
      id: generateId(),
      title: promptTitle || '',
      content: '',
      mood: initialMood,
      tags: [],
      favorite: false,
      images: [],
      createdAt: nowIso,
      updatedAt: nowIso
    };
    persistEntries([newEntry, ...entries]);
    openEntry(newEntry);
  };

  const saveCurrentEntry = useCallback(
    (overrides = {}) => {
      if (!activeEntryId) return;
      const updatedAt = new Date().toISOString();
      const nextEntries = entries.map((e) =>
        e.id !== activeEntryId
          ? e
          : {
              ...e,
              title: overrides.title !== undefined ? overrides.title : editorTitle,
              content: overrides.content !== undefined ? overrides.content : editorContent,
              mood: overrides.mood !== undefined ? overrides.mood : editorMood,
              tags: overrides.tags !== undefined ? overrides.tags : editorTags,
              images: overrides.images !== undefined ? overrides.images : editorImages,
              favorite: overrides.favorite !== undefined ? overrides.favorite : editorFavorite,
              updatedAt
            }
      );
      persistEntries(nextEntries);
      setSaveStatus('All changes saved.');
    },
    [activeEntryId, entries, editorTitle, editorContent, editorMood, editorTags, editorImages, editorFavorite, persistEntries]
  );

  const scheduleAutosave = (overrides = {}) => {
    setSaveStatus('Saving...');
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => saveCurrentEntry(overrides), 550);
  };

  const handleDeleteEntry = (id) => {
    setConfirmState({
      isOpen: true,
      title: 'Delete this page?',
      message: 'This journal entry will be permanently removed from your diary.',
      confirmText: 'Delete page',
      onCancel: () => setConfirmState({ isOpen: false }),
      onConfirm: () => {
        persistEntries(entries.filter((e) => e.id !== id));
        setConfirmState({ isOpen: false });
        if (activeEntryId === id) setActiveEntryId(null);
        showToast('Page deleted.');
        navigate('journal');
      }
    });
  };

  const toggleFavoriteById = (id, e) => {
    if (e) e.stopPropagation();
    persistEntries(entries.map((item) => (item.id === id ? { ...item, favorite: !item.favorite } : item)));
  };

  const handleExecCommand = (cmd, val = null) => {
    document.execCommand(cmd, false, val);
    if (editorRef.current) {
      const html = editorRef.current.innerHTML;
      setEditorContent(html);
      scheduleAutosave({ content: html });
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const next = [...editorImages, { id: generateId(), src: reader.result, name: file.name }];
      setEditorImages(next);
      saveCurrentEntry({ images: next });
      showToast('Photo added to your page.');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleAddTag = (e) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const clean = tagInput.trim().toLowerCase().replace(/^#/, '');
    if (!clean || editorTags.includes(clean)) {
      setTagInput('');
      return;
    }
    const next = [...editorTags, clean];
    setEditorTags(next);
    setTagInput('');
    saveCurrentEntry({ tags: next });
  };

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(entries, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dearie-journal-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Journal exported as JSON.');
  };

  const renderNavbar = () => (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/85 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
        <DearieLogo onClick={() => navigate(user ? 'dashboard' : 'home')} />

        <nav className="hidden md:flex items-center gap-1 p-1 rounded-full border border-[var(--border)] bg-[var(--surface)]/80 text-xs text-[var(--text-muted)]">
          {['home', 'about', 'features', 'prompts'].map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => navigate(item)}
              className={`px-3.5 py-1.5 rounded-full capitalize transition ${
                page === item ? 'bg-[var(--surface-alt)] text-[var(--text)] font-medium' : 'hover:text-[var(--text)]'
              }`}
            >
              {item}
            </button>
          ))}
          {user && (
            <>
              <button
                type="button"
                onClick={() => navigate('dashboard')}
                className={`px-3.5 py-1.5 rounded-full transition ${
                  page === 'dashboard' ? 'bg-[var(--surface-alt)] text-[var(--text)] font-medium' : 'hover:text-[var(--text)]'
                }`}
              >
                Dashboard
              </button>
              <button
                type="button"
                onClick={() => navigate('journal')}
                className={`px-3.5 py-1.5 rounded-full transition ${
                  page === 'journal' ? 'bg-[var(--surface-alt)] text-[var(--text)] font-medium' : 'hover:text-[var(--text)]'
                }`}
              >
                Journal
              </button>
            </>
          )}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={toggleTheme}
            className="w-9 h-9 inline-flex items-center justify-center rounded-full border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-alt)] transition"
            aria-label="Toggle theme"
          >
            {darkMode ? <Sun size={15} /> : <Moon size={15} />}
          </button>

          {user ? (
            <button
              type="button"
              onClick={() => navigate('settings')}
              className="hidden sm:inline-flex w-9 h-9 items-center justify-center rounded-full border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-alt)] transition"
              aria-label="Settings"
            >
              <Settings size={15} />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setAuthMode('login');
                navigate('auth');
              }}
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
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[var(--border)] bg-[var(--surface)] px-5 py-4 space-y-2 text-sm">
          <button type="button" onClick={() => navigate('home')} className="block w-full text-left py-1.5">Home</button>
          <button type="button" onClick={() => navigate('about')} className="block w-full text-left py-1.5">About</button>
          <button type="button" onClick={() => navigate('features')} className="block w-full text-left py-1.5">Features</button>
          <button type="button" onClick={() => navigate('prompts')} className="block w-full text-left py-1.5">Prompts</button>
          {user ? (
            <>
              <button type="button" onClick={() => navigate('dashboard')} className="block w-full text-left py-1.5">Dashboard</button>
              <button type="button" onClick={() => navigate('journal')} className="block w-full text-left py-1.5">Journal</button>
              <button type="button" onClick={() => navigate('settings')} className="block w-full text-left py-1.5">Settings</button>
            </>
          ) : (
            <button type="button" onClick={() => { setAuthMode('login'); navigate('auth'); }} className="block w-full text-left py-1.5">Log in</button>
          )}
        </div>
      )}
    </header>
  );

  const renderFooter = () => (
    <footer className="border-t border-[var(--border)] bg-[var(--surface)]/50 mt-auto">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-sm">
        <div className="space-y-3">
          <DearieLogo size="md" onClick={() => navigate('home')} />
          <p className="text-xs text-[var(--text-muted)] leading-relaxed">A little space for your everything.</p>
        </div>
        <div className="space-y-2.5">
          <h4 className="font-serif text-[var(--text)]">Explore</h4>
          <div className="flex flex-col items-start gap-1.5 text-xs text-[var(--text-muted)]">
            <button type="button" onClick={() => navigate('home')} className="hover:text-[var(--text)]">Home</button>
            <button type="button" onClick={() => navigate('about')} className="hover:text-[var(--text)]">About</button>
            <button type="button" onClick={() => navigate('features')} className="hover:text-[var(--text)]">Features</button>
          </div>
        </div>
        <div className="space-y-2.5">
          <h4 className="font-serif text-[var(--text)]">Resources</h4>
          <div className="flex flex-col items-start gap-1.5 text-xs text-[var(--text-muted)]">
            <button type="button" onClick={() => navigate('prompts')} className="hover:text-[var(--text)]">Writing prompts</button>
            <button type="button" onClick={() => navigate(user ? 'journal' : 'auth')} className="hover:text-[var(--text)]">Journal</button>
          </div>
        </div>
        <div className="space-y-2.5">
          <h4 className="font-serif text-[var(--text)]">Legal</h4>
          <div className="flex flex-col items-start gap-1.5 text-xs text-[var(--text-muted)]">
            <button type="button" onClick={() => navigate('privacy')} className="hover:text-[var(--text)]">Privacy Policy</button>
            <button type="button" onClick={() => navigate('terms')} className="hover:text-[var(--text)]">Terms of Service</button>
          </div>
        </div>
      </div>
      <div className="border-t border-[var(--border)]/60 py-5 px-5 sm:px-8 text-center text-xs text-[var(--text-muted)]">
        Made with love, for all your little moments. · © {new Date().getFullYear()} dearie
      </div>
    </footer>
  );

  const renderHome = () => {
    const faqs = [
      { q: 'Is dearie really private?', a: 'Yes. Your diary entries are designed to stay completely yours—no public feeds, no algorithms, no one peeking.' },
      { q: 'Can I write on my phone and laptop?', a: 'Yes! dearie works beautifully on any screen size and can be installed to your home screen as an app.' },
      { q: 'Can I export my memories?', a: 'Anytime. Download your entire journal as JSON or save it as a print-ready PDF from Settings.' }
    ];

    return (
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-12 sm:py-20 space-y-24">
        {/* Split Hero with Interactive Mood Jar */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center page-enter">
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] text-xs text-[var(--text-muted)]">
              <Sparkles size={13} /> A little space for your everything.
            </span>
            <h1 className="font-serif text-4xl sm:text-6xl leading-[1.08] tracking-tight text-[var(--text)]">
              Dearie, how was your day?
            </h1>
            <p className="text-base sm:text-lg text-[var(--text-muted)] leading-relaxed max-w-xl">
              A quiet, end-to-end encrypted digital diary for your thoughts, feelings, and everyday moments you never want to forget.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => (user ? openNewEntry() : (setAuthMode('signup'), navigate('auth')))}
                className="px-7 py-3.5 rounded-full bg-[var(--text)] text-[var(--bg)] text-sm font-medium hover:opacity-90 transition shadow-sm"
              >
                Start your journal
              </button>
              <button
                type="button"
                onClick={() => navigate('about')}
                className="px-5 py-3.5 rounded-full border border-[var(--border)] text-sm text-[var(--text-muted)] hover:text-[var(--text)] transition"
              >
                Discover dearie
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <MoodJar
              darkMode={darkMode}
              onWriteWithMood={(moodId) => (user ? openNewEntry('', null, moodId) : (setAuthMode('signup'), navigate('auth')))}
            />
          </div>
        </section>

        {/* Bento Feature Cards */}
        <section className="space-y-8">
          <div className="text-center space-y-2 reveal">
            <p className="text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">Made for daily reflection</p>
            <h2 className="font-serif text-3xl sm:text-5xl text-[var(--text)]">Every page, a cozy corner.</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              { icon: Feather, title: 'Calm rich-text editor', desc: 'Format with headings, quotes, lists, and photos with effortless autosave.', delay: 'reveal-delay-1' },
              { icon: CalendarIcon, title: 'Month at a glance', desc: 'See every day you wrote on an interactive calendar and revisit old memories.', delay: 'reveal-delay-2' },
              { icon: Lock, title: 'Only yours', desc: 'No noisy feeds, no followers. Just a quiet private diary built for honesty.', delay: 'reveal-delay-3' }
            ].map((card, i) => (
              <div key={i} className={`reveal ${card.delay} rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-7 space-y-4`}>
                <div className="w-11 h-11 rounded-2xl bg-[var(--surface-alt)] flex items-center justify-center text-[var(--text)]">
                  <card.icon size={20} />
                </div>
                <h3 className="font-serif text-2xl text-[var(--text)]">{card.title}</h3>
                <p className="text-sm text-[var(--text-muted)] leading-relaxed">{card.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section className="max-w-2xl mx-auto space-y-6 reveal">
          <h2 className="font-serif text-3xl sm:text-4xl text-center text-[var(--text)]">Questions, answered.</h2>
          <div className="space-y-3">
            {faqs.map((item, i) => (
              <div key={i} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
                  className="w-full px-6 py-4 flex items-center justify-between text-left text-sm font-medium text-[var(--text)]"
                >
                  <span>{item.q}</span>
                  <ChevronDown size={16} className={`transition-transform ${openFaq === i ? 'rotate-180' : ''}`} />
                </button>
                {openFaq === i && (
                  <p className="px-6 pb-5 text-sm text-[var(--text-muted)] leading-relaxed">{item.a}</p>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Closing CTA */}
        <section className="reveal rounded-[2.5rem] border border-[var(--border)] bg-[var(--surface)] px-6 py-14 text-center space-y-5">
          <h2 className="font-serif text-3xl sm:text-5xl text-[var(--text)]">Start your journal today.</h2>
          <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-md mx-auto">
            Even one line counts. Write freely, remember forever.
          </p>
          <button
            type="button"
            onClick={() => (user ? openNewEntry() : (setAuthMode('signup'), navigate('auth')))}
            className="px-8 py-3.5 rounded-full bg-[var(--text)] text-[var(--bg)] text-sm font-medium hover:opacity-90 transition"
          >
            Open dearie
          </button>
        </section>
      </div>
    );
  };

  const renderAbout = () => (
    <div className="max-w-3xl mx-auto px-5 sm:px-8 py-16 sm:py-24 space-y-10 page-enter">
      <div className="space-y-4">
        <p className="text-xs uppercase tracking-widest text-[var(--text-muted)]">About dearie</p>
        <h1 className="font-serif text-4xl sm:text-5xl text-[var(--text)] leading-tight">A quiet home for your everyday life.</h1>
      </div>
      <div className="space-y-5 text-base text-[var(--text-muted)] leading-relaxed">
        <p className="font-serif text-xl text-[var(--text)] italic">
          "Life doesn't always happen in big moments. Sometimes, it's in the quiet mornings, unexpected conversations, little victories, and ordinary days."
        </p>
        <p>We created dearie so your thoughts have warmth, generous whitespace, and a private corner of the internet that asks nothing of you except honesty.</p>
      </div>
    </div>
  );

  const renderFeatures = () => (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-16 sm:py-24 space-y-12 page-enter">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <p className="text-xs uppercase tracking-widest text-[var(--text-muted)]">Features</p>
        <h1 className="font-serif text-4xl sm:text-5xl text-[var(--text)]">Made for daily reflection.</h1>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {[
          { icon: Feather, title: 'Rich-text Diary Editor', desc: 'Bold, italic, headings, lists, and quotes with automatic saving.' },
          { icon: Sparkles, title: 'Daily Writing Prompts', desc: 'Curated gentle prompts whenever you need inspiration.' },
          { icon: CalendarIcon, title: 'Interactive Calendar', desc: 'Monthly overview highlighting every day you wrote.' },
          { icon: ImageIcon, title: 'Memory Photos', desc: 'Attach photographs right inside your journal entries.' },
          { icon: Lock, title: 'Private by Design', desc: 'No feeds, no followers, no algorithmic noise.' },
          { icon: FileJson, title: 'Export & Backup', desc: 'Download your entire journal anytime as JSON or PDF.' }
        ].map((f, i) => (
          <div key={i} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-3">
            <div className="w-10 h-10 rounded-full bg-[var(--surface-alt)] flex items-center justify-center text-[var(--text)]">
              <f.icon size={18} />
            </div>
            <h3 className="font-serif text-xl text-[var(--text)]">{f.title}</h3>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">{f.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );

  const renderAuth = () => (
    <div className="max-w-md mx-auto px-5 py-16 sm:py-24 page-enter">
      <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 shadow-sm space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-3"><DearieLogo size="lg" /></div>
          <h1 className="font-serif text-2xl text-[var(--text)]">
            {authMode === 'signup' ? 'Begin your diary' : 'Welcome back, dearie'}
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            {authMode === 'signup' ? 'Create a cozy private space for your memories.' : 'Sign in to open your personal journal.'}
          </p>
        </div>

        <form onSubmit={handleAuthSubmit} className="space-y-4">
          {authMode === 'signup' && (
            <div>
              <label className="block text-xs uppercase tracking-wider text-[var(--text-muted)] mb-1.5">Your name</label>
              <input type="text" value={authName} onChange={(e) => setAuthName(e.target.value)} placeholder="Clara" className="w-full px-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm text-[var(--text)] focus:outline-none focus:border-[#DDBBB7]" />
            </div>
          )}
          <div>
            <label className="block text-xs uppercase tracking-wider text-[var(--text-muted)] mb-1.5">Email</label>
            <input type="email" required value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} placeholder="you@example.com" className="w-full px-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm text-[var(--text)] focus:outline-none focus:border-[#DDBBB7]" />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider text-[var(--text-muted)] mb-1.5">Password</label>
            <div className="relative">
              <input type={showPassword ? 'text' : 'password'} required value={authPassword} onChange={(e) => setAuthPassword(e.target.value)} placeholder="••••••••" className="w-full px-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm text-[var(--text)] focus:outline-none focus:border-[#DDBBB7] pr-10" />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" aria-label="Toggle password visibility">
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>
          {authMessage && <p className="text-xs text-[#B56E68] bg-[#B56E68]/10 px-3 py-2 rounded-lg">{authMessage}</p>}
          <button type="submit" className="w-full py-3 rounded-full bg-[var(--text)] text-[var(--bg)] text-sm font-medium hover:opacity-90 transition">
            {authMode === 'signup' ? 'Create my journal' : 'Log in'}
          </button>
        </form>

        <p className="text-center text-xs text-[var(--text-muted)]">
          {authMode === 'login' ? 'New to dearie? ' : 'Already have a diary? '}
          <button type="button" onClick={() => { setAuthMode(authMode === 'login' ? 'signup' : 'login'); setAuthMessage(''); }} className="text-[var(--text)] font-medium underline underline-offset-2">
            {authMode === 'login' ? 'Start writing' : 'Log in'}
          </button>
        </p>
      </div>
    </div>
  );

  const renderDashboard = () => {
    const todayPrompt = WRITING_PROMPTS[promptIndex];
    const recentEntries = entries.slice(0, 3);
    return (
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 space-y-10 page-enter">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 pb-6 border-b border-[var(--border)]">
          <div className="space-y-1.5">
            <p className="text-xs uppercase tracking-widest text-[var(--text-muted)]">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl text-[var(--text)]">
              {getTimeGreeting()}, {user?.name || 'dearie'}. Ready to unwind?
            </h1>
          </div>
          <button type="button" onClick={() => openNewEntry()} className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[var(--text)] text-[var(--bg)] text-sm font-medium hover:opacity-90 transition shrink-0">
            <Feather size={15} /> Write about today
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
                <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-[var(--text-muted)]">
                  <Sparkles size={13} /> Daily writing prompt
                </span>
                <button type="button" onClick={() => setPromptIndex((promptIndex + 1) % WRITING_PROMPTS.length)} className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)] hover:text-[var(--text)] transition">
                  <RefreshCw size={12} /> Another prompt
                </button>
              </div>
              <p className="font-serif text-xl sm:text-2xl text-[var(--text)] leading-snug">{todayPrompt}</p>
              <button type="button" onClick={() => openNewEntry(todayPrompt)} className="text-sm font-medium text-[var(--text)] underline underline-offset-4 hover:opacity-75 transition">
                Answer this prompt →
              </button>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl text-[var(--text)]">Recent pages</h2>
                <button type="button" onClick={() => navigate('journal')} className="text-xs text-[var(--text-muted)] hover:text-[var(--text)] transition">View all →</button>
              </div>
              <div className="space-y-3">
                {recentEntries.map((entry) => {
                  const mood = getMoodObj(entry.mood);
                  return (
                    <div key={entry.id} onClick={() => openEntry(entry)} className="cursor-pointer rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 hover:border-[#DDBBB7] transition group">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs text-[var(--text-muted)]">{formatDateShort(entry.createdAt)}</span>
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px]" style={{ backgroundColor: darkMode ? mood.darkColor : mood.color }}>
                            <MoodIcon name={mood.icon} size={11} /> {mood.label}
                          </span>
                          <button type="button" onClick={(e) => toggleFavoriteById(entry.id, e)} className="text-[var(--text-muted)] hover:text-[#DDBBB7]">
                            <Star size={14} fill={entry.favorite ? '#DDBBB7' : 'none'} className={entry.favorite ? 'text-[#DDBBB7]' : ''} />
                          </button>
                        </div>
                      </div>
                      <h3 className="font-serif text-lg text-[var(--text)] group-hover:underline underline-offset-2">{entry.title || 'Untitled page'}</h3>
                      <p className="text-sm text-[var(--text-muted)] line-clamp-2 mt-1">{stripHtml(entry.content) || 'Empty page...'}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-6">
            <JournalCalendar entries={entries} compact onSelectEntry={openEntry} onSelectDate={(date) => openNewEntry('', date)} />
            {randomMemory && (
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3">
                <span className="text-xs uppercase tracking-widest text-[var(--text-muted)]">A little memory</span>
                <p className="font-serif text-lg text-[var(--text)]">{randomMemory.title || 'Untitled memory'}</p>
                <p className="text-xs text-[var(--text-muted)] line-clamp-3 leading-relaxed">{stripHtml(randomMemory.content)}</p>
                <button type="button" onClick={() => openEntry(randomMemory)} className="text-xs font-medium text-[var(--text)] underline underline-offset-2">
                  Revisit {formatDateShort(randomMemory.createdAt)} →
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderJournal = () => (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 space-y-8 page-enter">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl text-[var(--text)]">Your Journal</h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">{entries.length} saved pages</p>
        </div>
        <button type="button" onClick={() => openNewEntry()} className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[var(--text)] text-[var(--bg)] text-sm font-medium hover:opacity-90 transition">
          <Plus size={16} /> New entry
        </button>
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 flex flex-col lg:flex-row gap-3 lg:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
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
          <button type="button" onClick={() => setFilterFavorites(!filterFavorites)} className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full border text-xs transition ${filterFavorites ? 'border-[#DDBBB7] bg-[#E8CFCA]/40 text-[var(--text)]' : 'border-[var(--border)] text-[var(--text-muted)]'}`}>
            <Star size={12} fill={filterFavorites ? '#DDBBB7' : 'none'} /> Favorites
          </button>
          <div className="flex items-center border border-[var(--border)] rounded-full p-0.5 bg-[var(--bg)]">
            <button type="button" onClick={() => setViewMode('grid')} className={`p-1.5 rounded-full ${viewMode === 'grid' ? 'bg-[var(--surface-alt)] text-[var(--text)]' : 'text-[var(--text-muted)]'}`} aria-label="Grid view"><Grid size={14} /></button>
            <button type="button" onClick={() => setViewMode('list')} className={`p-1.5 rounded-full ${viewMode === 'list' ? 'bg-[var(--surface-alt)] text-[var(--text)]' : 'text-[var(--text-muted)]'}`} aria-label="List view"><AlignLeft size={14} /></button>
            <button type="button" onClick={() => setViewMode('calendar')} className={`p-1.5 rounded-full ${viewMode === 'calendar' ? 'bg-[var(--surface-alt)] text-[var(--text)]' : 'text-[var(--text-muted)]'}`} aria-label="Calendar view"><CalendarIcon size={14} /></button>
          </div>
        </div>
      </div>

      {viewMode === 'calendar' ? (
        <JournalCalendar entries={filteredEntries} onSelectEntry={openEntry} onSelectDate={(date) => openNewEntry('', date)} />
      ) : (
        <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5' : 'space-y-3'}>
          {filteredEntries.map((entry) => {
            const mood = getMoodObj(entry.mood);
            return (
              <div key={entry.id} onClick={() => openEntry(entry)} className="cursor-pointer rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 hover:border-[#DDBBB7] transition flex flex-col justify-between group">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs text-[var(--text-muted)]">{formatDateShort(entry.createdAt)}</span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px]" style={{ backgroundColor: darkMode ? mood.darkColor : mood.color }}>
                      <MoodIcon name={mood.icon} size={11} /> {mood.label}
                    </span>
                  </div>
                  <h3 className="font-serif text-xl text-[var(--text)] mb-2 group-hover:underline underline-offset-2">{entry.title || 'Untitled page'}</h3>
                  <p className="text-sm text-[var(--text-muted)] line-clamp-3 leading-relaxed">{stripHtml(entry.content) || 'Dear diary...'}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  const renderEditor = () => {
    const words = countWords(editorContent);
    const activeMood = getMoodObj(editorMood);
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-6 page-enter">
        <div className="flex items-center justify-between gap-3">
          <button type="button" onClick={() => { saveCurrentEntry(); navigate('journal'); }} className="inline-flex items-center gap-1.5 text-sm text-[var(--text-muted)] hover:text-[var(--text)] transition">
            <ArrowLeft size={16} /> Back to journal
          </button>
          <div className="flex items-center gap-2">
            <span className="text-xs text-[var(--text-muted)] flex items-center gap-1.5 mr-2">
              <span className={`w-1.5 h-1.5 rounded-full ${saveStatus === 'Saving...' ? 'bg-[#DDBBB7] animate-pulse' : 'bg-[#CCD4C5]'}`} />
              {saveStatus}
            </span>
            <button type="button" onClick={() => { const nextFav = !editorFavorite; setEditorFavorite(nextFav); saveCurrentEntry({ favorite: nextFav }); }} className="p-2 rounded-full border border-[var(--border)] bg-[var(--surface)]" title="Bookmark entry">
              <Star size={16} fill={editorFavorite ? '#DDBBB7' : 'none'} className={editorFavorite ? 'text-[#DDBBB7]' : 'text-[var(--text-muted)]'} />
            </button>
            <button type="button" onClick={() => handleDeleteEntry(activeEntryId)} className="p-2 rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:text-[#B56E68]" title="Delete entry">
              <Trash2 size={16} />
            </button>
          </div>
        </div>

        <article className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-12 shadow-sm space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-[var(--border)]">
            <p className="font-serif italic text-sm text-[var(--text-muted)]">
              {activeEntry ? formatDateLong(activeEntry.createdAt) : formatDateLong(new Date().toISOString())}
            </p>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs" style={{ backgroundColor: darkMode ? activeMood.darkColor : activeMood.color }}>
              <MoodIcon name={activeMood.icon} size={12} /> {activeMood.label}
            </span>
          </div>

          <input type="text" value={editorTitle} onChange={(e) => { setEditorTitle(e.target.value); scheduleAutosave({ title: e.target.value }); }} placeholder="Give this day a title..." className="w-full bg-transparent font-serif text-3xl sm:text-4xl text-[var(--text)] placeholder:text-[var(--text-muted)]/45 focus:outline-none" />

          <div className="flex flex-wrap items-center gap-1 py-2 border-y border-[var(--border)]/70">
            {[
              { icon: Bold, cmd: 'bold', label: 'Bold' },
              { icon: Italic, cmd: 'italic', label: 'Italic' },
              { icon: Heading2, cmd: 'formatBlock', val: 'H3', label: 'Heading' },
              { icon: List, cmd: 'insertUnorderedList', label: 'Bullets' },
              { icon: ListOrdered, cmd: 'insertOrderedList', label: 'Numbers' },
              { icon: Quote, cmd: 'formatBlock', val: 'BLOCKQUOTE', label: 'Quote' }
            ].map((tool, i) => (
              <button key={i} type="button" onClick={() => handleExecCommand(tool.cmd, tool.val || null)} className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-alt)] transition" title={tool.label}>
                <tool.icon size={15} />
              </button>
            ))}
            <label className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-alt)] transition cursor-pointer ml-auto inline-flex items-center gap-1.5 text-xs">
              <ImageIcon size={15} /> <span className="hidden sm:inline">Add photo</span>
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
            </label>
          </div>

          {editorImages.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {editorImages.map((img) => (
                <div key={img.id} className="relative rounded-2xl overflow-hidden border border-[var(--border)] group">
                  <img src={img.src} alt={img.name} className="w-full h-48 object-cover" />
                  <button type="button" onClick={() => { const next = editorImages.filter((i) => i.id !== img.id); setEditorImages(next); saveCurrentEntry({ images: next }); }} className="absolute top-2 right-2 p-1.5 rounded-full bg-black/50 text-white opacity-0 group-hover:opacity-100 transition">
                    <X size={13} />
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
            data-placeholder="Dear diary,&#10;Tell me about your day..."
            className="dearie-editor min-h-[320px] text-base leading-[1.85] text-[var(--text)] focus:outline-none"
          />

          <div className="pt-6 border-t border-[var(--border)] space-y-3">
            <p className="text-xs uppercase tracking-widest text-[var(--text-muted)]">How are you feeling?</p>
            <div className="flex flex-wrap gap-2">
              {MOODS.map((m) => (
                <button key={m.id} type="button" onClick={() => { setEditorMood(m.id); saveCurrentEntry({ mood: m.id }); }} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs border transition ${editorMood === m.id ? 'border-[#806E63] dark:border-[#DDBBB7] font-medium' : 'border-[var(--border)] opacity-75 hover:opacity-100'}`} style={{ backgroundColor: editorMood === m.id ? (darkMode ? m.darkColor : m.color) : 'transparent' }}>
                  <MoodIcon name={m.icon} size={12} /> {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {editorTags.map((t) => (
              <span key={t} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-[var(--surface-alt)] text-[var(--text)]">
                #{t}
                <button type="button" onClick={() => { const next = editorTags.filter((x) => x !== t); setEditorTags(next); saveCurrentEntry({ tags: next }); }}><X size={11} /></button>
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

  const renderPrompts = () => (
    <div className="max-w-4xl mx-auto px-5 sm:px-8 py-16 space-y-10 page-enter">
      <div className="text-center space-y-3">
        <p className="text-xs uppercase tracking-widest text-[var(--text-muted)]">Inspiration</p>
        <h1 className="font-serif text-4xl text-[var(--text)]">Daily writing prompts</h1>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {WRITING_PROMPTS.map((p, idx) => (
          <div key={idx} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 flex flex-col justify-between gap-4 hover:border-[#DDBBB7] transition">
            <p className="font-serif text-lg text-[var(--text)]">{p}</p>
            <button type="button" onClick={() => (user ? openNewEntry(p) : (setAuthMode('signup'), navigate('auth')))} className="self-start text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text)] underline underline-offset-4">
              Write about this →
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  const renderSettings = () => (
    <div className="max-w-2xl mx-auto px-5 sm:px-8 py-12 space-y-8 page-enter">
      <h1 className="font-serif text-3xl sm:text-4xl text-[var(--text)]">Account & Preferences</h1>
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 flex items-center justify-between">
        <div>
          <h2 className="font-serif text-xl text-[var(--text)]">Appearance</h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">{darkMode ? 'True neutral dark mode' : 'Warm ivory light mode'}</p>
        </div>
        <button type="button" onClick={toggleTheme} className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[var(--border)] bg-[var(--bg)] text-sm text-[var(--text)] hover:bg-[var(--surface-alt)] transition">
          {darkMode ? <Sun size={15} /> : <Moon size={15} />} {darkMode ? 'Light mode' : 'Dark mode'}
        </button>
      </div>
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-4">
        <h2 className="font-serif text-xl text-[var(--text)]">Your mood history</h2>
        <div className="flex flex-wrap gap-2">
          {MOODS.filter((m) => moodCounts[m.id]).map((m) => (
            <div key={m.id} className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs" style={{ backgroundColor: darkMode ? m.darkColor : m.color }}>
              <MoodIcon name={m.icon} size={12} /> <span>{m.label}</span> <span className="font-semibold ml-1">{moodCounts[m.id]}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-4">
        <h2 className="font-serif text-xl text-[var(--text)]">Export & Backup</h2>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={handleExportJSON} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-[var(--border)] text-sm text-[var(--text)] hover:bg-[var(--surface-alt)] transition">
            <FileJson size={15} /> Download JSON
          </button>
          <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-[var(--border)] text-sm text-[var(--text)] hover:bg-[var(--surface-alt)] transition">
            <Printer size={15} /> Print / Save PDF
          </button>
        </div>
      </div>
      <div className="flex justify-end">
        <button type="button" onClick={handleLogout} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#B56E68]/40 text-sm text-[#B56E68] hover:bg-[#B56E68]/10 transition">
          <LogOut size={15} /> Log out
        </button>
      </div>
    </div>
  );

  const renderLegal = (type) => (
    <div className="max-w-3xl mx-auto px-5 sm:px-8 py-16 space-y-6 page-enter">
      <h1 className="font-serif text-4xl text-[var(--text)]">{type === 'privacy' ? 'Privacy Policy' : 'Terms of Service'}</h1>
      <p className="text-sm text-[var(--text-muted)] leading-relaxed">
        {type === 'privacy'
          ? 'Your journal entries stay private in your browser storage. We never track you or sell your data.'
          : 'Everything you write in dearie belongs to you. We recommend exporting a JSON backup periodically.'}
      </p>
    </div>
  );

  const renderContent = () => {
    switch (page) {
      case 'about': return renderAbout();
      case 'features': return renderFeatures();
      case 'auth': return renderAuth();
      case 'dashboard': return user ? renderDashboard() : renderAuth();
      case 'journal': return user ? renderJournal() : renderAuth();
      case 'editor': return user ? renderEditor() : renderAuth();
      case 'prompts': return renderPrompts();
      case 'settings': return user ? renderSettings() : renderAuth();
      case 'privacy': return renderLegal('privacy');
      case 'terms': return renderLegal('terms');
      case 'home':
      default: return renderHome();
    }
  };

  return (
    <div
      className={`min-h-screen flex flex-col ${darkMode ? 'dark-theme dark' : 'light-theme'}`}
      style={{ backgroundColor: 'var(--bg)', color: 'var(--text)' }}
    >
      {renderNavbar()}
      <main className="flex-1">{renderContent()}</main>
      {page !== 'editor' && renderFooter()}
      <ConfirmModal {...confirmState} />
      <Toast toast={toast} />
    </div>
  );
}
