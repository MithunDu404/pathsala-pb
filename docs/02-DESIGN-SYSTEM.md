# 02 — Visual Design System (Phone/Tablet-First Warm Paper for `পাঠশালা ৮`)

This document adapts a **Warm Editorial Paper** identity for **`পাঠশালা ৮` (Pathshala 8)** — slightly warmer and friendlier for a **Bengali-medium Class 8 student on a phone or tablet** (rounded tactile cards, friendly subject icons, and a gentle star celebration on lesson finish). Every token, font, touch target, and Bengali UI label is locked here.

---

## 1. Color System (Warm Paper + Subject Accents)

Base palette (WCAG 2.1 AA verified, zero harsh `#FFFFFF` or `#000000`):

### 1.1 Paper & Ink Tokens
| Token | Hex | Usage |
|---|---|---|
| `--bg-paper` | `#FAF8F3` | Primary page background (warm cream) |
| `--bg-stage` | `#F3EFE6` | Visual diagram / equation / worked-step stage |
| `--bg-card` | `#FFFEFA` | Cards, choice buttons, bottom sheets, modals |
| `--bg-muted` | `#ECE7DC` | Inactive progress segments, subtle pills |
| `--border-subtle` | `#E3DCCB` | Card outlines and hairline dividers |
| `--border-strong` | `#C6BCA4` | Tactile button bottom lips, active borders |
| `--ink-primary` | `#1C1B18` | Headings and primary Bengali/English text |
| `--ink-secondary` | `#4D4A42` | Supporting captions and diagram labels |
| `--ink-muted` | `#5F5A4F` | Page numbers, timestamps, subtle hints |

### 1.2 Semantic Feedback & Diagram Colors
| Meaning | Stroke / Fill | Soft Tint | Deep Text |
|---|---|---|---|
| **Primary / Input** | `#2563EB` | `#EFF6FF` | `#1E3A8A` |
| **Correct / Success** | `#059669` | `#ECFDF5` | `#065F46` |
| **Hint / Warning / Streak** | `#D97706` | `#FFFBEB` | `#92400E` |
| **Wrong / Needs Review** | `#DC2626` | `#FEF2F2` | `#991B1B` |
| **Processing / Step** | `#7C3AED` | `#F5F3FF` | `#4C1D95` |

### 1.3 Subject Identity Accents
| Subject | Bengali Label | Ink Accent | Soft Tint |
|---|---|---|---|
| **Science** | `পরিবেশ ও বিজ্ঞান` | Deep Pine `#115E59` | `#F0FDFA` |
| **Mathematics** | `গণিত` | Deep Slate `#334155` | `#F1F5F9` |
| **English** | `ইংরেজি` | Terracotta `#9A3412` | `#FFF7ED` |

---

## 2. Typography Stack (Bundled Offline Bengali + English + Math)

All fonts are bundled as local WOFF2 files (via `@fontsource/*` or `public/fonts/`) so Bengali script renders crisply offline in the PWA with zero system-font fallback surprises:

| Role | Font Family | Weights | Size & Line-Height (Mobile First) |
|---|---|---|---|
| **Bengali Display & Headings** | `Hind Siliguri` (or `Noto Sans Bengali`) | 600, 700 | `22px–28px`, lh `1.32` |
| **Bengali Body & UI** | `Noto Sans Bengali` | 400, 500, 600 | `16.5px–17.5px`, lh `1.72` (extra line-height for *matra* and *juktakkhor* conjuncts) |
| **English Passages (`Blossoms`)** | `Atkinson Hyperlegible Next` | 400, 500, 600 | `16px–17px`, lh `1.62` |
| **Numbers, Units & Equations** | `KaTeX` + `JetBrains Mono` | 400, 500 | `font-variant-numeric: tabular-nums` |

> **Bengali Readability Rule:** Never shrink Bengali body copy below `16px` or line-height below `1.65`. Conjuncts (`যুক্তাক্ষর`) and vowel signs (`কার`) clip or crowd at tight line-heights.

---

## 3. Phone/Tablet-First Layout & Touch Rules

### 3.1 Breakpoints & Primary Viewport
- **Primary target:** `390×740` (Android phone) and `768×1024` (tablet).
- **Secondary target:** `>= 1024px` (laptop split view when studying or parent reviewing).
- **Touch targets:** Every clickable button, choice tile, audio chip, and nav tab MUST be at least **`48px × 48px`** (`min-h-12`).
- **Safe areas:** Respect `env(safe-area-inset-bottom)` for iOS/Android PWA bottom bars.

