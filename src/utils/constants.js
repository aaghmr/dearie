export const STORAGE_KEYS = {
  THEME: 'dearie_theme',
  USERS: 'dearie_users',
  CURRENT_USER: 'dearie_current_user',
  ENTRIES_PREFIX: 'dearie_entries_'
};

export const MOODS = [
  { id: 'happy', label: 'Happy', color: '#E8CFCA', darkColor: '#6E4C47', icon: 'Sun' },
  { id: 'peaceful', label: 'Peaceful', color: '#CCD4C5', darkColor: '#485443', icon: 'Feather' },
  { id: 'grateful', label: 'Grateful', color: '#DDBBB7', darkColor: '#634340', icon: 'Heart' },
  { id: 'loved', label: 'Loved', color: '#EBD3D3', darkColor: '#6E464C', icon: 'Flower2' },
  { id: 'excited', label: 'Excited', color: '#F0DEC4', darkColor: '#695638', icon: 'Sparkles' },
  { id: 'tired', label: 'Tired', color: '#DEDAD3', darkColor: '#4D4842', icon: 'Moon' },
  { id: 'sad', label: 'Sad', color: '#CFD8DC', darkColor: '#424E54', icon: 'CloudRain' },
  { id: 'anxious', label: 'Anxious', color: '#E3D5CA', darkColor: '#594A40', icon: 'Wind' },
  { id: 'neutral', label: 'Neutral', color: '#EAE5DD', darkColor: '#4A453E', icon: 'Coffee' }
];

export const WRITING_PROMPTS = [
  "What made you smile today, even just a little?",
  "What is something you wish you could relive one more time?",
  "Three quiet things you are grateful for right now.",
  "What has been sitting gently on your mind lately?",
  "Describe your absolute perfect slow Sunday morning.",
  "Write a short letter to the person you were a year ago.",
  "What small kindness did someone show you recently?",
  "A song, smell, or place that feels like home to you.",
  "What are you learning to let go of this season?",
  "Describe a moment today that you never want to forget.",
  "What does your heart need a little more of this week?",
  "If today were a chapter in a book, what would its title be?"
];

export const DEMO_ENTRIES = [
  {
    id: 'demo-1',
    title: 'Slow Sunday morning & cinnamon tea',
    content: `<p>Woke up without an alarm for the first time in two weeks. The sunlight came through the linen curtains in soft golden stripes, and the whole room smelled faintly of rain from last night.</p><blockquote>Some mornings feel like a gentle reminder that there is no rush to be anywhere else.</blockquote><p>I made a cup of cinnamon tea, sat by the window, and finally finished those last three chapters I had been saving. It wasn't a big, dramatic day — just warm, quiet, and completely mine.</p>`,
    mood: 'peaceful',
    tags: ['sunday', 'slow-living', 'tea'],
    favorite: true,
    images: [],
    createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 1).toISOString()
  },
  {
    id: 'demo-2',
    title: 'Notes from a rainy evening walk',
    content: `<p>Brought the big umbrella and walked down by the bakery just as the streetlamps flickered on. Everything looks softer in the rain — the brick sidewalks, the warm yellow windows, the way people hurry home with paper bags.</p><ul><li>Picked up a warm loaf of sourdough</li><li>Listened to my favorite acoustic playlist</li><li>Felt genuinely grateful for the cool air</li></ul>`,
    mood: 'grateful',
    tags: ['evening', 'rain', 'gratitude'],
    favorite: false,
    images: [],
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 3).toISOString()
  },
  {
    id: 'demo-3',
    title: 'A little nervous about the week ahead',
    content: `<p>There are a lot of moving pieces coming up this week. My mind kept jumping ten steps ahead tonight, so I figured I would put everything on paper and let it rest here instead.</p><p>I'm reminding myself: one small task at a time, deep breaths, and plenty of water. I've gotten through every busy week before.</p>`,
    mood: 'anxious',
    tags: ['reflection', 'mindfulness'],
    favorite: false,
    images: [],
    createdAt: new Date(Date.now() - 86400000 * 6).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 6).toISOString()
  }
];

export const generateId = () => `entry-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export const stripHtml = (html = '') => {
  const div = document.createElement('div');
  div.innerHTML = html;
  return (div.textContent || div.innerText || '').trim();
};

export const countWords = (html = '') => {
  const text = stripHtml(html);
  if (!text) return 0;
  return text.split(/\s+/).filter(Boolean).length;
};

export const formatDateLong = (isoString) =>
  new Date(isoString).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

export const formatDateShort = (isoString) =>
  new Date(isoString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

export const getTimeGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
};

export const calculateStreak = (entries) => {
  if (!entries.length) return 0;
  const dates = new Set(entries.map((e) => new Date(e.createdAt).toISOString().slice(0, 10)));
  let streak = 0;
  const cursor = new Date();
  if (!dates.has(cursor.toISOString().slice(0, 10))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (dates.has(cursor.toISOString().slice(0, 10))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
};

export const getMoodObj = (id) => MOODS.find((m) => m.id === id) || MOODS[MOODS.length - 1];
