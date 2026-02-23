// ============================================
// EnglishMaster — Dashboard / Stats Page
// ============================================

import { loadProgress, loadVocab } from '../storage.js';

const quotes = [
  { text: 'The secret of getting ahead is getting started.', author: 'Mark Twain' },
  { text: 'A different language is a different vision of life.', author: 'Federico Fellini' },
  { text: 'One language sets you in a corridor for life. Two languages open every door along the way.', author: 'Frank Smith' },
  { text: 'The limits of my language mean the limits of my world.', author: 'Ludwig Wittgenstein' },
];

let cachedProgress = null;
let cachedVocab = null;
let expandedSessionIdx = null; // which session detail is open

export function renderDashboard() {
  return '<div class="page-enter" id="dash-root"><p style="text-align:center;padding:2rem;color:var(--text-secondary);">加载中...</p></div>';
}

export async function initDashboard() {
  expandedSessionIdx = null;
  [cachedProgress, cachedVocab] = await Promise.all([loadProgress(), loadVocab()]);
  render();

  // Bind click handler ONCE via delegation on content container
  const content = document.getElementById('content');
  const handler = (e) => {
    const row = e.target.closest('[data-session-idx]');
    if (row) {
      const idx = parseInt(row.dataset.sessionIdx);
      expandedSessionIdx = expandedSessionIdx === idx ? null : idx;
      render();
    }
  };
  // Remove old handler if any, then add new one
  content.removeEventListener('click', content._dashHandler);
  content._dashHandler = handler;
  content.addEventListener('click', handler);
}

function fmtDate(iso) {
  const d = new Date(iso);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  return `${mm}-${dd} ${hh}:${mi}`;
}

