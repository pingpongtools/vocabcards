// ============================================
// EnglishMaster — Flashcards (Continuous Flow)
// Chinese → Think → Reveal English → Next (no batches)
// ============================================

import { loadVocab, getAvailableDomains } from '../storage.js';
import { updateFlashcard, markWordLearned, saveSession, loadProgress, addMistake, removeMistake, getMistakes } from '../storage.js';

let allCards = [];
let queue = [];         // shuffled queue of cards
let isRevealed = false;
let sessionResults = []; // { id, en, meaning, correct }
let showingResults = false;
let filterLevel = 'all';
let filterType = 'all';
let filterDomain = 'all';
let mistakesOnly = false;
let loading = true;
let domainList = ['通用', '英语口语', 'IT英语'];

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

async function initSession() {
  [allCards, domainList] = await Promise.all([loadVocab(), getAvailableDomains()]);
  await rebuildQueue();
  loading = false;
}

async function rebuildQueue() {
  let pool = [...allCards];
  if (mistakesOnly) {
    const mistakes = await getMistakes();
    const mistakeIds = new Set(Object.keys(mistakes));
    pool = pool.filter(c => mistakeIds.has(c.id));
  }
  if (filterLevel !== 'all') pool = pool.filter(c => c.level === filterLevel);
  if (filterType !== 'all') pool = pool.filter(c => c.type === filterType);
  if (filterDomain !== 'all') pool = pool.filter(c => c.domain === filterDomain);
  queue = shuffle(pool);
}

function currentCard() {
  return queue.length > 0 ? queue[0] : null;
}

async function nextCard() {
  queue.shift();
  if (queue.length === 0) await rebuildQueue(); // loop back
  isRevealed = false;
}

// ---- Renders ----

export function renderFlashcards() {
  if (loading) return '<div class="page-enter"><p style="text-align:center;padding:4rem;color:var(--text-secondary);">加载中...</p></div>';
  if (showingResults) return renderResults();
  return renderCard();
}

