// ============================================
// AEVO Tracker - Renderer Process (Frontend)
// ============================================
// Purpose: Handle UI interactions and countdown timer
// Modularity: Only UI logic here, calculations in helpers

/**
 * Live countdown timer (updates every second)
 */
function startCountdown() {
  function updateTimer() {
    // Placeholder for now - we'll connect to main.js helper in next step
    const now = new Date();
    const examDate = new Date('2026-01-07T00:00:00Z');
    const diff = examDate - now;

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    const timerEl = document.getElementById('timer');
    timerEl.textContent = `${days} Tage, ${hours} Std., ${minutes} Min., ${seconds} Sek.`;

    // Update color based on days remaining
    if (days > 30) {
      timerEl.style.color = '#10b981'; // Green
    } else if (days > 15) {
      timerEl.style.color = '#f59e0b'; // Yellow
    } else {
      timerEl.style.color = '#ef4444'; // Red
    }
  }

  updateTimer(); // Call once immediately
  setInterval(updateTimer, 1000); // Then every second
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

      // Remove active class from all buttons and pages
      navButtons.forEach((b) => b.classList.remove('active'));
      pages.forEach((p) => p.classList.remove('active'));

      // Add active class to clicked button and corresponding page
      btn.classList.add('active');
      document.getElementById(pageId).classList.add('active');
    });
  });
}

/**
 * Initialize app on page load
 */
document.addEventListener('DOMContentLoaded', () => {
  console.log('🚀 AEVO Tracker started');
  startCountdown();
  setupNavigation();
});
