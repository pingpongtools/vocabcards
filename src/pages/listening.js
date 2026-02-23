import { listeningExercises } from '../data.js';
import { addListeningScore } from '../storage.js';

let currentExercises = [];
let currentIndex = 0;
let score = 0;
let answered = false;
let selectedAnswer = null;
let dictationAnswers = [];
let sessionActive = false;

function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

function speak(text, rate = 1) {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US'; u.rate = rate; u.pitch = 1;
    window.speechSynthesis.speak(u);
}

export function renderListening() {
    if (!sessionActive) return renderListeningStart();
    if (currentIndex >= currentExercises.length) return renderListeningResult();
    const ex = currentExercises[currentIndex];
    return ex.type === 'choice' ? renderListeningChoice(ex) : renderListeningDictation(ex);
}

function renderListeningStart() {
    return `<div class="page-enter"><div class="page-header"><h1 class="page-title">听力训练</h1><p class="page-subtitle">提升你的英语听力理解能力</p></div><div class="glass-card-static" style="max-width:540px;margin:0 auto;text-align:center;padding:var(--space-2xl)"><div style="font-size:4rem;margin-bottom:var(--space-lg)">🎧</div><h2 style="font-size:1.3rem;margin-bottom:var(--space-sm)">听力挑战</h2><p style="color:var(--text-secondary);margin-bottom:var(--space-xl)">听英语句子，然后回答问题或填写听到的内容。<br/>支持选择题和听写填空两种模式。</p><button class="btn btn-primary btn-lg ripple-btn pulse-glow" id="btn-start-listening" style="padding:var(--space-lg) var(--space-2xl);font-size:1.1rem">🚀 开始训练</button></div></div>`;
}

function renderListeningChoice(ex) {
    const num = currentIndex + 1;
    const total = currentExercises.length;
    const progress = (currentIndex / total) * 100;
    const labels = ['A', 'B', 'C', 'D'];
    const opts = ex.options.map((opt, i) => {
        let cls = 'quiz-option';
        if (answered) { if (i === ex.answer) cls += ' correct'; else if (i === selectedAnswer) cls += ' wrong'; }
        return `<button class="${cls}" data-option-index="${i}" ${answered ? 'disabled' : ''}><span class="quiz-option-label">${labels[i]}</span><span>${opt}</span></button>`;
    }).join('');

    const afterAnswer = answered ? `<div style="margin-top:var(--space-md);padding:var(--space-md);background:rgba(99,102,241,0.08);border-radius:var(--radius-md);border:1px solid rgba(99,102,241,0.15)"><div style="font-size:0.85rem;font-weight:600;color:var(--text-accent);margin-bottom:4px">📝 原文</div><div style="font-family:var(--font-en);font-size:0.9rem;color:var(--text-secondary);line-height:1.6;font-style:italic">"${ex.sentence}"</div></div><div style="text-align:right;margin-top:var(--space-lg)"><button class="btn btn-primary ripple-btn" id="btn-next-listen">${currentIndex + 1 < currentExercises.length ? '下一题 →' : '查看结果'}</button></div>` : '';

    return `<div class="page-enter"><div class="page-header"><h1 class="page-title">听力训练</h1></div><div class="quiz-progress"><span class="quiz-progress-text">${num} / ${total}</span><div class="progress-bar" style="flex:1"><div class="progress-bar-fill" style="width:${progress}%"></div></div><span class="quiz-progress-text" style="color:var(--color-green)">得分: ${score}</span></div><div class="glass-card-static" style="max-width:640px;margin:0 auto"><div style="margin-bottom:var(--space-sm)"><span class="badge badge-beginner">选择题</span></div><button class="listening-play-btn" id="btn-play-audio" title="播放音频">🔊</button><p style="text-align:center;font-size:0.85rem;color:var(--text-muted);margin-bottom:var(--space-lg)">点击播放按钮听句子</p><h3 style="font-family:var(--font-en);font-size:1.05rem;font-weight:600;margin-bottom:var(--space-lg);color:var(--text-primary)">${ex.question}</h3><div style="display:flex;flex-direction:column;gap:var(--space-sm)">${opts}</div>${afterAnswer}</div></div>`;
}