function render() {
  const progress = cachedProgress;
  const vocab = cachedVocab;
  const root = document.getElementById('dash-root') || document.getElementById('content');

  const totalItems = vocab.length;
  const learnedCount = progress.learnedWords.length;
  const masteredCount = Object.values(progress.flashcardProgress).filter(p => p.level >= 4).length;
  const quote = quotes[Math.floor(Math.random() * quotes.length)];

  // All sessions, newest first
  const allSessions = (progress.sessions || []).slice().reverse();

  const sessionsHtml = allSessions.length > 0 ? `
    <div style="margin-top:var(--space-xl);">
      <h3 class="section-title">📋 练习记录（${allSessions.length} 次）</h3>
      ${allSessions.map((s, idx) => {
    const pct = s.total > 0 ? Math.round((s.known / s.total) * 100) : 0;
    const isExpanded = expandedSessionIdx === idx;
    const hasItems = s.items && s.items.length > 0;
    const pctColor = pct >= 80 ? 'var(--color-green)' : pct >= 50 ? 'var(--color-yellow, #f59e0b)' : 'var(--color-red)';

    let detailHtml = '';
    if (isExpanded && hasItems) {
      const correctItems = s.items.filter(i => i.correct);
      const wrongItems = s.items.filter(i => !i.correct);
      detailHtml = `
            <div style="margin-top:var(--space-md);border-top:1px solid rgba(255,255,255,0.06);padding-top:var(--space-md);">
              ${wrongItems.length > 0 ? `
                <div style="margin-bottom:var(--space-md);">
                  <div style="font-size:0.8rem;color:var(--color-red);margin-bottom:var(--space-sm);font-weight:600;">❌ 答错（${wrongItems.length}）</div>
                  ${wrongItems.map(i => `
                    <div style="display:flex;justify-content:space-between;padding:6px 0;font-size:0.85rem;border-bottom:1px solid rgba(255,255,255,0.04);">
                      <span style="font-weight:600;font-family:var(--font-en);">${i.en}</span>
                      <span style="color:var(--text-secondary);">${i.meaning}</span>
                    </div>
                  `).join('')}
                </div>
              ` : ''}
              ${correctItems.length > 0 ? `
                <div>
                  <div style="font-size:0.8rem;color:var(--color-green);margin-bottom:var(--space-sm);font-weight:600;">✅ 答对（${correctItems.length}）</div>
                  ${correctItems.map(i => `
                    <div style="display:flex;justify-content:space-between;padding:6px 0;font-size:0.85rem;border-bottom:1px solid rgba(255,255,255,0.04);">
                      <span style="font-weight:600;font-family:var(--font-en);">${i.en}</span>
                      <span style="color:var(--text-secondary);">${i.meaning}</span>
                    </div>
                  `).join('')}
                </div>
              ` : ''}
            </div>`;
    } else if (isExpanded && !hasItems) {
      detailHtml = `
            <div style="margin-top:var(--space-md);border-top:1px solid rgba(255,255,255,0.06);padding-top:var(--space-md);text-align:center;color:var(--text-muted);font-size:0.85rem;">
              该记录没有保存详细数据
            </div>`;
    }

    return `
        <div class="glass-card-static session-row ${isExpanded ? 'session-expanded' : ''}" data-session-idx="${idx}" style="padding:var(--space-md);margin-bottom:var(--space-sm);cursor:pointer;transition:all 0.2s ease;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <div style="display:flex;align-items:center;gap:var(--space-md);">
              <span style="font-size:0.85rem;color:var(--text-secondary);">${fmtDate(s.date)}</span>
              <span style="font-size:0.8rem;">共 ${s.total} 题</span>
            </div>
            <div style="display:flex;align-items:center;gap:var(--space-md);">
              <span style="color:var(--color-green);font-size:0.85rem;">✓${s.known}</span>
              <span style="color:var(--color-red);font-size:0.85rem;">✗${s.unknown}</span>
              <span style="font-weight:700;color:${pctColor};min-width:40px;text-align:right;">${pct}%</span>
              <span style="font-size:0.7rem;color:var(--text-muted);transition:transform 0.2s;${isExpanded ? 'transform:rotate(180deg);' : ''}">${hasItems ? '▼' : ''}</span>
            </div>
          </div>
          ${detailHtml}
        </div>`;
  }).join('')}
    </div>
  ` : '';

  root.innerHTML = `
    <div class="page-enter" id="dash-root">
      <div class="page-header">
        <h1 class="page-title">学习统计 📊</h1>
      </div>

      <div class="glass-card-static" style="margin-bottom:var(--space-lg);border-left:3px solid var(--color-primary);">
        <p style="font-family:var(--font-en);font-style:italic;color:var(--text-secondary);font-size:0.95rem;">"${quote.text}"</p>
        <p style="font-family:var(--font-en);font-size:0.8rem;color:var(--text-muted);margin-top:var(--space-sm);">— ${quote.author}</p>
      </div>

      <div class="stats-grid stagger-children">
        <div class="glass-card stat-card">
          <div class="stat-icon-wrap" style="background:rgba(99,102,241,0.15);">📖</div>
          <div class="stat-info"><div class="stat-value">${totalItems}</div><div class="stat-label">总词库</div></div>
        </div>
        <div class="glass-card stat-card">
          <div class="stat-icon-wrap" style="background:rgba(16,185,129,0.15);">✅</div>
          <div class="stat-info"><div class="stat-value">${learnedCount}</div><div class="stat-label">已学</div></div>
        </div>
        <div class="glass-card stat-card">
          <div class="stat-icon-wrap" style="background:rgba(245,158,11,0.15);">🔥</div>
          <div class="stat-info"><div class="stat-value">${progress.streak}</div><div class="stat-label">连续天数</div></div>
        </div>
        <div class="glass-card stat-card">
          <div class="stat-icon-wrap" style="background:rgba(236,72,153,0.15);">🏆</div>
          <div class="stat-info"><div class="stat-value">${masteredCount}</div><div class="stat-label">已掌握</div></div>
        </div>
      </div>

      <div style="margin-top:var(--space-xl);text-align:center;">
        <a href="#flashcards" class="btn btn-primary btn-lg ripple-btn">🃏 开始练习</a>
      </div>

      ${sessionsHtml}
    </div>`;
}