function renderCard() {
  const card = currentCard();
  if (!card) {
    return `<div class="page-enter" style="text-align:center;padding:4rem;">
      <h2 style="margin-bottom:var(--space-md);">词库为空</h2>
      <p style="color:var(--text-secondary);margin-bottom:var(--space-lg);">请先到「管理词库」页面添加单词或短语</p>
      <a href="#manage" class="btn btn-primary">➕ 去添加</a>
    </div>`;
  }

  const done = sessionResults.length;
  const known = sessionResults.filter(r => r.correct).length;
  const unknown = done - known;
  const levelId = card.level || 'beginner';
  const levelLabel = levelId === 'beginner' ? '初级' : levelId === 'intermediate' ? '中级' : '高级';
  const levelClass = levelId === 'beginner' ? 'beginner' : levelId === 'intermediate' ? 'intermediate' : 'advanced';
  const typeLabel = card.type === 'phrase' ? '💬 短语' : '📝 单词';

  // Domain badge
  const domainLabel = card.domain || '通用';

  // Domain filter buttons
  const domainFilterBtns = domainList.map(d =>
    `<button class="filter-tab ${filterDomain === d ? 'active' : ''}" data-fd="${d}">${d}</button>`
  ).join('');

  // Filters
  const filterHtml = `
    <div style="display:flex;gap:var(--space-md);flex-wrap:wrap;margin-bottom:var(--space-md);">
      <div class="filter-tabs" style="font-size:0.8rem;">
        <button class="filter-tab ${filterLevel === 'all' ? 'active' : ''}" data-fl="all">全部</button>
        <button class="filter-tab ${filterLevel === 'beginner' ? 'active' : ''}" data-fl="beginner">初级</button>
        <button class="filter-tab ${filterLevel === 'intermediate' ? 'active' : ''}" data-fl="intermediate">中级</button>
        <button class="filter-tab ${filterLevel === 'advanced' ? 'active' : ''}" data-fl="advanced">高级</button>
      </div>
      <div class="filter-tabs" style="font-size:0.8rem;">
        <button class="filter-tab ${filterType === 'all' ? 'active' : ''}" data-ft="all">全部</button>
        <button class="filter-tab ${filterType === 'word' ? 'active' : ''}" data-ft="word">单词</button>
        <button class="filter-tab ${filterType === 'phrase' ? 'active' : ''}" data-ft="phrase">短语</button>
      </div>
      <div class="filter-tabs" style="font-size:0.8rem;">
        <button class="filter-tab ${filterDomain === 'all' ? 'active' : ''}" data-fd="all">全部</button>
        ${domainFilterBtns}
      </div>
    </div>`;

  return `
    <div class="page-enter">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:var(--space-sm);">
        <h1 class="page-title" style="margin:0;">${mistakesOnly ? '📛 错题专项练习' : '记忆卡片'}</h1>
        <div style="display:flex;align-items:center;gap:var(--space-md);">
          <span style="font-size:0.85rem;color:var(--text-secondary);">
            已答 <b>${done}</b> 题
            <span style="color:var(--color-green);margin-left:4px;">✓${known}</span>
            <span style="color:var(--color-red);margin-left:4px;">✗${unknown}</span>
          </span>
          ${done > 0 ? `<button class="btn btn-secondary btn-sm" id="btn-finish">🏁 完成</button>` : ''}
        </div>
      </div>

      ${filterHtml}

      <!-- Card -->
      <div class="flashcard-scene">
        <div class="flashcard-wrapper" id="flashcard-wrapper">
          <div class="flashcard-inner ${isRevealed ? 'flipped' : ''}" id="flashcard-inner">
            <div class="flashcard-face">
              <div style="display:flex;gap:var(--space-sm);margin-bottom:var(--space-lg);flex-wrap:wrap;">
                <span class="badge badge-${levelClass}">${levelLabel}</span>
                <span class="badge" style="background:rgba(99,102,241,0.12);color:var(--text-accent);border:1px solid rgba(99,102,241,0.2);">${typeLabel}</span>
                <span class="badge" style="background:rgba(6,182,212,0.12);color:var(--color-cyan);border:1px solid rgba(6,182,212,0.2);">${domainLabel}</span>
              </div>
              <div class="flashcard-meaning" style="font-size:1.8rem;">${card.meaning}</div>
              <div class="flashcard-hint" style="margin-top:var(--space-lg);">🧠 想好英文了吗？点击卡片翻转</div>
            </div>
            <div class="flashcard-face flashcard-back">
              <div class="flashcard-word">${card.en}</div>
              ${card.phonetic ? `<div class="flashcard-phonetic">${card.phonetic}</div>` : ''}
              ${card.example ? `<div class="flashcard-example" style="margin-top:var(--space-lg);">"${card.example}"</div>` : ''}
            </div>
          </div>
        </div>

        ${isRevealed ? `
          <div style="text-align:center;margin-bottom:var(--space-sm);">
            <button class="btn btn-secondary btn-sm" id="btn-speak-fc">🔊 朗读</button>
          </div>
          <div style="font-size:0.9rem;color:var(--text-secondary);text-align:center;margin-bottom:var(--space-md);">
            你的答案跟上面一样吗？
          </div>
          <div class="flashcard-actions">
            <button class="btn btn-danger btn-lg ripple-btn" id="btn-unknown" style="min-width:140px;">❌ 不一样</button>
            <button class="btn btn-success btn-lg ripple-btn" id="btn-known" style="min-width:140px;">✅ 一样！</button>
          </div>
        ` : `
          <div class="flashcard-actions">
            <button class="btn btn-primary btn-lg ripple-btn" id="btn-reveal" style="min-width:200px;">👀 翻转看答案</button>
          </div>
        `}
      </div>
    </div>`;
}

