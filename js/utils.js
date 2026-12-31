(() => {
  window.Dearie = window.Dearie || {};

  const ALLOWED_HTML_TAGS = new Set([
    'P', 'BR', 'DIV', 'B', 'STRONG', 'I', 'EM', 'U', 'S', 'STRIKE',
    'H1', 'H2', 'H3', 'H4', 'UL', 'OL', 'LI', 'BLOCKQUOTE'
  ]);

  const BLOCKED_HTML_TAGS = new Set([
    'SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'LINK', 'META',
    'SVG', 'MATH', 'FORM', 'INPUT', 'TEXTAREA', 'BUTTON', 'NOSCRIPT', 'TEMPLATE'
  ]);

  const generateId = () => `entry-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  const sanitizeHtml = (html = '') => {
    if (!html) return '';
    try {
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const cleanNode = (node) => {
        if (node.nodeType === Node.TEXT_NODE) {
          return document.createTextNode(node.nodeValue || '');
        }
        if (node.nodeType !== Node.ELEMENT_NODE) return null;
        const tag = node.tagName.toUpperCase();
        if (BLOCKED_HTML_TAGS.has(tag)) return null;

        if (ALLOWED_HTML_TAGS.has(tag)) {
          const el = document.createElement(tag.toLowerCase());
          node.childNodes.forEach((child) => {
            const cleaned = cleanNode(child);
            if (cleaned) el.appendChild(cleaned);
          });
          return el;
        }

        const frag = document.createDocumentFragment();
        node.childNodes.forEach((child) => {
          const cleaned = cleanNode(child);
          if (cleaned) frag.appendChild(cleaned);
        });
        return frag;
      };

      const wrapper = document.createElement('div');
      doc.body.childNodes.forEach((child) => {
        const cleaned = cleanNode(child);
        if (cleaned) wrapper.appendChild(cleaned);
      });
      return wrapper.innerHTML;
    } catch {
      return '';
    }
  };

  const stripHtml = (html = '') => {
    if (!html) return '';
    try {
      const doc = new DOMParser().parseFromString(html, 'text/html');
      return (doc.body.textContent || '').trim();
    } catch {
      return '';
    }
  };

  const countWords = (html = '') => {
    const text = stripHtml(html);
    if (!text) return 0;
    return text.split(/\s+/).filter(Boolean).length;
  };

  const formatDateLong = (isoString) => {
    const d = new Date(isoString);
    return d.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatDateShort = (isoString) => {
    const d = new Date(isoString);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getTimeGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const toLocalDateKey = (dateInput) => {
    const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const calculateStreak = (entries) => {
    if (!entries.length) return 0;
    const dates = new Set(entries.map((e) => toLocalDateKey(e.createdAt)));
    let streak = 0;
    const cursor = new Date();
    if (!dates.has(toLocalDateKey(cursor))) {
      cursor.setDate(cursor.getDate() - 1);
    }
    while (dates.has(toLocalDateKey(cursor))) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
  };

  const getMoodObj = (id) => {
    const MOODS = window.Dearie.MOODS || [];
    return MOODS.find((m) => m.id === id) || MOODS[MOODS.length - 1];
  };

  Object.assign(window.Dearie, {
    generateId,
    sanitizeHtml,
    stripHtml,
    countWords,
    formatDateLong,
    formatDateShort,
    getTimeGreeting,
    toLocalDateKey,
    calculateStreak,
    getMoodObj
  });
})();
