// ============================================
// AEVO Tracker - Renderer Process (Frontend)
// ============================================

// ============================================
// NAVIGATION SYSTEM
// ============================================
function initNavigation() {
  const navLinks = document.querySelectorAll('.nav-link');
  const pages = document.querySelectorAll('.page');

  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetPage = link.getAttribute('data-page');

      // Update active nav link
      navLinks.forEach(l => l.classList.remove('active'));
      link.classList.add('active');

      // Update active page
      pages.forEach(p => p.classList.remove('active'));
      document.getElementById(`page-${targetPage}`).classList.add('active');

      // Load data if dashboard
      if (targetPage === 'dashboard') {
        loadDashboardStats();
      } else if (targetPage === 'history') {
        loadHistory();
      }
    });
  });
}

// ============================================
// COUNTDOWN TIMER
// ============================================
function startCountdown() {
  function updateTimer() {
    const now = new Date();
    const examDate = new Date('2026-01-07T00:00:00Z');
    const diff = examDate - now;

    let days = Math.floor(diff / (1000 * 60 * 60 * 24));
    let hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    let minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    let seconds = Math.floor((diff % (1000 * 60)) / 1000);

    days = String(days).padStart(2, '0');
    hours = String(hours).padStart(2, '0');
    minutes = String(minutes).padStart(2, '0');
    seconds = String(seconds).padStart(2, '0');

    document.getElementById('days').textContent = days;
    document.getElementById('hours').textContent = hours;
    document.getElementById('minutes').textContent = minutes;
    document.getElementById('seconds').textContent = seconds;
  }

  updateTimer();
  setInterval(updateTimer, 1000);

  // Animate canvas background
  const canvas = document.getElementById('hero-bg');
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    let particles = [];

    for (let i = 0; i < 50; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        radius: Math.random() * 2 + 1
      });
    }

    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';

      particles.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();

        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
      });

      requestAnimationFrame(animate);
    }

    animate();
  }
}

// ============================================
// ACCORDION FUNCTIONALITY
// ============================================
function initAccordions() {
  const headers = document.querySelectorAll('.accordion-header');

  headers.forEach(header => {
    header.addEventListener('click', () => {
      const item = header.parentElement;
      const isOpen = item.classList.contains('open');

      // Toggle this accordion
      if (isOpen) {
        item.classList.remove('open');
      } else {
        item.classList.add('open');
      }
    });
  });
}

