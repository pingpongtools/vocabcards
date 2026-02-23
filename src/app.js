// ============================================
// EnglishMaster — Main App (Router)
// ============================================

import './styles/index.css';
import './styles/animations.css';
import './styles/components.css';

import { renderFlashcards, initFlashcards } from './pages/flashcards.js';
import { renderManage, initManage } from './pages/manage.js';
import { renderMistakes, initMistakes } from './pages/mistakes.js';
import { renderDashboard, initDashboard } from './pages/dashboard.js';
import { loadProgress } from './storage.js';

const routes = {
    flashcards: { render: renderFlashcards, init: () => initFlashcards(false) },
    'flashcards-mistakes': { render: renderFlashcards, init: () => initFlashcards(true) },
    manage: { render: renderManage, init: initManage },
    mistakes: { render: renderMistakes, init: initMistakes },
    dashboard: { render: renderDashboard, init: initDashboard },
};

let navigating = false;
function navigate(page) {
    if (navigating) return; // prevent double-navigate
    navigating = true;

    if (!routes[page]) page = 'flashcards';

    const content = document.getElementById('content');
    content.innerHTML = routes[page].render();

    const initFn = routes[page].init;
    if (initFn) {
        Promise.resolve(initFn()).finally(() => { navigating = false; });
    } else {
        navigating = false;
    }

    // Update nav active — treat flashcards-mistakes as flashcards for nav highlight
    const navPage = page === 'flashcards-mistakes' ? 'flashcards' : page;
    document.querySelectorAll('.nav-link').forEach(link =>
        link.classList.toggle('active', link.dataset.page === navPage));
    document.querySelectorAll('.tab-link').forEach(link =>
        link.classList.toggle('active', link.dataset.page === navPage));

    // Update streak
    loadProgress().then(data => {
        const el = document.getElementById('streak-count');
        if (el) el.textContent = `${data.streak} 天连续`;
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function getPageFromHash() {
    return window.location.hash.replace('#', '') || 'flashcards';
}

window.addEventListener('hashchange', () => navigate(getPageFromHash()));

// Use only ONE init path to avoid double-navigate
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => navigate(getPageFromHash()));
} else {
    navigate(getPageFromHash());
}
