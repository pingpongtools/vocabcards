// ============================================
// EnglishMaster — 错题集 (Mistakes Collection)
// ============================================

import { loadVocab, getMistakes, removeMistake, invalidateCache } from '../storage.js';

let vocab = [];
let mistakes = {};
let loading = true;

export function renderMistakes() {
  return `<div class="page-enter" id="mistakes-root"><p style="text-align:center;padding:2rem;color:var(--text-secondary);">加载中...</p></div>`;
}

export async function initMistakes() {
  loading = true;
  [vocab, mistakes] = await Promise.all([loadVocab(), getMistakes()]);
  loading = false;
  render();
}

function fmtDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  return `${mm}-${dd} ${hh}:${mi}`;
}

function render() {
  const root = document.getElementById('mistakes-root') || document.getElementById('content');

  // Build list of mistake items with vocab details
  const mistakeIds = Object.keys(mistakes);
  const items = mistakeIds.map(id => {
    const v = vocab.find(w => w.id === id);
    if (!v) return null;
    return { ...v, wrongCount: mistakes[id].wrongCount, lastWrong: mistakes[id].lastWrong };
  }).filter(Boolean);

  // Sort: most wrong first, then most recent
  items.sort((a, b) => b.wrongCount - a.wrongCount || new Date(b.lastWrong) - new Date(a.lastWrong));

  const emptyState = `
    <div style="text-align:center;padding:var(--space-2xl);">
      <div style="font-size:4rem;margin-bottom:var(--space-lg);">🎉</div>
      <h2 style="margin-bottom:var(--space-md);">错题集为空！</h2>
      <p style="color:var(--text-secondary);margin-bottom:var(--space-xl);">太棒了，你还没有答错的词。去练习一下吧！</p>
      <a href="#flashcards" class="btn btn-primary btn-lg">🃏 开始练习</a>
    </div>`;

  root.innerHTML = `
    <div class="page-enter" id="mistakes-root">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:var(--space-lg);flex-wrap:wrap;gap:var(--space-sm);">
        <div>
          <h1 class="page-title" style="margin:0;">📛 错题集</h1>
          <p style="color:var(--text-secondary);font-size:0.85rem;margin-top:2px;">共 ${items.length} 个需要加强的词</p>
        </div>
        ${items.length > 0 ? `
          <button class="btn btn-primary ripple-btn" id="btn-practice-mistakes">🔥 专项练习</button>
        ` : ''}
      </div>

      ${items.length === 0 ? emptyState : `
        <div class="vocab-list stagger-children">
          ${items.map(v => {
    const lc = v.level === 'beginner' ? 'beginner' : v.level === 'intermediate' ? 'intermediate' : 'advanced';
    const ll = v.level === 'beginner' ? '初级' : v.level === 'intermediate' ? '中级' : '高级';
    return `
            <div class="glass-card vocab-row" data-id="${v.id}">
              <div style="flex:1;min-width:0;">
                <div style="display:flex;align-items:center;gap:var(--space-sm);margin-bottom:2px;">
                  <span style="font-weight:700;font-family:var(--font-en);">${v.en}</span>
                  <span class="badge badge-${lc}" style="font-size:0.65rem;">${ll}</span>
                  <span style="font-size:0.7rem;color:var(--text-muted);">${v.type === 'phrase' ? '💬' : '📝'}</span>
                  <span class="badge" style="font-size:0.6rem;background:rgba(6,182,212,0.12);color:var(--color-cyan);border:1px solid rgba(6,182,212,0.2);">${v.domain || '通用'}</span>
                </div>
                <div style="font-size:0.85rem;color:var(--text-secondary);">${v.meaning}</div>
                <div style="display:flex;gap:var(--space-lg);margin-top:4px;font-size:0.7rem;color:var(--text-muted);">
                  <span style="color:var(--color-red);">错 ${v.wrongCount} 次</span>
                  <span>最近: ${fmtDate(v.lastWrong)}</span>
                </div>
              </div>
              <button class="btn btn-sm btn-secondary remove-mistake-btn" data-remove-id="${v.id}" title="移出错题集">✅ 已掌握</button>
            </div>`;
  }).join('')}
        </div>
      `}
    </div>`;

  bindEvents();
}

function bindEvents() {
  const root = document.getElementById('mistakes-root');
  if (!root) return;

  root.addEventListener('click', async (e) => {
    // Practice mistakes only
    if (e.target.closest('#btn-practice-mistakes')) {
      window.location.hash = '#flashcards-mistakes';
      return;
    }

    // Remove from mistakes
    const removeBtn = e.target.closest('.remove-mistake-btn');
    if (removeBtn) {
      const id = removeBtn.dataset.removeId;
      await removeMistake(id);
      invalidateCache();
      mistakes = await getMistakes();
      render();
      return;
    }
  });
}