// ============================================
// DASHBOARD STATS
// ============================================
async function loadDashboardStats() {
  try {
    const result = await window.api.invoke('db:getDashboardStats');

    if (!result.success) {
      console.error('Failed to load stats:', result.error);
      return;
    }

    const { flashcards, mc, oral, totalHours, streak, todayLogged } = result.data;

    // === FLASHCARDS ===
    document.getElementById('stat-cards-total').textContent = flashcards.totalCards || 0;
    document.getElementById('stat-reviews-total').textContent = flashcards.totalReviews || 0;
    
    const retentionEl = document.getElementById('stat-retention-rate');
    retentionEl.textContent = `${flashcards.retentionRate || 0}%`;
    retentionEl.className = 'stat-value';
    if (flashcards.retentionRate >= 70) retentionEl.classList.add('green');
    else if (flashcards.retentionRate >= 50) retentionEl.classList.add('yellow');
    else retentionEl.classList.add('red');

    // Hardest cards
    const hardestList = document.getElementById('stat-hardest-cards');
    if (flashcards.hardestCards && flashcards.hardestCards.length > 0) {
      hardestList.innerHTML = flashcards.hardestCards
        .map(c => `<li>Karte #${c.card_id} (${c.incorrect_count} falsch)</li>`)
        .join('');
    } else {
      hardestList.innerHTML = '<li>—</li>';
    }

    document.getElementById('stat-cards-due').textContent = '—'; // TODO: Implement spaced repetition logic

    // === MC ===
    document.getElementById('stat-mc-total').textContent = mc.totalQuestions || 0;
    document.getElementById('stat-mc-correct').textContent = mc.totalCorrect || 0;
    document.getElementById('stat-mc-incorrect').textContent = mc.totalIncorrect || 0;

    const accuracyEl = document.getElementById('stat-mc-accuracy');
    accuracyEl.textContent = `${mc.accuracy || 0}%`;
    accuracyEl.className = 'stat-value';
    if (mc.accuracy >= 50) accuracyEl.classList.add('green');
    else accuracyEl.classList.add('red');

    // HF Focus
    const hfFocusEl = document.getElementById('stat-hf-focus');
    const hfTargets = {
      hf1: { min: 75, max: 100 },
      hf2: { min: 75, max: 100 },
      hf3: { min: 200, max: 250 },
      hf4: { min: 50, max: 75 }
    };

    let hfFocusHTML = '<ul style="margin-top: 8px; margin-left: 20px;">';
    Object.keys(hfTargets).forEach(hf => {
      const count = mc.hfBreakdown[hf] || 0;
      const { min, max } = hfTargets[hf];
      const percent = mc.totalQuestions > 0 ? Math.round((count / mc.totalQuestions) * 100) : 0;

      if (count < min) {
        const needed = min - count;
        hfFocusHTML += `<li style="color: #ef4444;"><strong>${hf.toUpperCase()}:</strong> ${percent}% (${count}/${mc.totalQuestions}) — <strong>Noch ${needed} Fragen empfohlen</strong></li>`;
      } else {
        hfFocusHTML += `<li style="color: #10b981;"><strong>${hf.toUpperCase()}:</strong> ${percent}% (${count}/${mc.totalQuestions}) ✓</li>`;
      }
    });
    hfFocusHTML += '</ul>';
    hfFocusEl.innerHTML = hfFocusHTML;

    // === ORAL ===
    document.getElementById('stat-oral-presentations').textContent = oral.presentations || 0;
    document.getElementById('stat-oral-fachgespraeche').textContent = oral.fachgespraeche || 0;
    document.getElementById('stat-oral-questions').textContent = oral.totalQuestions || 0;
    document.getElementById('stat-oral-readiness').textContent = `${oral.readinessScore || 0} / 10`;

    // === BOTTOM STATS ===
    document.getElementById('stat-total-hours').textContent = `${totalHours.toFixed(1)} / 100.0 Stunden`;
    document.getElementById('stat-streak').textContent = `${streak} Tage`;
    document.getElementById('stat-today-logged').textContent = todayLogged ? '✅' : '❌';

  } catch (err) {
    console.error('Error loading dashboard stats:', err);
  }
}