function renderResults() {
  const total = sessionResults.length;
  const known = sessionResults.filter(r => r.correct).length;
  const unknown = total - known;
  const pct = total > 0 ? Math.round((known / total) * 100) : 0;

  let emoji, msg;
  if (pct >= 90) { emoji = '🎉'; msg = '太棒了！记忆力超强！'; }
  else if (pct >= 70) { emoji = '👏'; msg = '很不错！继续保持！'; }
  else if (pct >= 50) { emoji = '👍'; msg = '还可以，多练几次会更好！'; }
  else { emoji = '💪'; msg = '别灰心，反复练习是记忆的关键！'; }

  // Show wrong answers for review
  const wrongItems = sessionResults.filter(r => !r.correct);
  const wrongHtml = wrongItems.length > 0 ? `
    <div style="margin-top:var(--space-xl);text-align:left;max-width:480px;margin-left:auto;margin-right:auto;">
      <h3 style="font-size:1rem;color:var(--text-secondary);margin-bottom:var(--space-md);">❌ 没记住的（${wrongItems.length}个）：</h3>
      ${wrongItems.map(r => `
        <div class="glass-card-static" style="padding:var(--space-md);margin-bottom:var(--space-sm);">
          <span style="font-weight:700;">${r.en}</span> — <span style="color:var(--text-secondary);">${r.meaning}</span>
        </div>
      `).join('')}
    </div>
  ` : '';

  return `
    <div class="page-enter">
      <div class="glass-card-static score-display" style="max-width:480px;margin:var(--space-xl) auto;">
        <div style="font-size:3.5rem;margin-bottom:var(--space-md);">${emoji}</div>
        <div class="score-big">${pct}%</div>
        <div class="score-label">${msg}</div>
        <div style="display:flex;justify-content:center;gap:var(--space-2xl);margin:var(--space-xl) 0;">
          <div style="text-align:center;">
            <div style="font-family:var(--font-en);font-size:2rem;font-weight:800;">共 ${total} 题</div>
          </div>
          <div style="text-align:center;">
            <div style="font-family:var(--font-en);font-size:2rem;font-weight:800;color:var(--color-green);">${known} ✅</div>
          </div>
          <div style="text-align:center;">
            <div style="font-family:var(--font-en);font-size:2rem;font-weight:800;color:var(--color-red);">${unknown} ❌</div>
          </div>
        </div>
        ${wrongHtml}
        <div style="margin-top:var(--space-xl);text-align:center;">
          <button class="btn btn-primary btn-lg ripple-btn" id="btn-new-session">🔄 继续练习</button>
        </div>
      </div>
    </div>`;
}

// ---- Event Handling ----

export async function initFlashcards(onlyMistakes = false) {
  loading = true;
  showingResults = false;
  sessionResults = [];
  isRevealed = false;
  filterDomain = 'all';
  mistakesOnly = onlyMistakes;

  const content = document.getElementById('content');
  await initSession();
  content.innerHTML = renderFlashcards();
  bindEvents();
}

function rerender() {
  const content = document.getElementById('content');
  content.innerHTML = renderFlashcards();
  bindEvents();
}

function bindEvents() {
  const content = document.getElementById('content');

  // Remove old listener by cloning
  const clone = content.cloneNode(true);
  content.parentNode.replaceChild(clone, content);

  clone.addEventListener('click', async (e) => {
    // Filter level
    const fl = e.target.closest('[data-fl]');
    if (fl) {
      filterLevel = fl.dataset.fl;
      await rebuildQueue();
      rerender();
      return;
    }
    // Filter type
    const ft = e.target.closest('[data-ft]');
    if (ft) {
      filterType = ft.dataset.ft;
      await rebuildQueue();
      rerender();
      return;
    }
    // Filter domain
    const fd = e.target.closest('[data-fd]');
    if (fd) {
      filterDomain = fd.dataset.fd;
      await rebuildQueue();
      rerender();
      return;
    }
    // Reveal
    if (e.target.closest('#btn-reveal') || (e.target.closest('#flashcard-wrapper') && !isRevealed)) {
      isRevealed = true;
      rerender();
      return;
    }
    // Known
    if (e.target.closest('#btn-known')) {
      const card = currentCard();
      if (card) {
        sessionResults.push({ id: card.id, en: card.en, meaning: card.meaning, correct: true });
        await updateFlashcard(card.id, true);
        await markWordLearned(card.id);
        await removeMistake(card.id);
        await nextCard();
        rerender();
      }
      return;
    }
    // Unknown
    if (e.target.closest('#btn-unknown')) {
      const card = currentCard();
      if (card) {
        sessionResults.push({ id: card.id, en: card.en, meaning: card.meaning, correct: false });
        await updateFlashcard(card.id, false);
        await addMistake(card.id);
        await nextCard();
        rerender();
      }
      return;
    }
    // Finish
    if (e.target.closest('#btn-finish')) {
      const total = sessionResults.length;
      const known = sessionResults.filter(r => r.correct).length;
      await saveSession({ total, known, unknown: total - known, items: sessionResults.map(r => ({ id: r.id, en: r.en, meaning: r.meaning, correct: r.correct })) });
      showingResults = true;
      rerender();
      return;
    }
    // New session
    if (e.target.closest('#btn-new-session')) {
      sessionResults = [];
      showingResults = false;
      isRevealed = false;
      await rebuildQueue();
      rerender();
      return;
    }
    // Speak
    if (e.target.closest('#btn-speak-fc')) {
      const card = currentCard();
      if (card && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(card.en);
        u.lang = 'en-US'; u.rate = 0.85;
        window.speechSynthesis.speak(u);
      }
      return;
    }
  });
}
