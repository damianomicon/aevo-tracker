// ============================================
// AEVO Tracker - Renderer Process (Frontend)
// ============================================
// Purpose: Handle UI interactions, modal, and database calls
// Modularity: Separated UI logic, event handlers, and IPC calls

let currentSessionType = '';

/**
 * Live countdown timer (updates every second)
 */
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
}


/**
 * Handle navigation between pages
 */
function setupNavigation() {
  const navButtons = document.querySelectorAll('.nav-btn');
  const pages = document.querySelectorAll('.page');

  navButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const pageId = btn.getAttribute('data-page');

      navButtons.forEach((b) => b.classList.remove('active'));
      pages.forEach((p) => p.classList.remove('active'));

      btn.classList.add('active');
      document.getElementById(pageId).classList.add('active');
    });
  });
}

/**
 * Open modal for session logging
 */
function setupLogButtons() {
  const logButtons = document.querySelectorAll('.log-btn');
  const modal = document.getElementById('session-modal');
  const closeBtn = document.querySelector('.close-btn');
  const modalTypeDisplay = document.getElementById('modal-type');

  logButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentSessionType = btn.getAttribute('data-type');
      
      const typeLabels = {
        flashcards: 'Karteikarten',
        mc: 'MC-Fragen',
        oral: 'Mündlich',
      };

      modalTypeDisplay.textContent = typeLabels[currentSessionType] || 'Session';
      modal.classList.add('show');
    });
  });

  closeBtn.addEventListener('click', () => {
    modal.classList.remove('show');
  });

  window.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.classList.remove('show');
    }
  });
}

/**
 * Submit session to database via IPC
 */
function setupSessionSubmit() {
  const submitBtn = document.getElementById('submit-session-btn');
  const durationInput = document.getElementById('duration-input');
  const modal = document.getElementById('session-modal');

  submitBtn.addEventListener('click', async () => {
    const duration = parseInt(durationInput.value);

    if (!duration || duration < 1) {
      alert('Bitte gib eine gültige Dauer ein (min. 1 Minute).');
      return;
    }

    const result = await window.api.invoke('db:logSession', {
      type: currentSessionType,
      duration: duration,
    });

    if (result.success) {
      alert(`Session erfolgreich gespeichert! ID: ${result.id}`);
      modal.classList.remove('show');
      durationInput.value = '';
      loadStats(); // Refresh dashboard stats
    } else {
      alert(`Fehler beim Speichern: ${result.error}`);
    }
  });
}

/**
 * Load and display stats on dashboard
 */
async function loadStats() {
  const result = await window.api.invoke('db:getStats');

  if (result.success) {
    const { sessions, totalMinutes } = result.data;
    const totalSessions = sessions.reduce((sum, s) => sum + s.count, 0);

    document.getElementById('total-sessions').textContent = totalSessions;
    document.getElementById('total-minutes').textContent = totalMinutes;
  } else {
    console.error('Failed to load stats:', result.error);
  }
}

/**
 * Initialize app on page load
 */
document.addEventListener('DOMContentLoaded', () => {
  console.log('🚀 AEVO Tracker started');
  startCountdown();
  setupNavigation();
  setupLogButtons();
  setupSessionSubmit();
  loadStats();
});
// ======= DASHBOARD HERO CANVAS ANIMATION ========
document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('hero-bg');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  function resizeCanvas() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  let waveOffset = 0;

  function drawBackground() {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Wavy background
    let amplitude = h * 0.18;
    let freq = 2;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, h * 0.6);
    for (let x = 0; x <= w; x += 5) {
      let y =
        h * 0.6 +
        amplitude *
          Math.sin((x / w) * freq * Math.PI * 2 + waveOffset);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255,255,255,0.11)';
    ctx.fill();

    // Circle blobs
    for (let i = 0; i < 2; i++) {
      ctx.beginPath();
      let cx = w * (0.15 + 0.6 * i);
      let cy = h * (0.24 + 0.07 * i);
      let r = h * (0.16 + 0.08 * Math.sin(waveOffset + i));
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle =
        i === 0
          ? 'rgba(59, 130, 246, .12)'
          : 'rgba(6,182,212, .12)';
      ctx.fill();
    }

    ctx.restore();
    waveOffset += 0.027;
    requestAnimationFrame(drawBackground);
  }
  drawBackground();
});
