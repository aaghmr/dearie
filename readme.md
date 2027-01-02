<div align="center">

# dearie

### *A little space for your everything.*

A quiet, end-to-end encrypted digital journal for your thoughts, feelings, and everyday moments you never want to forget.

**[Open dearie ↗](https://dearie.xyz)** · **[Mood Jar](https://dearie.xyz/moodjar)** · **[User Manual](https://dearie.xyz/manual)** · **[Changelog](https://dearie.xyz/changelogs)**

![Status](https://img.shields.io/badge/status-live-A7F3D0?style=flat-square&labelColor=141414)
![Encryption](https://img.shields.io/badge/security-AES--256--GCM-FFB8C9?style=flat-square&labelColor=141414)
![Price](https://img.shields.io/badge/free-forever-FFE382?style=flat-square&labelColor=141414)
![Open Source](https://img.shields.io/badge/open-source-C9B6FF?style=flat-square&labelColor=141414)

</div>

---

## Why dearie?

Most of us already carry a phone or laptop everywhere we go. **dearie** turns your everyday device into a calm, private notebook—with no feeds, no followers, no trackers, and no distractions.

> *“Because every day has a story, even the ordinary ones.”*

---

## What's Inside

- **Distraction-Free Editor** — Rich text (bold, italics, headings, lists, quotes), auto-compressed memory photos, `#tags`, favorites, and automatic saving as you write.
- **Voice-to-Text Journaling** — Tired of typing? Tap **Speak** to dictate your thoughts live with multi-language support, spoken punctuation, and one-tap undo.
- **Mood Jar Studio** — Drop 18 unique pastel emotion charms into a physics-powered glass jar, pop charms out, shake, or toggle slow Float mode.
- **Journal Register** — Track daily expenses and income right inside your journal with auto-calculated monthly totals, pastel category breakdowns, optional monthly budgets, and CSV export.
- **Year in Pixels & Calendar** — Watch your entire year turn into a glowing pastel mood mosaic, jump straight into any day's entry, and track your writing streak.
- **Daily Writing Prompts** — Gentle prompts so you never have to stare at a blank page.
- **Encrypted Cross-Device Sync** — Write on your computer, continue on your phone, and keep journaling offline as an installable PWA.
- **Your Data, Always Exportable** — Download your entire diary and register anytime as **JSON**, **CSV**, or print/save as **PDF**.

---

## Private by Design

Your journal entries and register are encrypted right inside your browser using **AES-256-GCM** (key derived from your password via **PBKDF2 / SHA-256**) **before** anything is saved or synced.

- No email or phone number required.
- Two-step authenticated cloud login (`salt` → `auth_hash` verification).
- Zero ads, zero behavioral trackers.
- Not even the developers or database host can read your diary without your password.

---

## Built With

- **Frontend:** HTML, CSS, Tailwind CSS, React, Lucide Icons
- **Encryption:** Native Web Crypto API (`AES-256-GCM` + `PBKDF2`)
- **Cloud Sync:** Supabase *(encrypted ciphertext only, locked behind RLS)*
- **Hosting & Offline:** Vercel + Progressive Web App (`sw.js`)

---

<div align="center">

Made with love, for all your little moments. ♡  
Built by **[aayaam](https://github.com/aaghmr)**

</div>
