// HSC Science Study Tracker - Targeted Revision Trackers & Playlists Engine
// Cross-Subject Chapter Selection & Dedicated Focused Revision Trackers

(function () {
  'use strict';

  const STORAGE_KEY_PLAYLISTS = 'hsc_study_playlists_v1';
  const STORAGE_KEY_ACTIVE_PLAYLIST = 'hsc_study_active_playlist_v1';

  // State
  const customTrackerState = {
    playlists: [], // Array of { id, name, icon, chapterIds: [] }
    activePlaylistId: null,
    // Temp state when creating/editing in modal
    editingPlaylistId: null,
    selectedChapterIds: new Set(),
    modalSubjectFilter: 'all',
    modalSearchQuery: ''
  };

  // Local Storage
  function loadPlaylists() {
    try {
      const data = localStorage.getItem(STORAGE_KEY_PLAYLISTS);
      if (data) {
        customTrackerState.playlists = JSON.parse(data);
      } else {
        // Create an initial default high-yield playlist so the user has immediate value
        customTrackerState.playlists = [
          {
            id: 'plist_default_highyield',
            name: '🔥 High-Yield Board Exam Sprint',
            icon: '🔥',
            description: 'Essential core chapters across Physics, Chemistry, Math, and ICT.',
            chapterIds: ['phy1_2', 'phy1_4', 'phy2_11', 'chem1_2', 'chem2_7', 'hm1_3', 'hm1_9', 'hm1_10', 'bio1_1', 'bio2_16', 'ict_3', 'ict_5']
          }
        ];
        savePlaylists();
      }
      const savedActive = localStorage.getItem(STORAGE_KEY_ACTIVE_PLAYLIST);
      if (savedActive && customTrackerState.playlists.some(p => p.id === savedActive)) {
        customTrackerState.activePlaylistId = savedActive;
      } else if (customTrackerState.playlists.length > 0) {
        customTrackerState.activePlaylistId = customTrackerState.playlists[0].id;
      }
    } catch (e) {
      console.error('Failed to load playlists', e);
      customTrackerState.playlists = [];
    }
  }

  function savePlaylists() {
    try {
      localStorage.setItem(STORAGE_KEY_PLAYLISTS, JSON.stringify(customTrackerState.playlists));
      if (customTrackerState.activePlaylistId) {
        localStorage.setItem(STORAGE_KEY_ACTIVE_PLAYLIST, customTrackerState.activePlaylistId);
      }
    } catch (e) {
      console.error('Failed to save playlists', e);
    }
  }

  // Get active playlist object
  function getActivePlaylist() {
    return customTrackerState.playlists.find(p => p.id === customTrackerState.activePlaylistId) || customTrackerState.playlists[0] || null;
  }

  // Calculate dedicated stats for a playlist
  function calculatePlaylistStats(playlist) {
    if (!playlist || !playlist.chapterIds || playlist.chapterIds.length === 0) {
      return { totalChapters: 0, totalTasks: 0, totalChecked: 0, pct: 0 };
    }

    const totalChapters = playlist.chapterIds.length;
    const totalTasks = totalChapters * REVISION_STAGES.length;
    let totalChecked = 0;

    playlist.chapterIds.forEach(chapId => {
      REVISION_STAGES.forEach(stg => {
        if (window.state && window.state.checks && window.state.checks[`${chapId}_${stg.id}`]) {
          totalChecked++;
        }
      });
    });

    const pct = totalTasks > 0 ? Math.round((totalChecked / totalTasks) * 100) : 0;
    return { totalChapters, totalTasks, totalChecked, pct };
  }

  // Render Playlist Tabs Bar
  function renderPlaylistTabs() {
    const container = document.getElementById('custom-playlist-tabs-container');
    if (!container) return;

    if (customTrackerState.playlists.length === 0) {
      container.innerHTML = `
        <div class="text-xs text-[var(--accent-ocean)] font-bold py-2">No custom revision trackers yet. Click "Create New Tracker" to build one!</div>
      `;
      return;
    }

    container.innerHTML = customTrackerState.playlists.map(p => {
      const stats = calculatePlaylistStats(p);
      const isActive = p.id === customTrackerState.activePlaylistId;
      return `
        <button onclick="CustomTracker.switchPlaylist('${p.id}')" class="px-4 py-2.5 rounded-2xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap ${
          isActive
            ? 'bg-[#0077B6] text-white shadow-lg shadow-[#0077B6]/30'
            : 'bg-[var(--card-bg)] text-[var(--text-dark-blue)] hover:bg-[var(--sky-light)] border border-[var(--border-cyan)]'
        }">
          <span>${p.icon || '🎯'}</span>
          <span>${p.name}</span>
          <span class="${isActive ? 'bg-white/20 text-white' : 'bg-[var(--pill-bg)] text-[var(--accent-ocean)]'} px-2 py-0.5 rounded-lg text-[11px] font-extrabold font-mono">${stats.pct}%</span>
        </button>
      `;
    }).join('');
  }

  // Switch Active Playlist
  function switchPlaylist(playlistId) {
    customTrackerState.activePlaylistId = playlistId;
    savePlaylists();
    renderPlaylistTabs();
    renderActivePlaylistView();
  }

  // Render Active Playlist Details & Matrix Table
  function renderActivePlaylistView() {
    const container = document.getElementById('active-playlist-view-container');
    if (!container) return;

    const playlist = getActivePlaylist();
    if (!playlist) {
      container.innerHTML = `
        <div class="bg-[var(--card-bg)] rounded-3xl p-12 text-center border-2 border-[var(--border-cyan)] shadow-md">
          <div class="text-4xl mb-3">🎯</div>
          <h3 class="text-base font-bold text-[var(--text-dark-blue)]">No Custom Revision Trackers Found</h3>
          <p class="text-xs text-[var(--accent-ocean)] mt-1">Select chapters across all subjects and make a targeted revision sprint.</p>
          <button onclick="CustomTracker.openCreateModal()" class="mt-4 px-5 py-2.5 bg-[#0077B6] hover:bg-[#023E8A] text-white font-extrabold rounded-2xl text-xs shadow-md transition">
            ➕ Create Your First Revision Tracker
          </button>
        </div>
      `;
      return;
    }

    const stats = calculatePlaylistStats(playlist);

    // Map selected chapterIds to chapter metadata from window.state.syllabus
    const chapterMap = new Map();
    if (window.state && window.state.syllabus) {
      window.state.syllabus.forEach(sub => {
        sub.sections.forEach(sec => {
          sec.chapters.forEach(c => {
            chapterMap.set(c.id, {
              ...c,
              subjectId: sub.id,
              subjectName: sub.name,
              subjectIcon: sub.icon,
              sectionName: sec.name
            });
          });
        });
      });
    }

    const matchedChapters = playlist.chapterIds
      .map(id => chapterMap.get(id))
      .filter(Boolean);

    container.innerHTML = `
      <!-- Playlist Overview Banner -->
      <div class="bg-gradient-to-tr from-[#023E8A] to-[#0077B6] text-white p-6 rounded-3xl shadow-xl relative overflow-hidden mb-6 border-2 border-white/20">
        <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div>
            <div class="flex items-center gap-2">
              <span class="text-xs font-extrabold uppercase tracking-widest text-[#90E0EF]">Dedicated Revision Tracker</span>
              <span class="bg-white/20 px-2 py-0.5 rounded-full text-[10px] font-bold">Isolated Scope</span>
            </div>
            <h2 class="text-2xl font-black mt-1 flex items-center gap-2">
              <span>${playlist.icon || '🎯'}</span>
              <span>${playlist.name}</span>
            </h2>
            <p class="text-xs text-white/80 mt-1 max-w-xl">
              ${playlist.description || 'Custom selected chapters across your syllabus. All checkmarks sync automatically with your master records.'}
            </p>
          </div>

          <div class="flex items-center gap-5 bg-white/10 backdrop-blur-md px-5 py-3 rounded-2xl border border-white/20">
            <div class="text-center">
              <span class="text-[10px] uppercase font-bold text-[#90E0EF] block">Chapters</span>
              <span class="text-lg font-black">${stats.totalChapters}</span>
            </div>
            <div class="h-8 w-px bg-white/20"></div>
            <div class="text-center">
              <span class="text-[10px] uppercase font-bold text-[#90E0EF] block">Milestones</span>
              <span class="text-lg font-black">${stats.totalChecked} / ${stats.totalTasks}</span>
            </div>
            <div class="h-8 w-px bg-white/20"></div>
            <div class="text-center">
              <span class="text-[10px] uppercase font-bold text-[#90E0EF] block">Revision Pct</span>
              <span class="text-lg font-black text-[#90E0EF]">${stats.pct}%</span>
            </div>
          </div>
        </div>

        <!-- Action Bar in Banner -->
        <div class="mt-4 pt-4 border-t border-white/15 flex items-center justify-between text-xs">
          <div class="flex items-center gap-3">
            <button onclick="CustomTracker.openEditModal('${playlist.id}')" class="px-3.5 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-white font-bold transition flex items-center gap-1.5 shadow-xs">
              <span>✏️</span> Edit Selected Chapters
            </button>
            <button onclick="CustomTracker.deletePlaylist('${playlist.id}')" class="px-3 py-1.5 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-200 font-bold transition">
              🗑️ Delete Tracker
            </button>
          </div>
          <span class="text-[11px] text-white/70">✓ Live 2-way sync with Master Tracker</span>
        </div>
      </div>

      <!-- Focused Chapters Matrix Table -->
      <div class="bg-[var(--card-bg)] rounded-3xl overflow-hidden shadow-xl border-2 border-[var(--border-cyan)]">
        <div class="bg-[var(--surface-cyan)] px-6 py-4 border-b border-[var(--border-cyan)] flex items-center justify-between">
          <div class="flex items-center gap-2">
            <span class="text-lg">${playlist.icon || '🎯'}</span>
            <h3 class="font-black text-sm text-[var(--text-dark-blue)]">
              Focused Chapter Checklist (${matchedChapters.length} Chapters)
            </h3>
          </div>
          <button onclick="CustomTracker.openCreateModal()" class="text-xs font-bold bg-[var(--white)] text-[var(--accent-ocean)] px-3 py-1.5 rounded-xl border border-[var(--border-cyan)] hover:bg-[var(--sky-light)] transition shadow-xs flex items-center gap-1.5">
            <span>➕</span> New Tracker
          </button>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-[var(--table-head-bg)] border-b border-[var(--border-cyan)]/60 text-[11px] uppercase tracking-wider text-[var(--text-dark-blue)] font-extrabold">
                <th class="py-3 px-4 w-12 text-center">#</th>
                <th class="py-3 px-4 min-w-[240px] sticky-col">Subject & Chapter</th>
                ${REVISION_STAGES.map(s => `
                  <th class="py-3 px-2 text-center min-w-[90px]">
                    <div class="flex flex-col items-center">
                      <span>${s.short}</span>
                      <span class="text-[9px] text-[var(--accent-ocean)] font-bold">${s.subtitle || ''}</span>
                    </div>
                  </th>
                `).join('')}
                <th class="py-3 px-4 text-center w-28">Status</th>
                <th class="py-3 px-3 text-center w-24 no-print">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[var(--subtle-divide)] text-xs">
              ${matchedChapters.map((chap, idx) => {
                let checkedCount = 0;
                REVISION_STAGES.forEach(s => {
                  if (window.state && window.state.checks && window.state.checks[`${chap.id}_${s.id}`]) checkedCount++;
                });
                const isComplete = checkedCount === 6;

                return `
                  <tr id="custom-row-${chap.id}" class="topic-row ${isComplete ? 'fully-done' : ''}">
                    <td class="py-3 px-4 text-center font-extrabold text-[var(--accent-ocean)]">${idx + 1}</td>
                    <td class="py-3 px-4 sticky-col">
                      <div class="flex items-center gap-2">
                        <span class="text-xs px-2 py-0.5 rounded-md font-bold bg-[var(--pill-bg)] text-[var(--accent-ocean)] border border-[var(--border-cyan)]">
                          ${chap.subjectIcon} ${chap.subjectName}
                        </span>
                        <span class="text-[10px] text-[var(--accent-ocean)]">${chap.sectionName}</span>
                      </div>
                      <div class="font-bold text-[var(--text-dark-blue)] text-sm bangla mt-1">${chap.title}</div>
                      ${chap.titleEn ? `<div class="text-[11px] text-[var(--accent-ocean)] font-medium">${chap.titleEn}</div>` : ''}
                    </td>
                    ${REVISION_STAGES.map((stg, sIdx) => {
                      const isChecked = !!(window.state && window.state.checks && window.state.checks[`${chap.id}_${stg.id}`]);
                      return `
                        <td class="py-3 px-2 text-center">
                          <button data-stage="${sIdx}" onclick="CustomTracker.toggleStageInPlaylist('${chap.id}', ${sIdx}, this)" class="stage-btn ${isChecked ? 'checked' : ''}" aria-pressed="${isChecked ? 'true' : 'false'}" aria-label="${chap.title}: ${stg.title}">
                            ${isChecked ? '✓' : ''}
                          </button>
                        </td>
                      `;
                    }).join('')}
                    <td class="py-3 px-4 text-center">
                      <span class="status-badge px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        isComplete
                          ? 'bg-[#0077B6] text-white shadow-sm font-extrabold'
                          : checkedCount > 0
                          ? 'bg-[var(--badge-active-bg)] text-[var(--badge-active-text)] border border-[var(--border-cyan)]'
                          : 'bg-[var(--pill-bg)] text-[var(--text-muted)] border border-[var(--border-cyan)]'
                      }">
                        ${isComplete ? '100% Done' : checkedCount > 0 ? `${Math.round((checkedCount / 6) * 100)}% Active` : 'Pending'}
                      </span>
                    </td>
                    <td class="py-3 px-3 text-center no-print">
                      <div class="flex items-center justify-center gap-1">
                        <button onclick="CustomTracker.quickCompleteChapter('${chap.id}')" title="Mark Chapter Complete" class="w-7 h-7 rounded-lg bg-[var(--sky-light)] hover:bg-[var(--surface-cyan)] text-[var(--text-dark-blue)] font-bold text-[10px] transition border border-[var(--border-cyan)]">
                          ✓✓
                        </button>
                        <button onclick="CustomTracker.studyThisChapter('${chap.id}')" title="Start Focus Timer on this Chapter" class="px-2 py-1 rounded-lg bg-[#0077B6] hover:bg-[#023E8A] text-white font-bold text-[10px] transition shadow-xs flex items-center gap-1">
                          <span>⏱️</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // Toggle stage within playlist (updates global state)
  function toggleStageInPlaylist(chapId, stageIndex, el) {
    if (window.toggleStage) {
      window.toggleStage(chapId, stageIndex, el);
    }
    renderPlaylistTabs();
    renderActivePlaylistView();
  }

  function quickCompleteChapter(chapId) {
    if (window.quickComplete) {
      window.quickComplete(chapId);
    }
    renderPlaylistTabs();
    renderActivePlaylistView();
  }

  function studyThisChapter(chapId) {
    if (window.StudyTimer) {
      window.StudyTimer.setStudyingChapter(chapId);
      if (window.switchAppView) {
        window.switchAppView('page-timer');
      }
      if (window.showToast) {
        window.showToast('⏱️ Linked chapter to Focus Timer! Ready to start focus session.');
      }
    }
  }

  // Chapter Picker Modal Logic
  function openCreateModal() {
    customTrackerState.editingPlaylistId = null;
    customTrackerState.selectedChapterIds = new Set();
    customTrackerState.modalSubjectFilter = 'all';
    customTrackerState.modalSearchQuery = '';

    const titleInput = document.getElementById('playlist-modal-name');
    const descInput = document.getElementById('playlist-modal-desc');
    const iconInput = document.getElementById('playlist-modal-icon');
    const modalTitle = document.getElementById('playlist-modal-header-title');

    if (modalTitle) modalTitle.innerText = 'Create New Targeted Revision Tracker';
    if (titleInput) titleInput.value = '';
    if (descInput) descInput.value = '';
    if (iconInput) iconInput.value = '🎯';

    populateModalSubjectOptions();
    renderModalChapterList();

    const modal = document.getElementById('custom-tracker-modal');
    if (modal) modal.classList.remove('hidden');
  }

  function openEditModal(playlistId) {
    const playlist = customTrackerState.playlists.find(p => p.id === playlistId);
    if (!playlist) return;

    customTrackerState.editingPlaylistId = playlistId;
    customTrackerState.selectedChapterIds = new Set(playlist.chapterIds || []);
    customTrackerState.modalSubjectFilter = 'all';
    customTrackerState.modalSearchQuery = '';

    const titleInput = document.getElementById('playlist-modal-name');
    const descInput = document.getElementById('playlist-modal-desc');
    const iconInput = document.getElementById('playlist-modal-icon');
    const modalTitle = document.getElementById('playlist-modal-header-title');

    if (modalTitle) modalTitle.innerText = `Edit: ${playlist.name}`;
    if (titleInput) titleInput.value = playlist.name;
    if (descInput) descInput.value = playlist.description || '';
    if (iconInput) iconInput.value = playlist.icon || '🎯';

    populateModalSubjectOptions();
    renderModalChapterList();

    const modal = document.getElementById('custom-tracker-modal');
    if (modal) modal.classList.remove('hidden');
  }

  function closePlaylistModal() {
    const modal = document.getElementById('custom-tracker-modal');
    if (modal) modal.classList.add('hidden');
  }

  function populateModalSubjectOptions() {
    const select = document.getElementById('playlist-modal-subject-filter');
    if (!select || !window.state || !window.state.syllabus) return;

    let html = `<option value="all">All Subjects (Physics, Chem, Math, Bio...)</option>`;
    window.state.syllabus.forEach(sub => {
      html += `<option value="${sub.id}">${sub.icon} ${sub.name} (${sub.nameEn})</option>`;
    });
    select.innerHTML = html;
  }

  function renderModalChapterList() {
    const container = document.getElementById('playlist-modal-chapter-list');
    const counterEl = document.getElementById('playlist-modal-selected-count');
    if (!container || !window.state || !window.state.syllabus) return;

    if (counterEl) {
      counterEl.innerText = `${customTrackerState.selectedChapterIds.size} chapters selected`;
    }

    const query = customTrackerState.modalSearchQuery.trim().toLowerCase();
    const subFilter = customTrackerState.modalSubjectFilter;

    let html = '';
    let totalVisible = 0;

    window.state.syllabus.forEach(sub => {
      if (subFilter !== 'all' && sub.id !== subFilter) return;

      sub.sections.forEach(sec => {
        const matching = sec.chapters.filter(c => {
          if (!query) return true;
          return c.title.toLowerCase().includes(query) || (c.titleEn && c.titleEn.toLowerCase().includes(query));
        });

        if (matching.length > 0) {
          html += `
            <div class="mb-3">
              <div class="flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider text-[var(--accent-ocean)] pb-1 border-b border-[var(--border-cyan)]/50">
                <span>${sub.icon} ${sub.name} — ${sec.name}</span>
                <button type="button" onclick="CustomTracker.toggleSelectAllSection('${sub.id}', '${sec.id}')" class="text-[10px] text-[var(--text-dark-blue)] hover:underline">
                  Toggle Section
                </button>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
          `;

          matching.forEach(chap => {
            totalVisible++;
            const isChecked = customTrackerState.selectedChapterIds.has(chap.id);
            html += `
              <label class="flex items-start gap-2.5 p-2 rounded-xl border border-[var(--border-cyan)] bg-[var(--card-bg)] hover:bg-[var(--sky-light)]/40 cursor-pointer transition select-none text-xs">
                <input type="checkbox" onchange="CustomTracker.toggleChapterSelection('${chap.id}', this.checked)" ${isChecked ? 'checked' : ''} class="mt-0.5 rounded text-[#0077B6] focus:ring-0 cursor-pointer" />
                <div class="overflow-hidden">
                  <span class="font-bold text-[var(--text-dark-blue)] bangla block truncate">${chap.title}</span>
                  ${chap.titleEn ? `<span class="text-[10px] text-[var(--accent-ocean)] block truncate">${chap.titleEn}</span>` : ''}
                </div>
              </label>
            `;
          });

          html += `</div></div>`;
        }
      });
    });

    if (totalVisible === 0) {
      html = `
        <div class="text-center py-8 text-xs text-[var(--accent-ocean)]">
          No chapters found matching your filter.
        </div>
      `;
    }

    container.innerHTML = html;
  }

  function toggleChapterSelection(chapId, isSelected) {
    if (isSelected) {
      customTrackerState.selectedChapterIds.add(chapId);
    } else {
      customTrackerState.selectedChapterIds.delete(chapId);
    }
    const counterEl = document.getElementById('playlist-modal-selected-count');
    if (counterEl) {
      counterEl.innerText = `${customTrackerState.selectedChapterIds.size} chapters selected`;
    }
  }

  function toggleSelectAllSection(subId, secId) {
    if (!window.state || !window.state.syllabus) return;
    const sub = window.state.syllabus.find(s => s.id === subId);
    if (!sub) return;
    const sec = sub.sections.find(sc => sc.id === secId);
    if (!sec) return;

    const allSelected = sec.chapters.every(c => customTrackerState.selectedChapterIds.has(c.id));
    sec.chapters.forEach(c => {
      if (allSelected) {
        customTrackerState.selectedChapterIds.delete(c.id);
      } else {
        customTrackerState.selectedChapterIds.add(c.id);
      }
    });
    renderModalChapterList();
  }

  function selectAllCurrentFilter() {
    if (!window.state || !window.state.syllabus) return;
    const subFilter = customTrackerState.modalSubjectFilter;
    const query = customTrackerState.modalSearchQuery.trim().toLowerCase();

    window.state.syllabus.forEach(sub => {
      if (subFilter !== 'all' && sub.id !== subFilter) return;
      sub.sections.forEach(sec => {
        sec.chapters.forEach(c => {
          if (!query || c.title.toLowerCase().includes(query) || (c.titleEn && c.titleEn.toLowerCase().includes(query))) {
            customTrackerState.selectedChapterIds.add(c.id);
          }
        });
      });
    });
    renderModalChapterList();
  }

  function clearAllModalSelection() {
    customTrackerState.selectedChapterIds.clear();
    renderModalChapterList();
  }

  function savePlaylistModal() {
    const titleInput = document.getElementById('playlist-modal-name');
    const descInput = document.getElementById('playlist-modal-desc');
    const iconInput = document.getElementById('playlist-modal-icon');

    const name = titleInput?.value?.trim();
    const desc = descInput?.value?.trim() || '';
    const icon = iconInput?.value?.trim() || '🎯';

    if (!name) {
      alert('Please enter a name for this Revision Tracker (e.g. "Final 10-Day Exam Sprint").');
      titleInput?.focus();
      return;
    }

    if (customTrackerState.selectedChapterIds.size === 0) {
      alert('Please select at least 1 chapter for this Revision Tracker.');
      return;
    }

    const chapterIds = Array.from(customTrackerState.selectedChapterIds);

    if (customTrackerState.editingPlaylistId) {
      // Update existing
      const p = customTrackerState.playlists.find(item => item.id === customTrackerState.editingPlaylistId);
      if (p) {
        p.name = name;
        p.description = desc;
        p.icon = icon;
        p.chapterIds = chapterIds;
      }
    } else {
      // Create new
      const newId = 'plist_' + Date.now();
      customTrackerState.playlists.push({
        id: newId,
        name,
        description: desc,
        icon,
        chapterIds
      });
      customTrackerState.activePlaylistId = newId;
    }

    savePlaylists();
    closePlaylistModal();
    renderPlaylistTabs();
    renderActivePlaylistView();

    if (window.showToast) {
      window.showToast(`🎯 Saved Revision Tracker "${name}" with ${chapterIds.length} chapters!`);
    }
  }

  function deletePlaylist(playlistId) {
    if (!confirm('Are you sure you want to delete this custom revision tracker? Your master progress records will NOT be lost.')) return;

    customTrackerState.playlists = customTrackerState.playlists.filter(p => p.id !== playlistId);
    if (customTrackerState.activePlaylistId === playlistId) {
      customTrackerState.activePlaylistId = customTrackerState.playlists[0]?.id || null;
    }

    savePlaylists();
    renderPlaylistTabs();
    renderActivePlaylistView();

    if (window.showToast) {
      window.showToast('Revision tracker deleted.');
    }
  }

  // Export functions to window
  window.CustomTracker = {
    customTrackerState,
    loadPlaylists,
    savePlaylists,
    renderPlaylistTabs,
    renderActivePlaylistView,
    switchPlaylist,
    openCreateModal,
    openEditModal,
    closePlaylistModal,
    renderModalChapterList,
    toggleChapterSelection,
    toggleSelectAllSection,
    selectAllCurrentFilter,
    clearAllModalSelection,
    savePlaylistModal,
    deletePlaylist,
    toggleStageInPlaylist,
    quickCompleteChapter,
    studyThisChapter,
    setModalSubjectFilter: function (subId) {
      customTrackerState.modalSubjectFilter = subId;
      renderModalChapterList();
    },
    setModalSearchQuery: function (q) {
      customTrackerState.modalSearchQuery = q;
      renderModalChapterList();
    }
  };

})();
