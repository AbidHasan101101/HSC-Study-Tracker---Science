// HSC Science Study Tracker - Focus Timer & Session Analytics Engine
// Web Audio API Ambient Sound Synthesizer + Pomodoro & Custom Focus Timer + Session Logging

(function () {
  'use strict';

  const STORAGE_KEY_SESSIONS = 'hsc_study_sessions_v1';
  const STORAGE_KEY_TIMER_CONFIG = 'hsc_study_timer_cfg_v1';

  // Timer State
  const timerState = {
    totalSeconds: 25 * 60,
    remainingSeconds: 25 * 60,
    isRunning: false,
    intervalId: null,
    mode: 'pomodoro', // 'pomodoro', 'deep', 'drill', 'break', 'custom'
    activeChapterId: '',
    activeChapterTitle: 'General Focus Study',
    ambientType: 'none', // 'none', 'rain', 'whitenoise', 'drone'
    zenModeActive: false
  };

  // Web Audio Context for Chimes & Ambient Audio
  let audioContext = null;
  let ambientSourceNode = null;
  let ambientGainNode = null;

  function getAudioContext() {
    if (!audioContext) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        audioContext = new AudioCtx();
      }
    }
    if (audioContext && audioContext.state === 'suspended') {
      audioContext.resume();
    }
    return audioContext;
  }

  // Play Pleasant Completion Chime (Gentle Bell Chime)
  function playTimerCompletionChime() {
    const ctx = getAudioContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      // Multi-harmonic gentle bell chime
      const freqs = [523.25, 659.25, 783.99, 1046.50, 1318.51];
      freqs.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.08);

        gain.gain.setValueAtTime(0.001, now + i * 0.08);
        gain.gain.linearRampToValueAtTime(0.15 / (i + 1), now + i * 0.08 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 1.8);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 1.8);
      });
    } catch (e) {
      console.warn('Timer chime failed:', e);
    }
  }

  // Synthesized Ambient Audio (Rain, White Noise, Alpha Drone)
  function stopAmbientSound() {
    if (ambientSourceNode) {
      try {
        ambientSourceNode.stop();
        ambientSourceNode.disconnect();
      } catch (e) {}
      ambientSourceNode = null;
    }
    if (ambientGainNode) {
      try {
        ambientGainNode.disconnect();
      } catch (e) {}
      ambientGainNode = null;
    }
  }

  function startAmbientSound(type) {
    stopAmbientSound();
    if (type === 'none') return;

    const ctx = getAudioContext();
    if (!ctx) return;

    try {
      const bufferSize = ctx.sampleRate * 2; // 2 seconds looping buffer
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);

      if (type === 'whitenoise') {
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * 0.04;
        }
      } else if (type === 'rain') {
        // Filtered pink-ish noise with sporadic raindrops
        let b0 = 0, b1 = 0, b2 = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99765 * b0 + white * 0.0990460;
          b1 = 0.96300 * b1 + white * 0.12260;
          b2 = 0.57000 * b2 + white * 0.44100;
          data[i] = (b0 + b1 + b2 + white * 0.15) * 0.025;
        }
      } else if (type === 'drone') {
        // Deep calming 432Hz harmonic drone
        for (let i = 0; i < bufferSize; i++) {
          const t = i / ctx.sampleRate;
          data[i] = (Math.sin(2 * Math.PI * 108 * t) + 0.5 * Math.sin(2 * Math.PI * 216 * t)) * 0.035;
        }
      }

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.5, ctx.currentTime);

      source.connect(gain);
      gain.connect(ctx.destination);
      source.start();

      ambientSourceNode = source;
      ambientGainNode = gain;
    } catch (e) {
      console.warn('Ambient sound synthesis failed:', e);
    }
  }

  // Session Logging Storage
  function loadSessionHistory() {
    try {
      const data = localStorage.getItem(STORAGE_KEY_SESSIONS);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  }

  function saveSessionHistory(sessions) {
    try {
      localStorage.setItem(STORAGE_KEY_SESSIONS, JSON.stringify(sessions));
    } catch (e) {
      console.error('Failed to save study sessions', e);
    }
  }

  function recordCompletedSession() {
    const sessions = loadSessionHistory();
    const durationMinutes = Math.round(timerState.totalSeconds / 60);

    const newSession = {
      id: 'sess_' + Date.now(),
      timestamp: new Date().toISOString(),
      dateStr: new Date().toLocaleDateString(),
      timeStr: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      durationMinutes: durationMinutes,
      mode: timerState.mode,
      chapterId: timerState.activeChapterId,
      chapterTitle: timerState.activeChapterTitle
    };

    sessions.unshift(newSession);
    // Keep last 200 sessions
    if (sessions.length > 200) sessions.pop();
    saveSessionHistory(sessions);

    renderSessionAnalytics();
    if (window.showToast) {
      window.showToast(`🎯 Focus Session Finished! Logged ${durationMinutes} minutes for ${timerState.activeChapterTitle}`);
    }
  }

  // Timer Tick & Controls
  function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  function updateTimerUI() {
    const display = document.getElementById('timer-clock-display');
    const zenDisplay = document.getElementById('zen-timer-display');
    const headerPill = document.getElementById('header-timer-pill');
    const formatted = formatTime(timerState.remainingSeconds);

    if (display) display.innerText = formatted;
    if (zenDisplay) zenDisplay.innerText = formatted;
    if (headerPill) {
      if (timerState.isRunning) {
        headerPill.innerHTML = `<span>⏱️</span> <span class="font-mono">${formatted}</span>`;
        headerPill.classList.remove('hidden');
      } else {
        headerPill.classList.add('hidden');
      }
    }

    // Update circular SVG progress
    const circle = document.getElementById('timer-svg-circle');
    const zenCircle = document.getElementById('zen-timer-circle');
    if (circle || zenCircle) {
      const total = timerState.totalSeconds || 1;
      const progress = (total - timerState.remainingSeconds) / total;
      const circumference = 2 * Math.PI * 44; // r=44
      const offset = circumference * (1 - progress);
      if (circle) circle.style.strokeDashoffset = offset;
      if (zenCircle) zenCircle.style.strokeDashoffset = offset;
    }

    // Active Chapter Title displays
    const activeLabel = document.getElementById('timer-active-chapter-label');
    const zenLabel = document.getElementById('zen-active-chapter-label');
    if (activeLabel) activeLabel.innerText = timerState.activeChapterTitle;
    if (zenLabel) zenLabel.innerText = timerState.activeChapterTitle;

    // Toggle Play/Pause button visual
    const toggleBtn = document.getElementById('btn-timer-toggle');
    if (toggleBtn) {
      toggleBtn.innerHTML = timerState.isRunning
        ? '<span>⏸</span> <span>Pause</span>'
        : '<span>▶</span> <span>Start Focus</span>';
      if (timerState.isRunning) {
        toggleBtn.classList.replace('bg-[#0077B6]', 'bg-amber-600');
        toggleBtn.classList.replace('hover:bg-[#023E8A]', 'hover:bg-amber-700');
      } else {
        toggleBtn.classList.replace('bg-amber-600', 'bg-[#0077B6]');
        toggleBtn.classList.replace('hover:bg-amber-700', 'hover:bg-[#023E8A]');
      }
    }
  }

  function tick() {
    if (timerState.remainingSeconds > 0) {
      timerState.remainingSeconds--;
      updateTimerUI();
    } else {
      // Completed!
      pauseTimer();
      playTimerCompletionChime();
      recordCompletedSession();
      timerState.remainingSeconds = timerState.totalSeconds;
      updateTimerUI();
    }
  }

  function startTimer() {
    if (timerState.isRunning) return;
    getAudioContext();
    timerState.isRunning = true;
    timerState.intervalId = setInterval(tick, 1000);
    if (timerState.ambientType !== 'none') {
      startAmbientSound(timerState.ambientType);
    }
    updateTimerUI();
  }

  function pauseTimer() {
    if (!timerState.isRunning) return;
    timerState.isRunning = false;
    clearInterval(timerState.intervalId);
    timerState.intervalId = null;
    stopAmbientSound();
    updateTimerUI();
  }

  function resetTimer() {
    pauseTimer();
    timerState.remainingSeconds = timerState.totalSeconds;
    updateTimerUI();
  }

  function setTimerDuration(minutes, modeName = 'custom') {
    pauseTimer();
    const secs = Math.max(1, parseInt(minutes, 10)) * 60;
    timerState.totalSeconds = secs;
    timerState.remainingSeconds = secs;
    timerState.mode = modeName;
    updateTimerUI();

    // Highlight active preset button if applicable
    document.querySelectorAll('.timer-preset-btn').forEach(btn => {
      const match = btn.getAttribute('data-mins') == minutes;
      btn.className = `timer-preset-btn p-2.5 rounded-xl text-xs font-bold transition ${
        match ? 'bg-[#0077B6] text-white shadow-sm' : 'bg-[var(--card-bg)] text-[var(--text-dark-blue)] border border-[var(--border-cyan)] hover:bg-[var(--sky-light)]'
      }`;
    });
  }

  // Active Chapter Binding
  function populateChapterDropdown() {
    const select = document.getElementById('timer-chapter-select');
    if (!select || !window.state || !window.state.syllabus) return;

    let html = `<option value="">🎯 General / Free-form Study</option>`;
    window.state.syllabus.forEach(sub => {
      html += `<optgroup label="${sub.name} (${sub.nameEn})">`;
      sub.sections.forEach(sec => {
        sec.chapters.forEach(chap => {
          html += `<option value="${chap.id}">${sub.icon} ${chap.title} ${chap.titleEn ? `(${chap.titleEn})` : ''}</option>`;
        });
      });
      html += `</optgroup>`;
    });

    select.innerHTML = html;
  }

  function setStudyingChapter(chapId) {
    timerState.activeChapterId = chapId;
    if (!chapId) {
      timerState.activeChapterTitle = 'General Focus Study';
    } else {
      let found = null;
      if (window.state && window.state.syllabus) {
        window.state.syllabus.forEach(s => {
          s.sections.forEach(sec => {
            sec.chapters.forEach(c => {
              if (c.id === chapId) found = `${s.name}: ${c.title}`;
            });
          });
        });
      }
      timerState.activeChapterTitle = found || 'Selected Chapter Study';
    }
    updateTimerUI();
  }

  // Ambient Sound Selector
  function setAmbient(type) {
    timerState.ambientType = type;
    if (timerState.isRunning) {
      startAmbientSound(type);
    }
    if (window.showToast) {
      const labels = { none: 'Muted 🔇', rain: 'Gentle Rain 🌧️', whitenoise: 'White Noise 🌊', drone: 'Alpha Drone 🧘' };
      window.showToast(`Ambient Sound: ${labels[type] || type}`);
    }
  }

  // Zen Fullscreen Focus Mode
  function toggleZenMode(active) {
    timerState.zenModeActive = typeof active === 'boolean' ? active : !timerState.zenModeActive;
    const zenModal = document.getElementById('zen-focus-modal');
    if (zenModal) {
      if (timerState.zenModeActive) {
        zenModal.classList.remove('hidden');
        document.body.classList.add('overflow-hidden');
      } else {
        zenModal.classList.add('hidden');
        document.body.classList.remove('overflow-hidden');
      }
    }
    updateTimerUI();
  }

  // Analytics & Session Calculations
  function calculateSessionStats() {
    const sessions = loadSessionHistory();
    const todayStr = new Date().toLocaleDateString();

    let todaySessionsCount = 0;
    let todayMinutes = 0;
    let totalMinutes = 0;
    const dateSet = new Set();

    sessions.forEach(sess => {
      totalMinutes += sess.durationMinutes || 0;
      dateSet.add(sess.dateStr);
      if (sess.dateStr === todayStr) {
        todaySessionsCount++;
        todayMinutes += sess.durationMinutes || 0;
      }
    });

    const totalHours = (totalMinutes / 60).toFixed(1);

    return {
      totalSessions: sessions.length,
      todaySessionsCount,
      todayMinutes,
      totalMinutes,
      totalHours,
      activeDaysCount: dateSet.size,
      sessions
    };
  }

  function renderSessionAnalytics() {
    const stats = calculateSessionStats();

    const todayCountEl = document.getElementById('stat-today-sessions');
    const todayMinsEl = document.getElementById('stat-today-minutes');
    const totalHoursEl = document.getElementById('stat-total-focus-hours');
    const totalSessionsEl = document.getElementById('stat-all-sessions-count');
    const streakDaysEl = document.getElementById('stat-streak-days');

    if (todayCountEl) todayCountEl.innerText = `${stats.todaySessionsCount} Sessions`;
    if (todayMinsEl) todayMinsEl.innerText = `${stats.todayMinutes} mins`;
    if (totalHoursEl) totalHoursEl.innerText = `${stats.totalHours} hrs`;
    if (totalSessionsEl) totalSessionsEl.innerText = `${stats.totalSessions} Total Sessions`;
    if (streakDaysEl) streakDaysEl.innerText = `🔥 ${stats.activeDaysCount} Days Active`;

    // Render Table
    const tableBody = document.getElementById('session-history-tbody');
    if (!tableBody) return;

    if (stats.sessions.length === 0) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="5" class="py-8 text-center text-xs text-[var(--accent-ocean)] font-medium">
            No focus sessions logged yet. Pick a chapter, start the timer, and crush your revision goals! 🚀
          </td>
        </tr>
      `;
      return;
    }

    tableBody.innerHTML = stats.sessions.slice(0, 50).map(s => `
      <tr class="hover:bg-[var(--row-hover)]">
        <td class="py-2.5 px-3 font-mono text-xs text-[var(--text-dark-blue)]">${s.dateStr} <span class="text-[var(--accent-ocean)]">${s.timeStr}</span></td>
        <td class="py-2.5 px-3 font-bold text-xs text-[var(--text-dark-blue)]">${s.chapterTitle}</td>
        <td class="py-2.5 px-3 font-semibold text-xs text-[var(--text-dark-blue)]">${s.durationMinutes} Minutes</td>
        <td class="py-2.5 px-3 text-xs">
          <span class="bg-[var(--pill-bg)] text-[var(--accent-ocean)] font-bold px-2 py-0.5 rounded text-[10px] uppercase border border-[var(--border-cyan)]">
            ${s.mode}
          </span>
        </td>
        <td class="py-2.5 px-3 text-center text-xs">
          <span class="bg-emerald-500/15 text-emerald-600 font-extrabold px-2.5 py-0.5 rounded-full text-[10px]">
            ✓ Completed
          </span>
        </td>
      </tr>
    `).join('');
  }

  function exportSessionsCSV() {
    const stats = calculateSessionStats();
    if (stats.sessions.length === 0) {
      alert('No sessions to export yet.');
      return;
    }

    let csv = 'Date,Time,Chapter,Duration (Mins),Mode\n';
    stats.sessions.forEach(s => {
      const cleanTitle = `"${(s.chapterTitle || '').replace(/"/g, '""')}"`;
      csv += `${s.dateStr},${s.timeStr},${cleanTitle},${s.durationMinutes},${s.mode}\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `hsc-study-sessions-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  // Keyboard shortcut: Spacebar toggles timer when focus isn't in an input; Escape exits Zen mode
  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
    if (e.code === 'Space') {
      e.preventDefault();
      if (timerState.isRunning) {
        pauseTimer();
      } else {
        startTimer();
      }
    } else if (e.code === 'Escape' && timerState.zenModeActive) {
      toggleZenMode(false);
    }
  });

  // Export functions to window
  window.StudyTimer = {
    timerState,
    startTimer,
    pauseTimer,
    resetTimer,
    setTimerDuration,
    setStudyingChapter,
    setAmbient,
    toggleZenMode,
    populateChapterDropdown,
    renderSessionAnalytics,
    exportSessionsCSV
  };

})();
