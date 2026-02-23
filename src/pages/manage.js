// ============================================
// EnglishMaster — Vocabulary Management Page
// Infinite scroll, dates, sort by updatedAt
// ============================================

import { loadVocab, addVocabItem, deleteVocabItem, updateVocabItem, invalidateCache, getAvailableDomains, addCustomDomain } from '../storage.js';

let vocab = [];
let editingId = null;
let filterLevel = 'all';
let filterType = 'all';
let filterDomain = 'all';
let sortOrder = 'desc'; // 'desc' = newest first, 'asc' = oldest first
const PAGE_SIZE = 20;
let displayedCount = 0;
let scrollHandler = null;
let formType = 'word';
let formLevel = 'beginner';
let formDomain = '通用';
let domainList = ['通用', '英语口语', 'IT英语'];

function genId() {
  return crypto.randomUUID();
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

function getFilteredSorted() {
  let items = [...vocab];
  if (filterLevel !== 'all') items = items.filter(v => v.level === filterLevel);
  if (filterType !== 'all') items = items.filter(v => v.type === filterType);
  if (filterDomain !== 'all') items = items.filter(v => v.domain === filterDomain);
  items.sort((a, b) => {
    const ta = new Date(a.updatedAt || 0).getTime();
    const tb = new Date(b.updatedAt || 0).getTime();
    return sortOrder === 'desc' ? tb - ta : ta - tb;
  });
  return items;
}

function renderRow(v) {
  const lc = v.level === 'beginner' ? 'beginner' : v.level === 'intermediate' ? 'intermediate' : 'advanced';
  const ll = v.level === 'beginner' ? '初级' : v.level === 'intermediate' ? '中级' : '高级';
  const domainLabel = v.domain || '通用';
  return `
    <div class="glass-card vocab-row" data-id="${v.id}">
      <div style="flex:1;min-width:0;">
        <div style="display:flex;align-items:center;gap:var(--space-sm);margin-bottom:2px;flex-wrap:wrap;">
          <span style="font-weight:700;font-family:var(--font-en);">${v.en}</span>
          <span class="badge badge-${lc}" style="font-size:0.65rem;">${ll}</span>
          <span style="font-size:0.7rem;color:var(--text-muted);">${v.type === 'phrase' ? '💬' : '📝'}</span>
          <span class="badge" style="font-size:0.6rem;background:rgba(6,182,212,0.12);color:var(--color-cyan);border:1px solid rgba(6,182,212,0.2);">${domainLabel}</span>
        </div>
        <div style="font-size:0.85rem;color:var(--text-secondary);">${v.meaning}</div>
        <div style="display:flex;gap:var(--space-lg);margin-top:4px;font-size:0.7rem;color:var(--text-muted);">
          <span>创建: ${fmtDate(v.createdAt)}</span>
          <span>更新: ${fmtDate(v.updatedAt)}</span>
        </div>
      </div>
      <div style="display:flex;gap:var(--space-xs);">
        <button class="btn btn-sm btn-secondary edit-btn" data-edit-id="${v.id}" title="编辑">✏️</button>
        <button class="btn btn-sm btn-danger del-btn" data-del-id="${v.id}" title="删除">🗑️</button>
      </div>
    </div>`;
}

export function renderManage() {
  return `<div class="page-enter" id="manage-root"><p style="text-align:center;padding:2rem;color:var(--text-secondary);">加载中...</p></div>`;
}

export async function initManage() {
  [vocab, domainList] = await Promise.all([loadVocab(), getAvailableDomains()]);
  displayedCount = 0;
  await render();
}

async function render() {
  // Always render into the content container to avoid nested id issues
  const content = document.getElementById('content');
  const allItems = getFilteredSorted();
  displayedCount = Math.min(PAGE_SIZE, allItems.length);
  const visibleItems = allItems.slice(0, displayedCount);

  const wordCount = vocab.filter(v => v.type === 'word').length;
  const phraseCount = vocab.filter(v => v.type === 'phrase').length;

  // Domain buttons for form
  const formDomainBtns = domainList.map(d =>
    `<button class="filter-tab ${formDomain === d ? 'active' : ''}" data-form-domain="${d}">${d}</button>`
  ).join('');

  // Domain filter buttons
  const domainFilterBtns = domainList.map(d =>
    `<button class="filter-tab ${filterDomain === d ? 'active' : ''}" data-md="${d}">${d}</button>`
  ).join('');

  content.innerHTML = `
    <div class="page-enter" id="manage-root">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:var(--space-md);flex-wrap:wrap;gap:var(--space-sm);">
        <div>
          <h1 class="page-title" style="margin:0;">管理词库</h1>
          <p style="color:var(--text-secondary);font-size:0.85rem;margin-top:2px;">共 ${vocab.length} 条（${wordCount} 单词 + ${phraseCount} 短语）</p>
        </div>
        <button class="btn btn-primary ripple-btn" id="btn-add-new">➕ 添加新词</button>
      </div>

      <!-- Add/Edit Form (hidden by default) -->
      <div id="vocab-form-wrap" style="display:none;">
        <div class="glass-card-static" style="margin-bottom:var(--space-lg);padding:var(--space-xl);">
          <h3 id="form-title" style="margin-bottom:var(--space-lg);">✏️ 添加新词</h3>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--space-md);">
            <div>
              <label style="font-size:0.8rem;color:var(--text-secondary);display:block;margin-bottom:4px;">英文 <span style="color:var(--color-red);">*</span></label>
              <input type="text" class="text-input" id="inp-en" placeholder="例：apple / break new ground" style="width:100%;" />
            </div>
            <div>
              <label style="font-size:0.8rem;color:var(--text-secondary);display:block;margin-bottom:4px;">中文意思 <span style="color:var(--color-red);">*</span></label>
              <input type="text" class="text-input" id="inp-meaning" placeholder="例：苹果 / 开辟新领域" style="width:100%;" />
            </div>
            <div>
              <label style="font-size:0.8rem;color:var(--text-secondary);display:block;margin-bottom:4px;">音标（可选）</label>
              <input type="text" class="text-input" id="inp-phonetic" placeholder="例：/ˈæp.əl/" style="width:100%;" />
            </div>
            <div>
              <label style="font-size:0.8rem;color:var(--text-secondary);display:block;margin-bottom:4px;">例句（可选）</label>
              <input type="text" class="text-input" id="inp-example" placeholder="例：I eat an apple every day." style="width:100%;" />
            </div>
            <div>
              <label style="font-size:0.8rem;color:var(--text-secondary);display:block;margin-bottom:4px;">类型</label>
              <div class="filter-tabs" style="margin-top:4px;">
                <button class="filter-tab active" data-form-type="word">📝 单词</button>
                <button class="filter-tab" data-form-type="phrase">💬 短语</button>
              </div>
            </div>
            <div>
              <label style="font-size:0.8rem;color:var(--text-secondary);display:block;margin-bottom:4px;">难度</label>
              <div class="filter-tabs" style="margin-top:4px;">
                <button class="filter-tab active" data-form-level="beginner">初级</button>
                <button class="filter-tab" data-form-level="intermediate">中级</button>
                <button class="filter-tab" data-form-level="advanced">高级</button>
              </div>
            </div>
            <div style="grid-column:1/-1;">
              <label style="font-size:0.8rem;color:var(--text-secondary);display:block;margin-bottom:4px;">领域</label>
              <div class="filter-tabs" style="margin-top:4px;flex-wrap:wrap;">
                ${formDomainBtns}
              </div>
            </div>
          </div>
          <div style="display:flex;gap:var(--space-md);margin-top:var(--space-lg);">
            <button class="btn btn-primary ripple-btn" id="btn-save-vocab">💾 保存</button>
            <button class="btn btn-secondary" id="btn-cancel-form">取消</button>
          </div>
        </div>
      </div>

      <!-- Filters + Sort -->
      <div style="display:flex;gap:var(--space-md);flex-wrap:wrap;margin-bottom:var(--space-lg);align-items:flex-end;">
        <div>
          <div style="font-size:0.75rem;color:var(--text-muted);margin-bottom:4px;">难度</div>
          <div class="filter-tabs" style="font-size:0.8rem;margin-bottom:0;">
            <button class="filter-tab ${filterLevel === 'all' ? 'active' : ''}" data-ml="all">全部</button>
            <button class="filter-tab ${filterLevel === 'beginner' ? 'active' : ''}" data-ml="beginner">初级</button>
            <button class="filter-tab ${filterLevel === 'intermediate' ? 'active' : ''}" data-ml="intermediate">中级</button>
            <button class="filter-tab ${filterLevel === 'advanced' ? 'active' : ''}" data-ml="advanced">高级</button>
          </div>
        </div>
        <div>
          <div style="font-size:0.75rem;color:var(--text-muted);margin-bottom:4px;">类型</div>
          <div class="filter-tabs" style="font-size:0.8rem;margin-bottom:0;">
            <button class="filter-tab ${filterType === 'all' ? 'active' : ''}" data-mt="all">全部</button>
            <button class="filter-tab ${filterType === 'word' ? 'active' : ''}" data-mt="word">单词</button>
            <button class="filter-tab ${filterType === 'phrase' ? 'active' : ''}" data-mt="phrase">短语</button>
          </div>
        </div>
        <div>
          <div style="font-size:0.75rem;color:var(--text-muted);margin-bottom:4px;">领域</div>
          <div class="filter-tabs" style="font-size:0.8rem;margin-bottom:0;flex-wrap:wrap;">
            <button class="filter-tab ${filterDomain === 'all' ? 'active' : ''}" data-md="all">全部</button>
            ${domainFilterBtns}
            <button class="filter-tab" id="btn-add-domain" style="border-style:dashed;">+ 新增</button>
          </div>
        </div>
        <div>
          <div style="font-size:0.75rem;color:var(--text-muted);margin-bottom:4px;">排序（按更新时间）</div>
          <div class="filter-tabs" style="font-size:0.8rem;margin-bottom:0;">
            <button class="filter-tab ${sortOrder === 'desc' ? 'active' : ''}" data-sort="desc">⬇️ 最新</button>
            <button class="filter-tab ${sortOrder === 'asc' ? 'active' : ''}" data-sort="asc">⬆️ 最早</button>
          </div>
        </div>
      </div>

      <!-- Add Domain Modal (hidden) -->
      <div id="domain-modal" style="display:none;">
        <div class="glass-card-static" style="margin-bottom:var(--space-lg);padding:var(--space-lg);display:flex;gap:var(--space-md);align-items:flex-end;">
          <div style="flex:1;">
            <label style="font-size:0.8rem;color:var(--text-secondary);display:block;margin-bottom:4px;">新领域名称</label>
            <input type="text" class="text-input" id="inp-new-domain" placeholder="例：商务英语" style="width:100%;" />
          </div>
          <button class="btn btn-primary btn-sm" id="btn-save-domain">添加</button>
          <button class="btn btn-secondary btn-sm" id="btn-cancel-domain">取消</button>
        </div>
      </div>

      <!-- List -->
      <div class="vocab-list" id="vocab-list">
        ${visibleItems.map(renderRow).join('')}
      </div>

      ${displayedCount < allItems.length ? `
        <div id="scroll-sentinel" style="text-align:center;padding:var(--space-lg);color:var(--text-muted);font-size:0.85rem;">
          ⏳ 加载更多...（已显示 ${displayedCount} / ${allItems.length}）
        </div>
      ` : `
        <div style="text-align:center;padding:var(--space-lg);color:var(--text-muted);font-size:0.8rem;">
          —— 全部加载完毕（${allItems.length} 条）——
        </div>
      `}
    </div>`;

  // Attach handler to the NEW manage-root element.
  // Safe: old manage-root (and its handler) was destroyed by innerHTML above.
  document.getElementById('manage-root').addEventListener('click', handleClick);

  setupInfiniteScroll();
}

async function handleClick(e) {
  const root = document.getElementById('manage-root');
  if (!root) return;

  // Sort
  const sortBtn = e.target.closest('[data-sort]');
  if (sortBtn) { sortOrder = sortBtn.dataset.sort; displayedCount = 0; render(); return; }

  // Filter level
  const ml = e.target.closest('[data-ml]');
  if (ml) { filterLevel = ml.dataset.ml; displayedCount = 0; render(); return; }

  // Filter type
  const mt = e.target.closest('[data-mt]');
  if (mt) { filterType = mt.dataset.mt; displayedCount = 0; render(); return; }

  // Filter domain
  const md = e.target.closest('[data-md]');
  if (md && !md.id) { filterDomain = md.dataset.md; displayedCount = 0; render(); return; }

  // Add domain modal
  if (e.target.closest('#btn-add-domain')) {
    const modal = document.getElementById('domain-modal');
    if (modal) { modal.style.display = 'block'; document.getElementById('inp-new-domain')?.focus(); }
    return;
  }
  if (e.target.closest('#btn-save-domain')) {
    const inp = document.getElementById('inp-new-domain');
    const name = inp?.value.trim();
    if (name) {
      await addCustomDomain(name);
      domainList = await getAvailableDomains();
      invalidateCache();
      displayedCount = 0;
      render();
    }
    return;
  }
  if (e.target.closest('#btn-cancel-domain')) {
    const modal = document.getElementById('domain-modal');
    if (modal) modal.style.display = 'none';
    return;
  }

  // Add new
  if (e.target.closest('#btn-add-new')) {
    editingId = null;
    formType = 'word';
    formLevel = 'beginner';
    formDomain = '通用';
    showForm();
    return;
  }

  // Form type toggle
  const ftBtn = e.target.closest('[data-form-type]');
  if (ftBtn) {
    formType = ftBtn.dataset.formType;
    document.querySelectorAll('[data-form-type]').forEach(b => b.classList.toggle('active', b.dataset.formType === formType));
    return;
  }

  // Form level toggle
  const flBtn = e.target.closest('[data-form-level]');
  if (flBtn) {
    formLevel = flBtn.dataset.formLevel;
    document.querySelectorAll('[data-form-level]').forEach(b => b.classList.toggle('active', b.dataset.formLevel === formLevel));
    return;
  }

  // Form domain toggle
  const fdBtn = e.target.closest('[data-form-domain]');
  if (fdBtn) {
    formDomain = fdBtn.dataset.formDomain;
    document.querySelectorAll('[data-form-domain]').forEach(b => b.classList.toggle('active', b.dataset.formDomain === formDomain));
    return;
  }

  // Save
  if (e.target.closest('#btn-save-vocab')) {
    const en = document.getElementById('inp-en').value.trim();
    const meaning = document.getElementById('inp-meaning').value.trim();
    if (!en || !meaning) return;
    const phonetic = document.getElementById('inp-phonetic').value.trim();
    const example = document.getElementById('inp-example').value.trim();

    if (editingId) {
      vocab = await updateVocabItem(editingId, { en, meaning, phonetic, example, type: formType, level: formLevel, domain: formDomain });
    } else {
      const item = { id: genId(), en, meaning, phonetic, example, type: formType, level: formLevel, domain: formDomain };
      vocab = await addVocabItem(item);
    }
    invalidateCache();
    editingId = null;
    displayedCount = 0;
    render();
    return;
  }

  // Cancel form
  if (e.target.closest('#btn-cancel-form')) {
    editingId = null;
    hideForm();
    return;
  }

  // Edit
  const editBtn = e.target.closest('.edit-btn');
  if (editBtn) {
    const id = editBtn.dataset.editId;
    const item = vocab.find(v => v.id === id);
    if (item) {
      editingId = id;
      formType = item.type || 'word';
      formLevel = item.level || 'beginner';
      formDomain = item.domain || '通用';
      showForm();
      document.getElementById('inp-en').value = item.en;
      document.getElementById('inp-meaning').value = item.meaning;
      document.getElementById('inp-phonetic').value = item.phonetic || '';
      document.getElementById('inp-example').value = item.example || '';
      document.getElementById('form-title').textContent = '✏️ 编辑词条';
      document.querySelectorAll('[data-form-type]').forEach(b => b.classList.toggle('active', b.dataset.formType === formType));
      document.querySelectorAll('[data-form-level]').forEach(b => b.classList.toggle('active', b.dataset.formLevel === formLevel));
      document.querySelectorAll('[data-form-domain]').forEach(b => b.classList.toggle('active', b.dataset.formDomain === formDomain));
    }
    return;
  }

  // Delete
  const delBtn = e.target.closest('.del-btn');
  if (delBtn) {
    const id = delBtn.dataset.delId;
    vocab = await deleteVocabItem(id);
    invalidateCache();
    displayedCount = 0;
    render();
    return;
  }
}

function loadMore() {
  const allItems = getFilteredSorted();
  if (displayedCount >= allItems.length) return;

  const nextBatch = allItems.slice(displayedCount, displayedCount + PAGE_SIZE);
  displayedCount += nextBatch.length;

  const list = document.getElementById('vocab-list');
  if (list) {
    nextBatch.forEach(v => {
      list.insertAdjacentHTML('beforeend', renderRow(v));
    });
  }

  // Update sentinel
  const sentinel = document.getElementById('scroll-sentinel');
  if (sentinel) {
    if (displayedCount >= allItems.length) {
      sentinel.outerHTML = `<div style="text-align:center;padding:var(--space-lg);color:var(--text-muted);font-size:0.8rem;">
        —— 全部加载完毕（${allItems.length} 条）——
      </div>`;
    } else {
      sentinel.innerHTML = `⏳ 加载更多...（已显示 ${displayedCount} / ${allItems.length}）`;
    }
  }
}

function setupInfiniteScroll() {
  // Clean up old handler
  if (scrollHandler) {
    window.removeEventListener('scroll', scrollHandler);
    scrollHandler = null;
  }

  const sentinel = document.getElementById('scroll-sentinel');
  if (!sentinel) return;

  // Use IntersectionObserver for efficient scroll detection
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        loadMore();
        const allItems = getFilteredSorted();
        if (displayedCount >= allItems.length) observer.disconnect();
      }
    }, { rootMargin: '200px' });
    observer.observe(sentinel);
  } else {
    // Fallback: scroll event
    scrollHandler = () => {
      if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 300) {
        loadMore();
      }
    };
    window.addEventListener('scroll', scrollHandler);
  }
}

function showForm() {
  const wrap = document.getElementById('vocab-form-wrap');
  if (wrap) {
    wrap.style.display = 'block';
    if (!editingId) {
      wrap.querySelectorAll('input').forEach(i => i.value = '');
      document.getElementById('form-title').textContent = '✏️ 添加新词';
    }
    document.getElementById('inp-en')?.focus();
  }
}

function hideForm() {
  const wrap = document.getElementById('vocab-form-wrap');
  if (wrap) wrap.style.display = 'none';
}
