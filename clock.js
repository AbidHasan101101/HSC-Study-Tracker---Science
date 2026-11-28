// HSC Science Study Tracker - Big Clock Module (Glassmorphic Fullscreen Clock)
// Ultra-clean frosted glassmorphism, animated ambient gradient orbs, 12h/24h toggle, study timer linkage

(function () {
  'use strict';

  const STORAGE_KEY_CLOCK_CFG = 'hsc_study_bigclock_cfg_v1';

  const clockState = {
    isOpen: false,
    format24h: false,
    showSeconds: true,
    theme: 'ocean', // 'ocean', 'midnight', 'aurora', 'sunset', 'cosmic'
    mode: 'clock', // 'clock' (realtime) or 'timer' (active study focus countdown)
    tickInterval: null
  };

  const THEMES = {
    ocean: {
      name: 'Oceanic Cyan',
      bgClass: 'theme-bg-ocean',
      orb1: '#0077B6',
      orb2: '#00F5D4',
      orb3: '#023E8A'
    },
    midnight: {
      name: 'Midnight Navy',
      bgClass: 'theme-bg-midnight',
      orb1: '#0B132B',
      orb2: '#1C2541',
      orb3: '#38BDF8'
    },
    aurora: {
      name: 'Boreal Aurora',
      bgClass: 'theme-bg-aurora',
      orb1: '#7209B7',
      orb2: '#4CC9F0',
      orb3: '#10B981'
    },
    sunset: {
      name: 'Sunset Ember',
      bgClass: 'theme-bg-sunset',
      orb1: '#F72585',
      orb2: '#FF9E00',
      orb3: '#7209B7'
    },
    cosmic: {
      name: 'Deep Cosmos',
      bgClass: 'theme-bg-cosmic',
      orb1: '#4361EE',
      orb2: '#3A0CA3',
      orb3: '#4CC9F0'
    }
  };

  const QUOTES = [
    "Focus is the superpower of modern learning.",
    "Master the basics, conquer the boards.",
    "Success is the sum of small efforts repeated daily.",
    "Small daily improvements over time lead to stunning results.",
    "Every formula understood is one step closer to your dream campus.",
    "Don't count the days, make the days count."
  ];

  function loadConfig() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CLOCK_CFG);
      if (saved) {
        Object.assign(clockState, JSON.parse(saved));
      }
    } catch (e) {
      console.warn('Could not load Big Clock config:', e);
    }
  }

  function saveConfig() {
    try {
      localStorage.setItem(STORAGE_KEY_CLOCK_CFG, JSON.stringify({
        format24h: clockState.format24h,
        showSeconds: clockState.showSeconds,
        theme: clockState.theme,
        mode: clockState.mode
      }));
    } catch (e) {
      console.warn('Could not save Big Clock config:', e);
    }
  }

  function formatTimeDigits() {
    if (clockState.mode === 'timer' && window.StudyTimer) {
      // Show remaining focus timer
      const secsTotal = window.StudyTimer.timerState.remainingSeconds;
      const hours = Math.floor(secsTotal / 3600);
      const mins = Math.floor((secsTotal % 3600) / 60);
      const secs = secsTotal % 60;

      return {
        h: hours > 0 ? String(hours).padStart(2, '0') : String(mins).padStart(2, '0'),
        m: hours > 0 ? String(mins).padStart(2, '0') : String(secs).padStart(2, '0'),
        s: hours > 0 ? String(secs).padStart(2, '0') : '',
        ampm: window.StudyTimer.timerState.isRunning ? 'FOCUS RUNNING' : 'FOCUS PAUSED',
        isTimer: true
      };
    }

    // Live Realtime Clock
    const now = new Date();
    let hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    let ampm = '';

    if (!clockState.format24h) {
      ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      hours = hours ? hours : 12; // 0 becomes 12
    }

    return {
      h: String(hours).padStart(2, '0'),
      m: minutes,
      s: seconds,
      ampm: ampm,
      isTimer: false
    };
  }

  function updateClockDisplay() {
    if (!clockState.isOpen) return;

    const digits = formatTimeDigits();
    const hEl = document.getElementById('bigclock-hours');
    const mEl = document.getElementById('bigclock-minutes');
    const sEl = document.getElementById('bigclock-seconds');
    const sContainer = document.getElementById('bigclock-seconds-container');
    const colon2 = document.getElementById('bigclock-colon-2');
    const ampmEl = document.getElementById('bigclock-ampm');
    const dateEl = document.getElementById('bigclock-date');
    const subtextEl = document.getElementById('bigclock-subtext');

    if (hEl) hEl.innerText = digits.h;
    if (mEl) mEl.innerText = digits.m;

    if (sEl && digits.s) {
      sEl.innerText = digits.s;
      if (sContainer) sContainer.style.display = clockState.showSeconds ? 'flex' : 'none';
      if (colon2) colon2.style.display = clockState.showSeconds ? 'inline-block' : 'none';
    } else if (sContainer) {
      sContainer.style.display = 'none';
      if (colon2) colon2.style.display = 'none';
    }

    if (ampmEl) {
      ampmEl.innerText = digits.ampm;
      ampmEl.style.display = (digits.ampm && (digits.isTimer || !clockState.format24h)) ? 'inline-flex' : 'none';
    }

    // Update Date & Target Countdown
    if (dateEl) {
      const now = new Date();
      const options = { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' };
      dateEl.innerText = now.toLocaleDateString(undefined, options);
    }

    if (subtextEl) {
      if (digits.isTimer && window.StudyTimer) {
        subtextEl.innerText = `Studying: ${window.StudyTimer.timerState.activeChapterTitle || 'General Focus Study'}`;
      } else if (window.state && window.state.meta && window.state.meta.targetDate) {
        const parts = window.state.meta.targetDate.split('-');
        if (parts.length === 3) {
          const target = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          const days = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
          subtextEl.innerText = days > 0 ? `⏱️ ${days} Days until Target Board Exam` : '🎯 Target Exam Day!';
        }
      } else {
        const quoteIdx = Math.floor(Date.now() / 30000) % QUOTES.length;
        subtextEl.innerText = `"${QUOTES[quoteIdx]}"`;
      }
    }
  }

  function applyTheme(themeKey) {
    clockState.theme = THEMES[themeKey] ? themeKey : 'ocean';
    saveConfig();

    const overlay = document.getElementById('big-clock-overlay');
    if (!overlay) return;

    // Remove existing theme classes
    Object.keys(THEMES).forEach(k => {
      overlay.classList.remove(THEMES[k].bgClass);
    });

    const activeTheme = THEMES[clockState.theme];
    overlay.classList.add(activeTheme.bgClass);

    // Update dynamic orb colors
    const orb1 = document.getElementById('bigclock-orb-1');
    const orb2 = document.getElementById('bigclock-orb-2');
    const orb3 = document.getElementById('bigclock-orb-3');

    if (orb1) orb1.style.background = activeTheme.orb1;
    if (orb2) orb2.style.background = activeTheme.orb2;
    if (orb3) orb3.style.background = activeTheme.orb3;

    // Update theme button label
    const themeBtn = document.getElementById('bigclock-theme-label');
    if (themeBtn) themeBtn.innerText = activeTheme.name;
  }

  function cycleTheme() {
    const keys = Object.keys(THEMES);
    const currIdx = keys.indexOf(clockState.theme);
    const nextKey = keys[(currIdx + 1) % keys.length];
    applyTheme(nextKey);
    if (window.showToast) {
      window.showToast(`Big Clock Glass Theme: ${THEMES[nextKey].name} 🎨`);
    }
  }

  function toggle1224() {
    clockState.format24h = !clockState.format24h;
    saveConfig();
    updateToggleButtons();
    updateClockDisplay();
    if (window.showToast) {
      window.showToast(`Clock Format: ${clockState.format24h ? '24-Hour' : '12-Hour AM/PM'}`);
    }
  }

  function toggleSeconds() {
    clockState.showSeconds = !clockState.showSeconds;
    saveConfig();
    updateToggleButtons();
    updateClockDisplay();
  }

  function toggleMode() {
    clockState.mode = clockState.mode === 'clock' ? 'timer' : 'clock';
    saveConfig();
    updateToggleButtons();
    updateClockDisplay();
    if (window.showToast) {
      window.showToast(clockState.mode === 'timer' ? '⏱️ Switched to Focus Countdown' : '🕰️ Switched to Live Clock');
    }
  }

  function updateToggleButtons() {
    const btn24 = document.getElementById('bigclock-btn-format');
    const btnSec = document.getElementById('bigclock-btn-sec');
    const btnMode = document.getElementById('bigclock-btn-mode');

    if (btn24) {
      btn24.innerText = clockState.format24h ? '24H' : '12H';
      btn24.classList.toggle('glass-btn-active', clockState.format24h);
    }
    if (btnSec) {
      btnSec.innerText = clockState.showSeconds ? 'SEC ON' : 'SEC OFF';
      btnSec.classList.toggle('glass-btn-active', clockState.showSeconds);
    }
    if (btnMode) {
      btnMode.innerHTML = clockState.mode === 'timer'
        ? '<span>⏱️ Focus Timer</span>'
        : '<span>🕰️ Wall Clock</span>';
      btnMode.classList.toggle('glass-btn-active', clockState.mode === 'timer');
    }
  }

  function toggleFullscreen() {
    const overlay = document.getElementById('big-clock-overlay');
    if (!overlay) return;

    if (!document.fullscreenElement) {
      if (overlay.requestFullscreen) {
        overlay.requestFullscreen().catch(err => console.warn(err));
      } else if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(err => console.warn(err));
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(err => console.warn(err));
      }
    }
  }

  function openClock() {
    loadConfig();
    const overlay = document.getElementById('big-clock-overlay');
    if (!overlay) return;

    clockState.isOpen = true;
    overlay.classList.remove('hidden');
    document.body.classList.add('overflow-hidden');

    applyTheme(clockState.theme);
    updateToggleButtons();
    updateClockDisplay();

    if (clockState.tickInterval) clearInterval(clockState.tickInterval);
    clockState.tickInterval = setInterval(updateClockDisplay, 500);
  }

  function closeClock() {
    const overlay = document.getElementById('big-clock-overlay');
    if (!overlay) return;

    clockState.isOpen = false;
    overlay.classList.add('hidden');
    document.body.classList.remove('overflow-hidden');

    if (clockState.tickInterval) {
      clearInterval(clockState.tickInterval);
      clockState.tickInterval = null;
    }

    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  }

  // Global Keyboard Shortcuts for Big Clock
  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;

    // Press 'B' or 'b' to toggle Big Clock
    if ((e.key === 'b' || e.key === 'B') && !e.ctrlKey && !e.altKey && !e.metaKey) {
      e.preventDefault();
      if (clockState.isOpen) {
        closeClock();
      } else {
        openClock();
      }
    }

    // Press 'Esc' to exit if clock is open
    if (e.key === 'Escape' && clockState.isOpen) {
      closeClock();
    }

    // Press 'F' or 'f' to toggle fullscreen while clock is open
    if ((e.key === 'f' || e.key === 'F') && clockState.isOpen) {
      e.preventDefault();
      toggleFullscreen();
    }
  });

  // Export functions
  window.BigClock = {
    clockState,
    open: openClock,
    close: closeClock,
    cycleTheme,
    toggle1224,
    toggleSeconds,
    toggleMode,
    toggleFullscreen
  };

  document.addEventListener('DOMContentLoaded', () => {
    loadConfig();
  });

})();
