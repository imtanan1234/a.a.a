(function() {
  // ----- STORAGE KEY PREFIX -----
  const STORAGE_PREFIX = 'studyflow_';

  // ----- SECTION DEFINITIONS -----
  const sections = [
    { key: 'school', label: 'School' },
    { key: 'hometutor', label: 'Home Tutor' },
    { key: 'selfstudy', label: 'Self Study' }
  ];

  // ----- HELPER: get element by section key + suffix -----
  // Example: getEl('school', 'note') -> document.getElementById('note-school')
  const getEl = (sectionKey, suffix) => document.getElementById(`${suffix}-${sectionKey}`);

  // ----- BASIC HTML ESCAPE (prevents XSS in subject names) -----
  function escapeHtml(str) {
    return str.replace(/[&<>"]/g, function(m) {
      if (m === '&') return '&amp;';
      if (m === '<') return '&lt;';
      if (m === '>') return '&gt;';
      if (m === '"') return '&quot;';
      return m;
    });
  }

  // ============================================================
  //  NOTES & ROUTINES  (textarea, saved on every keystroke)
  // ============================================================
  function initNotesAndRoutines() {
    sections.forEach(({ key }) => {
      // --- Note textarea ---
      const noteEl = getEl(key, 'note');
      const savedNote = localStorage.getItem(`${STORAGE_PREFIX}note_${key}`);
      if (savedNote) noteEl.value = savedNote;

      noteEl.addEventListener('input', (e) => {
        localStorage.setItem(`${STORAGE_PREFIX}note_${key}`, e.target.value);
      });

      // --- Routine textarea ---
      const routineEl = getEl(key, 'routine');
      const savedRoutine = localStorage.getItem(`${STORAGE_PREFIX}routine_${key}`);
      if (savedRoutine) routineEl.value = savedRoutine;

      routineEl.addEventListener('input', (e) => {
        localStorage.setItem(`${STORAGE_PREFIX}routine_${key}`, e.target.value);
      });
    });
  }

  // ============================================================
  //  SUBJECTS  (add / remove / render, saved as JSON array)
  // ============================================================

  // Load subjects array for a section from localStorage
  function loadSubjects(sectionKey) {
    const stored = localStorage.getItem(`${STORAGE_PREFIX}subjects_${sectionKey}`);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        return Array.isArray(parsed) ? parsed : [];
      } catch (e) {
        return [];
      }
    }
    return [];
  }

  // Save subjects array for a section
  function saveSubjects(sectionKey, subjectsArray) {
    localStorage.setItem(
      `${STORAGE_PREFIX}subjects_${sectionKey}`,
      JSON.stringify(subjectsArray)
    );
  }

  // Render the subject tags for a given section
  function renderSubjects(sectionKey) {
    const subjectsListEl = getEl(sectionKey, 'subjects-list');
    const countBadgeEl = getEl(sectionKey, 'count');
    const subjects = loadSubjects(sectionKey);

    // Clear existing tags
    subjectsListEl.innerHTML = '';

    if (subjects.length === 0) {
      const emptyMsg = document.createElement('div');
      emptyMsg.className = 'empty-subjects';
      emptyMsg.textContent = 'No subjects added yet';
      subjectsListEl.appendChild(emptyMsg);
    } else {
      subjects.forEach((subject, index) => {
        const tag = document.createElement('div');
        tag.className = 'subject-tag';
        tag.innerHTML = `
          <span>${escapeHtml(subject)}</span>
          <button data-index="${index}" data-section="${sectionKey}" title="Remove subject">&times;</button>
        `;

        // Attach remove handler to the × button
        const btn = tag.querySelector('button');
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const idx = Number(btn.dataset.index);
          const section = btn.dataset.section;
          removeSubject(section, idx);
        });

        subjectsListEl.appendChild(tag);
      });
    }

    // Update the count badge
    if (countBadgeEl) {
      countBadgeEl.textContent = subjects.length;
    }
  }

  // Remove a subject by its index
  function removeSubject(sectionKey, index) {
    const subjects = loadSubjects(sectionKey);
    if (index >= 0 && index < subjects.length) {
      subjects.splice(index, 1);
      saveSubjects(sectionKey, subjects);
      renderSubjects(sectionKey);
    }
  }

  // Add a subject from the input field
  function addSubject(sectionKey) {
    const inputEl = getEl(sectionKey, 'subject-input');
    const subjectName = inputEl.value.trim();

    if (subjectName === '') {
      inputEl.focus();
      return;
    }

    const subjects = loadSubjects(sectionKey);
    subjects.push(subjectName);
    saveSubjects(sectionKey, subjects);
    renderSubjects(sectionKey);

    // Clear input and refocus for quick adding
    inputEl.value = '';
    inputEl.focus();
  }

  // Wire up all subject inputs + buttons for each section
  function initSubjects() {
    sections.forEach(({ key }) => {
      // First render (load saved subjects)
      renderSubjects(key);

      const addBtn = getEl(key, 'add-subject-btn');
      const inputEl = getEl(key, 'subject-input');

      // Click "+" to add
      addBtn.addEventListener('click', () => addSubject(key));

      // Press Enter in the input to add
      inputEl.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          addSubject(key);
        }
      });
    });
  }

  // ============================================================
  //  INITIALIZE EVERYTHING
  // ============================================================
  function init() {
    initNotesAndRoutines();
    initSubjects();
  }

  // Run after DOM is ready
  document.addEventListener('DOMContentLoaded', init);
})();
