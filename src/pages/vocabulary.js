// ============================================
// EnglishMaster — Vocabulary Browse Page
// ============================================

import { vocabulary, getAllItems } from '../data.js';
import { getData, markWordLearned } from '../storage.js';

let currentLevel = 'all';
let currentType = 'all';

export function renderVocabulary() {
  const data = getData();
  const levels = [
    { key: 'all', label: '全部' },
    { key: 'beginner', label: '初级' },
    { key: 'intermediate', label: '中级' },
    { key: 'advanced', label: '高级' },
  ];
  const types = [
    { key: 'all', label: '全部' },
    { key: 'word', label: '📝 单词' },
    { key: 'phrase', label: '💬 短语' },
  ];

  let items = currentLevel === 'all' ? getAllItems() : (vocabulary[currentLevel] || []);
  if (currentType !== 'all') items = items.filter(w => w.type === currentType);

  const cards = items.map(w => {
    const isLearned = data.learnedWords.includes(w.id);
    const lid = w.id.charAt(0);
    const levelClass = lid === 'b' ? 'beginner' : lid === 'i' ? 'intermediate' : 'advanced';
    const levelLabel = lid === 'b' ? '初级' : lid === 'i' ? '中级' : '高级';
    const typeLabel = w.type === 'phrase' ? '💬 短语' : '📝 单词';

    return `
      <div class="glass-card word-card" id="word-${w.id}">
        <div style="display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: var(--space-sm);">
          <div>
            <div class="word-en">${w.en}</div>
            <div class="word-phonetic">${w.phonetic}</div>
          </div>
          <div style="display: flex; gap: var(--space-xs); align-items: center;">
            <span class="badge badge-${levelClass}">${levelLabel}</span>
            ${isLearned ? '<span style="font-size: 0.9rem;">✅</span>' : ''}
          </div>
        </div>
        <div class="word-cn">${w.meaning} <span style="font-size:0.75rem;color:var(--text-muted)">${typeLabel}</span></div>
        <div class="word-example">${w.example}</div>
        <div class="word-card-actions">
          <button class="btn btn-sm btn-secondary ripple-btn speak-btn" data-word="${w.en}">🔊 朗读</button>
          ${!isLearned ? `<button class="btn btn-sm btn-primary ripple-btn learn-btn" data-word-id="${w.id}">✅ 标记已学</button>` : ''}
        </div>
      </div>`;
  }).join('');

  return `
    <div class="page-enter">
      <div class="page-header">
        <h1 class="page-title">词库浏览</h1>
        <p class="page-subtitle">共 ${items.length} 个单词和短语</p>
      </div>
      <div style="display: flex; gap: var(--space-lg); flex-wrap: wrap; margin-bottom: var(--space-lg);">
        <div>
          <div style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: var(--space-xs);">难度</div>
          <div class="filter-tabs">
            ${levels.map(l => `<button class="filter-tab ${currentLevel === l.key ? 'active' : ''}" data-level="${l.key}">${l.label}</button>`).join('')}
          </div>
        </div>
        <div>
          <div style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: var(--space-xs);">类型</div>
          <div class="filter-tabs">
            ${types.map(t => `<button class="filter-tab ${currentType === t.key ? 'active' : ''}" data-type="${t.key}">${t.label}</button>`).join('')}
          </div>
        </div>
      </div>
      <div class="word-grid stagger-children">${cards}</div>
    </div>`;
}

export function initVocabulary() {
  const content = document.getElementById('content');
  content.addEventListener('click', (e) => {
    const levelTab = e.target.closest('[data-level]');
    if (levelTab) {
      currentLevel = levelTab.dataset.level;
      content.innerHTML = renderVocabulary(); initVocabulary(); return;
    }
    const typeTab = e.target.closest('[data-type]');
    if (typeTab) {
      currentType = typeTab.dataset.type;
      content.innerHTML = renderVocabulary(); initVocabulary(); return;
    }
    const speakBtn = e.target.closest('.speak-btn');
    if (speakBtn) {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(speakBtn.dataset.word);
        u.lang = 'en-US'; u.rate = 0.85;
        window.speechSynthesis.speak(u);
      }
      return;
    }
    const learnBtn = e.target.closest('.learn-btn');
    if (learnBtn) {
      markWordLearned(learnBtn.dataset.wordId);
      const card = document.getElementById(`word-${learnBtn.dataset.wordId}`);
      if (card) card.classList.add('correct-pop');
      setTimeout(() => { content.innerHTML = renderVocabulary(); initVocabulary(); }, 400);
      return;
    }
  });
}
