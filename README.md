# 🔬 HSC Science Study Tracker (Desktop Edition Pro)

An interactive, responsive, and standalone desktop application designed to digitize and supercharge your **HSC Science Revision & Preparation**.

---

## 🎨 New Official App Icon
The app now includes official high-resolution branding assets:
- **`app-icon.ico`**: Multi-resolution Windows desktop icon (embedded in desktop shortcuts and Start Menu).
- **`icon-512.png` & `icon-192.png`**: High-resolution PWA and mobile icons.
- **`icon.png`**: 256x256 app badge with the graduation cap, atomic science rings, and study book motif.

---

## 📲 How to Install & Run as a Desktop App

You have **two easy ways** to install the app on your computer:

### Method 1: 1-Click Desktop & Start Menu Installer (Recommended)
1. In the `E:\personal app builds` folder, double-click **`Install-App.bat`** (or `Create-Desktop-Shortcut.bat`).
2. It automatically creates:
   - **`HSC Science Study Tracker` shortcut on your Windows Desktop** with the custom icon.
   - **Windows Start Menu Program entry** so you can search for "HSC Science Study Tracker" directly in the Windows Start Menu.
3. Simply double-click the desktop shortcut anytime to open the app in a **dedicated standalone window** (no browser address bar, independent window frame, native keyboard shortcuts, and isolated offline storage).

---

### Method 2: Official Browser PWA Installation (Edge / Chrome)
> *Why does browser installation normally fail on local files?*  
> Chromium (Chrome & Edge) disables the "Install App" button on `file:///` URLs due to browser security restrictions. To install via the browser's native install button, it must be accessed via `http://localhost`.

1. Double-click **`Run-PWA-Server.bat`**.
2. It launches a local offline server on `http://localhost:8080` and opens Microsoft Edge / Chrome.
3. Notice the **[Install App] (➕)** button appears right inside your browser address bar and at the top right of the app header!
4. Click **Install** — Windows will install it as an official Windows App with its own taskbar icon and window frame.

---

## 🌟 Core Features in v3.0

### 1. 🎯 Targeted Revision Trackers (Cross-Subject Playlists)
- **Select chapters across all subjects**: Handpick any set of chapters across Physics, Chemistry, Higher Mathematics, Biology, Bangla, English, ICT, and your custom subjects.
- **Dedicated Focused View**: Track an isolated progress ring, task count, and dedicated 6-stage checklist for just those chapters (e.g. *"Final 10-Day Exam Sprint"*, *"Organic Chemistry & Calculus Blitz"*).
- **Bi-Directional Sync**: Checking milestones in a custom tracker updates your master records in real-time, and vice-versa!
- **Multiple Saved Playlists**: Save, switch, edit, or delete as many custom revision trackers as you want.

### 2. ⏱️ Focus Zone & Custom Timer
- **Flexible Timer**: Set custom minutes/seconds or choose from presets (25m Pomodoro, 50m Deep Dive, 15m Sprint, 5m Break).
- **Chapter Binding**: Tag the exact chapter you are revising so your study time is accurately tracked.
- **Offline Ambient Sound Generator**: Built-in synthesized Gentle Rain, White Noise, and Alpha Drones using Web Audio API (zero audio downloads or internet required).
- **🖥️ Zen Fullscreen Focus Mode**: Minimal, distraction-free screen with large countdown numbers and pulsing focus animation. Press <kbd>Space</kbd> to toggle, <kbd>Esc</kbd> to exit.
- **Gentle Bell Chime**: Plays a pleasant harmonic chime when your timer finishes.

### 3. 🕰️ Big Clock (Fullscreen Frosted Glassmorphism Clock)
- **Ultra-Modern Glassmorphic UI**: Multi-layered frosted glass panels (`backdrop-filter: blur(32px)`), translucent border highlights, and floating ambient glow orbs.
- **5 Dynamic Glass Color Themes**: Switch anytime between Oceanic Cyan, Midnight Navy, Boreal Aurora, Sunset Ember, and Deep Cosmos.
- **Giant Glowing Digital Digits**: Hours, Minutes, and Seconds with pulsing glowing colons and AM/PM glass badge.
- **Live Exam Countdown & Calendar**: Real-time date display and automatic days remaining until your target HSC Board Exam.
- **Dual Mode (Wall Clock vs. Study Timer)**: One click to switch the Big Clock into a giant focus countdown timer synced with your active study session!
- **Keyboard Shortcuts**: Press <kbd>B</kbd> anywhere to toggle Big Clock, <kbd>F</kbd> for true fullscreen, and <kbd>Esc</kbd> to close.

### 4. 📊 Focus Analytics & Progress Log
- **Session Counter & Focus Time**: Track how many sessions you took today, total study hours, and active study day streaks.
- **Session History Table**: Automatically logs every completed focus session with Date, Time, Duration, Mode, and Chapter Studied.
- **Export to CSV**: 1-click download of your full study session history log.

### 4. 📚 Master Syllabus Matrix (151 Chapters across 7 Subjects)
- Transcribed with 100% accuracy:
  - ⚡ **পদার্থবিজ্ঞান (Physics)**: 21 chapters (১ম ও ২য় পত্র)
  - 🧪 **রসায়ন (Chemistry)**: 10 chapters (১ম ও ২য় পত্র)
  - 📐 **উচ্চতর গণিত (Higher Mathematics)**: 20 chapters (১ম ও ২য় পত্র)
  - 🧬 **জীববিজ্ঞান (Biology)**: 24 chapters (উদ্ভিদবিজ্ঞান ও প্রাণিবিজ্ঞান)
  - 🇧🇩 **বাংলা (Bangla)**: 41 topics (গদ্য, কবিতা, সহপাঠ, ব্যাকরণ ও নির্মিতি)
  - 📖 **English**: 29 topics (1st Paper Units, 2nd Paper Grammar & Composition)
  - 💻 **তথ্য ও যোগাযোগ প্রযুক্তি (ICT)**: 6 chapters
- **6 Checkpoints per Chapter**: Archive Class, Revision Note, Active Recall Card, MCQ Exam, Live Class, Test Paper Solving.
- **Quick Row Actions**: 1-click "Mark All 6 Stages Done" or "Reset Chapter".

### 5. ☀️ Day / 🌙 Night Theme Toggle
- **Day Mode (Oceanic Palette)**: Pale Blue (`#CAF0F8`), Soft Cyan (`#90E0EF`), Dark Blue (`#023E8A`).
- **Night Mode (Midnight AMOLED Palette)**: Deep Midnight Navy (`#0B132B`), Slate Navy (`#1C2541`), Vivid Cyan (`#38BDF8`).

### 6. 💾 100% Local Storage & JSON Backups
- All progress, custom playlists, and focus logs are saved locally on your machine.
- 1-click **Download JSON Backup** and **Upload Backup** anytime.