// ============================================
// FLASHCARD FORM
// ============================================
function initFlashcardForm() {
  const form = document.getElementById('form-flashcards');
  const dateInput = document.getElementById('fc-date');
  const errorEl = document.getElementById('fc-error');
  const submitBtn = form.querySelector('button[type="submit"]');

  // Set today as default
  dateInput.value = new Date().toISOString().split('T')[0];

  // Reset button
  document.getElementById('fc-reset').addEventListener('click', () => {
    form.reset();
    dateInput.value = new Date().toISOString().split('T')[0];
    errorEl.classList.remove('visible');
    errorEl.textContent = '';
  });

  // Submit
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorEl.classList.remove('visible');
    errorEl.textContent = '';

    // Disable submit button to prevent double-submission
    submitBtn.disabled = true;
    submitBtn.textContent = 'Lädt...';

    const date = dateInput.value;
    const cardsCreated = parseInt(document.getElementById('fc-created').value) || 0;
    const correctText = document.getElementById('fc-correct').value.trim();
    const incorrectText = document.getElementById('fc-incorrect').value.trim();

    // Parse IDs
    const correctIds = correctText ? correctText.split(',').map(s => parseInt(s.trim())).filter(n => !isNaN(n)) : [];
    const incorrectIds = incorrectText ? incorrectText.split(',').map(s => parseInt(s.trim())).filter(n => !isNaN(n)) : [];

    // Validate
    if (cardsCreated === 0 && correctIds.length === 0 && incorrectIds.length === 0) {
      errorEl.textContent = 'Bitte mindestens ein Feld ausfüllen';
      errorEl.classList.add('visible');
      submitBtn.disabled = false;
      submitBtn.textContent = 'Session Loggen';
      return;
    }

    try {
      // Submit
      const result = await window.api.invoke('db:logFlashcards', {
        date,
        cardsCreated,
        correctIds,
        incorrectIds
      });

      if (result.success) {
        // Show success message
        errorEl.textContent = '✅ Karteikarten-Session erfolgreich geloggt!';
        errorEl.style.background = '#d1fae5';
        errorEl.style.color = '#065f46';
        errorEl.classList.add('visible');

        // Reset form
        form.reset();
        dateInput.value = new Date().toISOString().split('T')[0];

        // Hide success message after 3 seconds
        setTimeout(() => {
          errorEl.classList.remove('visible');
          errorEl.textContent = '';
          errorEl.style.background = '';
          errorEl.style.color = '';
        }, 3000);

        // Reload dashboard if visible
        if (document.getElementById('page-dashboard').classList.contains('active')) {
          loadDashboardStats();
        }
      } else {
        errorEl.textContent = result.error;
        errorEl.style.background = '#fee2e2';
        errorEl.style.color = '#dc2626';
        errorEl.classList.add('visible');
      }
    } catch (err) {
      errorEl.textContent = `Fehler: ${err.message}`;
      errorEl.style.background = '#fee2e2';
      errorEl.style.color = '#dc2626';
      errorEl.classList.add('visible');
    } finally {
      // CRITICAL: Always re-enable the submit button
      submitBtn.disabled = false;
      submitBtn.textContent = 'Session Loggen';
    }
  });
}

// ============================================
// MC FORM
// ============================================
function initMCForm() {
  const form = document.getElementById('form-mc');
  const dateInput = document.getElementById('mc-date');
  const errorEl = document.getElementById('mc-error');
  const liveTotal = document.getElementById('mc-live-total');
  const liveAccuracy = document.getElementById('mc-live-accuracy');
  const submitBtn = form.querySelector('button[type="submit"]');

  // Set today as default
  dateInput.value = new Date().toISOString().split('T')[0];

  // Live summary update
  const mcInputs = [
    'mc-hf1-correct', 'mc-hf1-incorrect',
    'mc-hf2-correct', 'mc-hf2-incorrect',
    'mc-hf3-correct', 'mc-hf3-incorrect',
    'mc-hf4-correct', 'mc-hf4-incorrect'
  ];

  function updateLiveSummary() {
    let totalCorrect = 0;
    let totalIncorrect = 0;

    mcInputs.forEach(id => {
      const value = parseInt(document.getElementById(id).value) || 0;
      if (id.includes('correct')) totalCorrect += value;
      else totalIncorrect += value;
    });

    const total = totalCorrect + totalIncorrect;
    const accuracy = total > 0 ? Math.round((totalCorrect / total) * 100) : 0;

    liveTotal.textContent = total;
    liveAccuracy.textContent = `${accuracy}%`;
  }

  mcInputs.forEach(id => {
    document.getElementById(id).addEventListener('input', updateLiveSummary);
  });

  // Reset button
  document.getElementById('mc-reset').addEventListener('click', () => {
    form.reset();
    dateInput.value = new Date().toISOString().split('T')[0];
    errorEl.classList.remove('visible');
    errorEl.textContent = '';
    updateLiveSummary();
  });

  // Submit
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorEl.classList.remove('visible');
    errorEl.textContent = '';

    // Disable submit button
    submitBtn.disabled = true;
    submitBtn.textContent = 'Lädt...';

    const date = dateInput.value;
    const data = {
      hf1: {
        correct: parseInt(document.getElementById('mc-hf1-correct').value) || 0,
        incorrect: parseInt(document.getElementById('mc-hf1-incorrect').value) || 0
      },
      hf2: {
        correct: parseInt(document.getElementById('mc-hf2-correct').value) || 0,
        incorrect: parseInt(document.getElementById('mc-hf2-incorrect').value) || 0
      },
      hf3: {
        correct: parseInt(document.getElementById('mc-hf3-correct').value) || 0,
        incorrect: parseInt(document.getElementById('mc-hf3-incorrect').value) || 0
      },
      hf4: {
        correct: parseInt(document.getElementById('mc-hf4-correct').value) || 0,
        incorrect: parseInt(document.getElementById('mc-hf4-incorrect').value) || 0
      }
    };

    // Validate at least 1 question
    const total = Object.values(data).reduce((sum, hf) => sum + hf.correct + hf.incorrect, 0);
    if (total === 0) {
      errorEl.textContent = 'Bitte mindestens eine Frage eingeben';
      errorEl.style.background = '#fee2e2';
      errorEl.style.color = '#dc2626';
      errorEl.classList.add('visible');
      submitBtn.disabled = false;
      submitBtn.textContent = 'Session Loggen';
      return;
    }

    try {
      // Submit
      const result = await window.api.invoke('db:logMC', { date, data });

      if (result.success) {
        // Show success message
        errorEl.textContent = '✅ MC-Session erfolgreich geloggt!';
        errorEl.style.background = '#d1fae5';
        errorEl.style.color = '#065f46';
        errorEl.classList.add('visible');

        // Reset form
        form.reset();
        dateInput.value = new Date().toISOString().split('T')[0];
        updateLiveSummary();

        // Hide success message after 3 seconds
        setTimeout(() => {
          errorEl.classList.remove('visible');
          errorEl.textContent = '';
          errorEl.style.background = '';
          errorEl.style.color = '';
        }, 3000);

        // Reload dashboard if visible
        if (document.getElementById('page-dashboard').classList.contains('active')) {
          loadDashboardStats();
        }
      } else {
        errorEl.textContent = result.error;
        errorEl.style.background = '#fee2e2';
        errorEl.style.color = '#dc2626';
        errorEl.classList.add('visible');
      }
    } catch (err) {
      errorEl.textContent = `Fehler: ${err.message}`;
      errorEl.style.background = '#fee2e2';
      errorEl.style.color = '#dc2626';
      errorEl.classList.add('visible');
    } finally {
      // CRITICAL: Always re-enable the submit button
      submitBtn.disabled = false;
      submitBtn.textContent = 'Session Loggen';
    }
  });

  // Initialize summary
  updateLiveSummary();
}