function renderListeningDictation(ex) {
    const num = currentIndex + 1;
    const total = currentExercises.length;
    const progress = (currentIndex / total) * 100;

    const blanksHtml = ex.blanks.map((b, i) => {
        if (answered) {
            const userVal = dictationAnswers[i] || '';
            const correct = userVal.trim().toLowerCase() === b.toLowerCase();
            return `<div style="margin-bottom:var(--space-sm)"><span style="font-size:0.8rem;color:var(--text-muted)">空 ${i + 1}:</span> <span style="font-family:var(--font-en);font-weight:600;color:${correct ? 'var(--color-green)' : 'var(--color-red)'}">${userVal || '(空)'}</span> ${!correct ? `<span style="font-family:var(--font-en);color:var(--text-muted)">→ ${b}</span>` : ''}</div>`;
        }
        return `<input type="text" class="text-input dictation-input" data-blank-index="${i}" placeholder="填写第 ${i + 1} 个空..." style="margin-bottom:var(--space-sm)"/>`;
    }).join('');

    const afterAnswer = answered ? `<div style="margin-top:var(--space-md);padding:var(--space-md);background:rgba(99,102,241,0.08);border-radius:var(--radius-md);border:1px solid rgba(99,102,241,0.15)"><div style="font-size:0.85rem;font-weight:600;color:var(--text-accent);margin-bottom:4px">📝 完整句子</div><div style="font-family:var(--font-en);font-size:0.9rem;color:var(--text-secondary);line-height:1.6;font-style:italic">"${ex.sentence}"</div></div><div style="text-align:right;margin-top:var(--space-lg)"><button class="btn btn-primary ripple-btn" id="btn-next-listen">${currentIndex + 1 < currentExercises.length ? '下一题 →' : '查看结果'}</button></div>` : '';

    const submitBtn = !answered ? `<button class="btn btn-primary ripple-btn" id="btn-submit-dictation" style="margin-top:var(--space-sm)">提交</button>` : '';

    return `<div class="page-enter"><div class="page-header"><h1 class="page-title">听力训练</h1></div><div class="quiz-progress"><span class="quiz-progress-text">${num} / ${total}</span><div class="progress-bar" style="flex:1"><div class="progress-bar-fill" style="width:${progress}%"></div></div><span class="quiz-progress-text" style="color:var(--color-green)">得分: ${score}</span></div><div class="glass-card-static" style="max-width:640px;margin:0 auto"><div style="margin-bottom:var(--space-sm)"><span class="badge badge-advanced">听写填空</span></div><button class="listening-play-btn" id="btn-play-audio" title="播放音频">🔊</button><p style="text-align:center;font-size:0.85rem;color:var(--text-muted);margin-bottom:var(--space-md)">点击播放按钮听句子，填入空缺单词</p><div style="font-family:var(--font-en);font-size:1.05rem;color:var(--text-secondary);margin-bottom:var(--space-lg);text-align:center;font-style:italic">${ex.hint}</div>${blanksHtml}${submitBtn}${afterAnswer}</div></div>`;
}

function renderListeningResult() {
    const total = currentExercises.length;
    const percent = Math.round((score / total) * 100);
    let emoji, message;
    if (percent >= 80) { emoji = '🎉'; message = '太棒了！你的听力很敏锐！'; }
    else if (percent >= 50) { emoji = '👍'; message = '不错！多听多练！'; }
    else { emoji = '💪'; message = '继续努力，听力会越来越好！'; }
    return `<div class="page-enter"><div class="page-header"><h1 class="page-title">训练完成！</h1></div><div class="glass-card-static score-display" style="max-width:480px;margin:0 auto"><div style="font-size:3rem;margin-bottom:var(--space-md)">${emoji}</div><div class="score-big">${score} / ${total}</div><div class="score-label">${message}</div><div style="margin:var(--space-lg) auto;max-width:200px"><div class="progress-bar" style="height:12px"><div class="progress-bar-fill ${percent >= 50 ? 'progress-bar-success' : ''}" style="width:${percent}%"></div></div><div style="font-size:0.85rem;color:var(--text-secondary);margin-top:var(--space-sm)">正确率 ${percent}%</div></div><button class="btn btn-primary btn-lg ripple-btn" id="btn-restart-listening" style="margin-top:var(--space-md)">🔄 再来一轮</button></div></div>`;
}

export function initListening() {
    const content = document.getElementById('content');
    content.addEventListener('click', (e) => {
        if (e.target.closest('#btn-start-listening') || e.target.closest('#btn-restart-listening')) {
            sessionActive = true;
            currentExercises = shuffle(listeningExercises).slice(0, 8);
            currentIndex = 0; score = 0; answered = false; selectedAnswer = null; dictationAnswers = [];
            content.innerHTML = renderListening(); initListening(); return;
        }
        if (e.target.closest('#btn-play-audio')) {
            const ex = currentExercises[currentIndex];
            speak(ex.sentence, ex.speed || 1);
            return;
        }
        const optBtn = e.target.closest('.quiz-option');
        if (optBtn && !answered) {
            answered = true; selectedAnswer = parseInt(optBtn.dataset.optionIndex);
            if (selectedAnswer === currentExercises[currentIndex].answer) score++;
            content.innerHTML = renderListening(); initListening(); return;
        }
        if (e.target.closest('#btn-submit-dictation') && !answered) {
            const inputs = content.querySelectorAll('.dictation-input');
            dictationAnswers = Array.from(inputs).map(inp => inp.value);
            answered = true;
            const ex = currentExercises[currentIndex];
            const allCorrect = ex.blanks.every((b, i) => (dictationAnswers[i] || '').trim().toLowerCase() === b.toLowerCase());
            if (allCorrect) score++;
            content.innerHTML = renderListening(); initListening(); return;
        }
        if (e.target.closest('#btn-next-listen')) {
            currentIndex++; answered = false; selectedAnswer = null; dictationAnswers = [];
            if (currentIndex >= currentExercises.length) addListeningScore(score, currentExercises.length);
            content.innerHTML = renderListening(); initListening(); return;
        }
    });
}
