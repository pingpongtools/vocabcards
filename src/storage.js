// ============================================
// EnglishMaster — File-based Storage (via API)
// ============================================

// Cached data to reduce API calls
let _vocab = null;
let _progress = null;

// Preset domain list (always available)
const DEFAULT_DOMAINS = ['通用', '英语口语', 'IT英语'];

const defaultProgress = {
    streak: 0,
    lastLoginDate: null,
    learnedWords: [],
    flashcardProgress: {},
    dailyGoal: 10,
    todayWordsLearned: 0,
    todayDate: null,
    sessions: [],
};

// ---- Vocab ----

export async function loadVocab() {
    if (_vocab) return _vocab;
    const res = await fetch('/api/vocab');
    _vocab = await res.json();
    // Migrate: add timestamps to old items
    let migrated = false;
    const now = new Date().toISOString();
    for (const item of _vocab) {
        if (!item.createdAt) { item.createdAt = now; migrated = true; }
        if (!item.updatedAt) { item.updatedAt = item.createdAt; migrated = true; }
        if (!item.domain) { item.domain = '通用'; migrated = true; }
    }
    if (migrated) await saveVocab(_vocab);
    return _vocab;
}

export async function saveVocab(vocab) {
    _vocab = vocab;
    await fetch('/api/vocab', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(vocab),
    });
}

export async function addVocabItem(item) {
    const vocab = await loadVocab();
    const now = new Date().toISOString();
    item.createdAt = now;
    item.updatedAt = now;
    vocab.push(item);
    await saveVocab(vocab);
    return vocab;
}

export async function deleteVocabItem(id) {
    let vocab = await loadVocab();
    vocab = vocab.filter(v => v.id !== id);
    await saveVocab(vocab);
    return vocab;
}

export async function updateVocabItem(id, updates) {
    const vocab = await loadVocab();
    const idx = vocab.findIndex(v => v.id === id);
    if (idx >= 0) {
        Object.assign(vocab[idx], updates);
        vocab[idx].updatedAt = new Date().toISOString();
    }
    await saveVocab(vocab);
    return vocab;
}

// ---- Progress ----

export async function loadProgress() {
    if (_progress) return checkDay(_progress);
    const res = await fetch('/api/progress');
    _progress = { ...defaultProgress, ...(await res.json()) };
    _progress = checkDay(_progress);
    return _progress;
}

async function saveProgress(p) {
    _progress = p;
    await fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(p),
    });
}

function checkDay(data) {
    const today = new Date().toISOString().slice(0, 10);
    if (data.todayDate !== today) {
        if (data.lastLoginDate) {
            const last = new Date(data.lastLoginDate);
            const diff = Math.floor((new Date(today) - last) / 86400000);
            data.streak = diff === 1 ? data.streak + 1 : 1;
        } else {
            data.streak = 1;
        }
        data.lastLoginDate = today;
        data.todayWordsLearned = 0;
        data.todayDate = today;
    }
    return data;
}

export async function markWordLearned(wordId) {
    const p = await loadProgress();
    if (!p.learnedWords.includes(wordId)) {
        p.learnedWords.push(wordId);
        p.todayWordsLearned++;
    }
    await saveProgress(p);
}

export async function updateFlashcard(wordId, known) {
    const p = await loadProgress();
    const prog = p.flashcardProgress[wordId] || { level: 0, nextReview: 0 };
    prog.level = known
        ? Math.min(prog.level + 1, 5)
        : Math.max(prog.level - 1, 0);
    const intervals = [0, 1, 6, 24, 72, 168];
    prog.nextReview = Date.now() + intervals[prog.level] * 3600000;
    p.flashcardProgress[wordId] = prog;
    await saveProgress(p);
}

export async function saveSession(sessionData) {
    const p = await loadProgress();
    p.sessions.push({
        date: new Date().toISOString(),
        ...sessionData,
    });
    await saveProgress(p);
}

// ---- Mistakes (错题集) ----
// mistakes: { [wordId]: { wrongCount, lastWrong } }

export async function addMistake(wordId) {
    const p = await loadProgress();
    if (!p.mistakes) p.mistakes = {};
    const m = p.mistakes[wordId] || { wrongCount: 0, lastWrong: null };
    m.wrongCount++;
    m.lastWrong = new Date().toISOString();
    p.mistakes[wordId] = m;
    await saveProgress(p);
}

export async function removeMistake(wordId) {
    const p = await loadProgress();
    if (p.mistakes) delete p.mistakes[wordId];
    await saveProgress(p);
}

export async function getMistakes() {
    const p = await loadProgress();
    return p.mistakes || {};
}

// Force reload from disk on next access
export function invalidateCache() {
    _vocab = null;
    _progress = null;
}

// ---- Domains (领域) ----

export async function getAvailableDomains() {
    const p = await loadProgress();
    const custom = p.customDomains || [];
    // Merge preset + custom, deduplicate
    return [...new Set([...DEFAULT_DOMAINS, ...custom])];
}

export async function addCustomDomain(name) {
    const p = await loadProgress();
    if (!p.customDomains) p.customDomains = [];
    const trimmed = name.trim();
    if (!trimmed || DEFAULT_DOMAINS.includes(trimmed) || p.customDomains.includes(trimmed)) return;
    p.customDomains.push(trimmed);
    await saveProgress(p);
}