// ============================================
// ORAL FORM
// ============================================
function initOralForm() {
  const form = document.getElementById('form-oral');
  const dateInput = document.getElementById('oral-date');
  const typeSelect = document.getElementById('oral-type');
  const presentationFields = document.getElementById('oral-presentation-fields');
  const fachgespraechFields = document.getElementById('oral-fachgespraech-fields');
  const errorEl = document.getElementById('oral-error');
  const submitBtn = form.querySelector('button[type="submit"]');

  // Set today as default
  dateInput.value = new Date().toISOString().split('T')[0];

  // Show/hide conditional fields
  typeSelect.addEventListener('change', () => {
    const type = typeSelect.value;
    presentationFields.style.display = type === 'presentation' ? 'block' : 'none';
    fachgespraechFields.style.display = type === 'fachgespraech' ? 'block' : 'none';
  });

  // Reset button
  document.getElementById('oral-reset').addEventListener('click', () => {
    form.reset();
    dateInput.value = new Date().toISOString().split('T')[0];
    errorEl.classList.remove('visible');
    errorEl.textContent = '';
    presentationFields.style.display = 'none';
    fachgespraechFields.style.display = 'none';
  });

  // Submit
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorEl.classList.remove('visible');
    errorEl.textContent = '';

    // Disable submit button
    submitBtn.disabled = true;
    submitBtn.textContent = 'Lädt...';

    const date = dateInput.value;
    const type = typeSelect.value;
    const duration = parseInt(document.getElementById('oral-duration').value);

    if (!type) {
      errorEl.textContent = 'Bitte Typ auswählen';
      errorEl.style.background = '#fee2e2';
      errorEl.style.color = '#dc2626';
      errorEl.classList.add('visible');
      submitBtn.disabled = false;
      submitBtn.textContent = 'Session Loggen';
      return;
    }

    const data = { type, duration };

    if (type === 'presentation') {
      data.rating = parseInt(document.getElementById('oral-rating').value) || null;
    } else {
      const questions = parseInt(document.getElementById('oral-questions').value) || 0;
      const correct = parseInt(document.getElementById('oral-correct').value) || 0;
      const incorrect = parseInt(document.getElementById('oral-incorrect').value) || 0;

      // Validate
      if (questions !== correct + incorrect) {
        errorEl.textContent = 'Richtig + Falsch muss gleich Anzahl Fragen sein';
        errorEl.style.background = '#fee2e2';
        errorEl.style.color = '#dc2626';
        errorEl.classList.add('visible');
        submitBtn.disabled = false;
        submitBtn.textContent = 'Session Loggen';
        return;
      }

      data.questions = questions;
      data.correct = correct;
      data.incorrect = incorrect;
    }

    try {
      // Submit
      const result = await window.api.invoke('db:logOral', { date, data });

      if (result.success) {
        // Show success message
        errorEl.textContent = '✅ Mündliche-Session erfolgreich geloggt!';
        errorEl.style.background = '#d1fae5';
        errorEl.style.color = '#065f46';
        errorEl.classList.add('visible');

        // Reset form
        form.reset();
        dateInput.value = new Date().toISOString().split('T')[0];
        presentationFields.style.display = 'none';
        fachgespraechFields.style.display = 'none';

        // Hide success message after 3 seconds
        setTimeout(() => {
          errorEl.classList.remove('visible');
          errorEl.textContent = '';
          errorEl.style.background = '';
          errorEl.style.color = '';
        }, 3000);

        // Reload dashboard if visible
        if (document.getElementById('page-dashboard').classList.contains('active')) {
          loadDashboardStats();
        }
      } else {
        errorEl.textContent = result.error;
        errorEl.style.background = '#fee2e2';
        errorEl.style.color = '#dc2626';
        errorEl.classList.add('visible');
      }
    } catch (err) {
      errorEl.textContent = `Fehler: ${err.message}`;
      errorEl.style.background = '#fee2e2';
      errorEl.style.color = '#dc2626';
      errorEl.classList.add('visible');
    } finally {
      // CRITICAL: Always re-enable the submit button
      submitBtn.disabled = false;
      submitBtn.textContent = 'Session Loggen';
    }
  });
}

