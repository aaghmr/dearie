window.Dearie = window.Dearie || {};

window.Dearie.STORAGE_KEYS = {
  THEME: 'dearie_theme',
  USERS: 'dearie_users',
  CURRENT_USER: 'dearie_current_user',
  ENTRIES_PREFIX: 'dearie_entries_'
};

window.Dearie.MOODS = [
  {
    id: 'happy',
    label: 'Happy',
    color: '#FFE382',
    darkColor: 'rgba(255, 227, 130, 0.20)',
    glow: 'rgba(255, 227, 130, 0.55)',
    icon: 'Sun'
  },
  {
    id: 'peaceful',
    label: 'Peaceful',
    color: '#A7F3D0',
    darkColor: 'rgba(167, 243, 208, 0.19)',
    glow: 'rgba(167, 243, 208, 0.52)',
    icon: 'Feather'
  },
  {
    id: 'grateful',
    label: 'Grateful',
    color: '#FFB8C9',
    darkColor: 'rgba(255, 184, 201, 0.21)',
    glow: 'rgba(255, 184, 201, 0.55)',
    icon: 'Heart'
  },
  {
    id: 'loved',
    label: 'Loved',
    color: '#FFACE4',
    darkColor: 'rgba(255, 172, 228, 0.21)',
    glow: 'rgba(255, 172, 228, 0.55)',
    icon: 'Flower2'
  },
  {
    id: 'excited',
    label: 'Excited',
    color: '#FFC48C',
    darkColor: 'rgba(255, 196, 140, 0.21)',
    glow: 'rgba(255, 196, 140, 0.55)',
    icon: 'Sparkles'
  },
  {
    id: 'tired',
    label: 'Tired',
    color: '#C9B6FF',
    darkColor: 'rgba(201, 182, 255, 0.21)',
    glow: 'rgba(201, 182, 255, 0.55)',
    icon: 'Moon'
  },
  {
    id: 'sad',
    label: 'Sad',
    color: '#A6DCFF',
    darkColor: 'rgba(166, 220, 255, 0.20)',
    glow: 'rgba(166, 220, 255, 0.55)',
    icon: 'CloudRain'
  },
  {
    id: 'anxious',
    label: 'Anxious',
    color: '#FFAFA3',
    darkColor: 'rgba(255, 175, 163, 0.21)',
    glow: 'rgba(255, 175, 163, 0.55)',
    icon: 'Wind'
  },
  {
    id: 'neutral',
    label: 'Neutral',
    color: '#DCE5F2',
    darkColor: 'rgba(220, 229, 242, 0.18)',
    glow: 'rgba(220, 229, 242, 0.45)',
    icon: 'Coffee'
  }
];

window.Dearie.getMoodPillStyle = (mood, darkMode) => {
  if (!mood) return {};
  if (darkMode) {
    return {
      backgroundColor: mood.darkColor,
      color: mood.color,
      border: `1px solid ${mood.glow}`,
      boxShadow: `0 0 12px ${mood.darkColor}`
    };
  }
  return {
    backgroundColor: mood.color,
    color: '#2F2B28',
    border: '1px solid rgba(47, 43, 40, 0.08)',
    boxShadow: `0 2px 10px ${mood.glow}`
  };
};

window.Dearie.WRITING_PROMPTS = [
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

window.Dearie.DEMO_ENTRIES = [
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