### 3.2 Home Screen Anatomy (Mobile)
```
┌─────────────────────────────────────────┐
│ পাঠশালা ৮      🔥 ৫ দিন   ⭐ ২৪   🔍    │  Top Header (52px)
├─────────────────────────────────────────┤
│ ┌─────────────────────────────────────┐ │
│ │ 📌 আজকের কাজ (অথবা পরের পাঠ)         │ │  Hero Task Card
│ │ পরিবেশ ও বিজ্ঞান · ১.১ বল ও চাপ      │ │  (1-tap resume)
│ │ পাঠ ২: চাপ ও ক্ষেত্রফল     [শুরু করো →]│ │
│ └─────────────────────────────────────┘ │
│                                         │
│ তোমার বিষয়গুলো (Subjects)               │
│ ┌─────────────────────────────────────┐ │
│ │ 🧪 পরিবেশ ও বিজ্ঞান      [████░░ 25%]│ │  Full-width subject
│ ├─────────────────────────────────────┤ │  cards with progress
│ │ 📐 গণিত (গণিতপ্রভা)      [░░░░░░  0%]│ │
│ ├─────────────────────────────────────┤ │
│ │ 📖 ইংরেজি (Blossoms)     [░░░░░░  0%]│ │
│ └─────────────────────────────────────┘ │
├─────────────────────────────────────────┤
│ 🏠 হোম │ 🔁 পুনরালোচনা │ 📊 অগ্রগতি │ ⚙️ সেটিংস │  Bottom Tab Bar (60px)
└─────────────────────────────────────────┘
```
*Note: Floating Voice Tutor mic button (`🎤`) sits cleanly at bottom-right above the tab/footer bar on all study screens.*

### 3.3 Lesson Player Anatomy (Mobile `< 1024px` vs Desktop `>= 1024px`)
- **Top Bar (`52px`):** `[← অধ্যায়]` · `[Segmented Progress Bar 3/6]` · `[📖 বইয়ের পাতা]` · `[🔊 শোনো]`
- **Card Body (Single vertical flow on mobile; 55/45 split on desktop):**
  1. Card kind pill (`বোঝো` / `ধাপে ধাপে উদাহরণ` / `চেষ্টা করো` / `মনে করো`) + Page badge (`পৃষ্ঠা ৩`)
  2. Card Headline
  3. Interactive Visual Stage (`2D SVG / Slider / Worked Steps / Bilingual Passage`)
  4. Short Bengali Copy (`40–70` words) + Interaction (`Choices / Input / Reveal & Grade`)
- **Sticky Bottom Bar (`64px`):** `[← আগে]` · `[🎤 প্রশ্ন করো]` · `[পরের ধাপ →]`

---

## 4. Standard Bengali UI Label Glossary (Locked Strings)

Use these exact Bengali strings across all components so wording stays consistent and natural for a Class 8 student:

| Concept | Locked Bengali UI Label |
|---|---|
| App Title | `পাঠশালা ৮` |
| Home / Revision / Progress / Settings | `হোম` / `পুনরালোচনা` / `আমার অগ্রগতি` (`অগ্রগতি`) / `সেটিংস` |
| Coming Soon Chapter Tag | `শীঘ্রই আসছে` |
| Today's Assigned Task | `আজকের কাজ` |
| Next Lesson (Fallback) | `পরের পাঠ` |
| Start / Continue | `শুরু করো` / `চালিয়ে যাও` |
| Next Step / Previous | `পরের ধাপ` / `আগে` |
| Card Types | `বোঝো` · `ধাপে ধাপে উদাহরণ` · `চেষ্টা করো` · `মনে করো` |
| Book Page Viewer | `বইয়ের পাতা` |
| Read Aloud / Stop | `শোনো` / `থামাও` |
| Ask Voice Tutor | `জিজ্ঞাসা করো` |
| Check Answer / Hint | `উত্তর যাচাই করো` / `ইঙ্গিত দেখো` |
| Reveal Answer (Recall) | `উত্তর দেখো` |
| SM-2 Self-Grades | `পারলাম` (Solid) · `একটু কঠিন` (Shaky) · `পারিনি` (Missed) |
| Lesson Complete | `পাঠ শেষ হয়েছে!` |
| Streak / Stars | `টানা পড়া` / `তারা` |
| Glossary | `শব্দকোষ` |
| Offline Notice | `অফলাইন মোড — পড়া চালু আছে, ভয়েস টিউটর চালু করতে ইন্টারনেট লাগবে` |