// ============================================
// HISTORY
// ============================================
async function loadHistory() {
  try {
    const result = await window.api.invoke('db:getHistory');

    if (!result.success) {
      console.error('Failed to load history:', result.error);
      return;
    }

    const history = result.data;
    const tbody = document.getElementById('history-tbody');

    if (history.length === 0) {
      tbody.innerHTML = '<tr><td colspan="3" class="empty-state">Noch keine Sessions geloggt</td></tr>';
      return;
    }

    tbody.innerHTML = history.map(row => `
      <tr data-type="${row.type}">
        <td>${row.date}</td>
        <td>${row.type}</td>
        <td>${row.details}</td>
      </tr>
    `).join('');

  } catch (err) {
    console.error('Error loading history:', err);
  }
}

function initHistoryFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Update active button
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      // Filter rows
      const filter = btn.getAttribute('data-filter');
      const rows = document.querySelectorAll('#history-tbody tr');

      rows.forEach(row => {
        if (filter === 'all') {
          row.classList.remove('hidden');
        } else {
          const rowType = row.getAttribute('data-type');
          if (rowType === filter) {
            row.classList.remove('hidden');
          } else {
            row.classList.add('hidden');
          }
        }
      });
    });
  });
}

// ============================================
// INITIALIZATION
// ============================================
document.addEventListener('DOMContentLoaded', () => {
  console.log('🚀 AEVO Tracker loaded');

  // Initialize all components
  initNavigation();
  startCountdown();
  initAccordions();
  initFlashcardForm();
  initMCForm();
  initOralForm();
  initHistoryFilters();

  // Load initial dashboard stats
  loadDashboardStats();
});
