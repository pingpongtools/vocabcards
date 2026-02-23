import { grammarExercises } from '../data.js';
import { addGrammarScore } from '../storage.js';

let currentQuestions = [];
let currentQIndex = 0;
let score = 0;
let answered = false;
let selectedAnswer = null;
let fillAnswer = '';
let sessionActive = false;

function shuffleAndPick(arr, count) {
    const shuffled = [...arr];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled.slice(0, count);
}

export function renderGrammar() {
    if (!sessionActive) return renderGrammarStart();
    if (currentQIndex >= currentQuestions.length) return renderGrammarResult();
    const q = currentQuestions[currentQIndex];
    const total = currentQuestions.length;
    const progress = ((currentQIndex) / total) * 100;
    return q.type === 'choice'
        ? renderChoiceQuestion(q, currentQIndex + 1, total, progress)
        : renderFillQuestion(q, currentQIndex + 1, total, progress);
}

function renderGrammarStart() {
    return `<div class="page-enter"><div class="page-header"><h1 class="page-title">语法练习</h1><p class="page-subtitle">通过练习巩固英语语法知识</p></div><div class="glass-card-static" style="max-width:540px;margin:0 auto;text-align:center;padding:var(--space-2xl)"><div style="font-size:4rem;margin-bottom:var(--space-lg)">✍️</div><h2 style="font-size:1.3rem;margin-bottom:var(--space-sm)">准备好了吗？</h2><p style="color:var(--text-secondary);margin-bottom:var(--space-xl)">每次随机 10 道题，包括选择题和填空题。<br/>涵盖时态、虚拟语气、被动语态等语法点。</p><button class="btn btn-primary btn-lg ripple-btn pulse-glow" id="btn-start-grammar" style="padding:var(--space-lg) var(--space-2xl);font-size:1.1rem">🚀 开始练习</button></div></div>`;
}

function renderChoiceQuestion(q, num, total, progress) {
    const labels = ['A', 'B', 'C', 'D'];
    const opts = q.options.map((opt, i) => {
        let cls = 'quiz-option';
        if (answered) { if (i === q.answer) cls += ' correct'; else if (i === selectedAnswer) cls += ' wrong'; }
        return `<button class="${cls}" data-option-index="${i}" ${answered ? 'disabled' : ''}><span class="quiz-option-label">${labels[i]}</span><span>${opt}</span></button>`;
    }).join('');

    const explainHtml = answered ? `<div style="margin-top:var(--space-lg);padding:var(--space-md);background:rgba(99,102,241,0.08);border-radius:var(--radius-md);border:1px solid rgba(99,102,241,0.15)"><div style="font-size:0.85rem;font-weight:600;color:var(--text-accent);margin-bottom:4px">💡 解析</div><div style="font-size:0.9rem;color:var(--text-secondary);line-height:1.6">${q.explanation}</div></div><div style="text-align:right;margin-top:var(--space-lg)"><button class="btn btn-primary ripple-btn" id="btn-next-q">${currentQIndex + 1 < currentQuestions.length ? '下一题 →' : '查看结果'}</button></div>` : '';

    return `<div class="page-enter"><div class="page-header"><h1 class="page-title">语法练习</h1></div><div class="quiz-progress"><span class="quiz-progress-text">${num} / ${total}</span><div class="progress-bar" style="flex:1"><div class="progress-bar-fill" style="width:${progress}%"></div></div><span class="quiz-progress-text" style="color:var(--color-green)">得分: ${score}</span></div><div class="glass-card-static" style="max-width:640px;margin:0 auto"><div style="margin-bottom:var(--space-sm);display:flex;gap:var(--space-sm);flex-wrap:wrap"><span class="badge badge-intermediate">${q.topic}</span><span class="badge" style="background:rgba(99,102,241,0.12);color:var(--text-accent);border:1px solid rgba(99,102,241,0.2)">选择题</span></div><h3 style="font-family:var(--font-en);font-size:1.15rem;font-weight:600;margin-bottom:var(--space-lg);line-height:1.6;color:var(--text-primary)">${q.question}</h3><div style="display:flex;flex-direction:column;gap:var(--space-sm)">${opts}</div>${explainHtml}</div></div>`;
}

function renderFillQuestion(q, num, total, progress) {
    let feedbackHtml = '';
    if (answered) {
        const isCorrect = fillAnswer.trim().toLowerCase() === q.answer.toLowerCase();
        feedbackHtml = `<div style="margin-top:var(--space-md)">${isCorrect ? '<div style="color:var(--color-green);font-weight:600;margin-bottom:var(--space-sm)">✅ 正确！</div>' : `<div style="color:var(--color-red);font-weight:600;margin-bottom:var(--space-sm)">❌ 正确答案: <span style="font-family:var(--font-en);color:var(--color-green)">${q.answer}</span></div>`}</div><div style="margin-top:var(--space-md);padding:var(--space-md);background:rgba(99,102,241,0.08);border-radius:var(--radius-md);border:1px solid rgba(99,102,241,0.15)"><div style="font-size:0.85rem;font-weight:600;color:var(--text-accent);margin-bottom:4px">💡 解析</div><div style="font-size:0.9rem;color:var(--text-secondary);line-height:1.6">${q.explanation}</div></div><div style="text-align:right;margin-top:var(--space-lg)"><button class="btn btn-primary ripple-btn" id="btn-next-q">${currentQIndex + 1 < currentQuestions.length ? '下一题 →' : '查看结果'}</button></div>`;
    }
    const inputHtml = !answered ? `<div style="display:flex;gap:var(--space-sm)"><input type="text" class="text-input" id="fill-input" placeholder="输入你的答案..." style="flex:1"/><button class="btn btn-primary ripple-btn" id="btn-submit-fill">提交</button></div>` : '';

    return `<div class="page-enter"><div class="page-header"><h1 class="page-title">语法练习</h1></div><div class="quiz-progress"><span class="quiz-progress-text">${num} / ${total}</span><div class="progress-bar" style="flex:1"><div class="progress-bar-fill" style="width:${progress}%"></div></div><span class="quiz-progress-text" style="color:var(--color-green)">得分: ${score}</span></div><div class="glass-card-static" style="max-width:640px;margin:0 auto"><div style="margin-bottom:var(--space-sm);display:flex;gap:var(--space-sm);flex-wrap:wrap"><span class="badge badge-intermediate">${q.topic}</span><span class="badge" style="background:rgba(6,182,212,0.12);color:var(--color-cyan);border:1px solid rgba(6,182,212,0.2)">填空题</span></div><h3 style="font-family:var(--font-en);font-size:1.15rem;font-weight:600;margin-bottom:var(--space-lg);line-height:1.6;color:var(--text-primary)">${q.question}</h3>${inputHtml}${feedbackHtml}</div></div>`;
}

function renderGrammarResult() {
    const total = currentQuestions.length;
    const percent = Math.round((score / total) * 100);
    let emoji, message;
    if (percent >= 80) { emoji = '🎉'; message = '出色！你的语法掌握得很好！'; }
    else if (percent >= 50) { emoji = '👍'; message = '不错！继续巩固练习！'; }
    else { emoji = '💪'; message = '加油！多做几次会进步的！'; }
    return `<div class="page-enter"><div class="page-header"><h1 class="page-title">练习完成！</h1></div><div class="glass-card-static score-display" style="max-width:480px;margin:0 auto"><div style="font-size:3rem;margin-bottom:var(--space-md)">${emoji}</div><div class="score-big">${score} / ${total}</div><div class="score-label">${message}</div><div style="margin:var(--space-lg) auto;max-width:200px"><div class="progress-bar" style="height:12px"><div class="progress-bar-fill ${percent >= 50 ? 'progress-bar-success' : ''}" style="width:${percent}%"></div></div><div style="font-size:0.85rem;color:var(--text-secondary);margin-top:var(--space-sm)">正确率 ${percent}%</div></div><button class="btn btn-primary btn-lg ripple-btn" id="btn-restart-grammar" style="margin-top:var(--space-md)">🔄 再来一轮</button></div></div>`;
}

export function initGrammar() {
    const content = document.getElementById('content');
    content.addEventListener('click', (e) => {
        if (e.target.closest('#btn-start-grammar') || e.target.closest('#btn-restart-grammar')) {
            sessionActive = true;
            currentQuestions = shuffleAndPick(grammarExercises, 10);
            currentQIndex = 0; score = 0; answered = false; selectedAnswer = null; fillAnswer = '';
            content.innerHTML = renderGrammar(); initGrammar(); return;
        }
        const optionBtn = e.target.closest('.quiz-option');
        if (optionBtn && !answered) {
            answered = true; selectedAnswer = parseInt(optionBtn.dataset.optionIndex);
            if (selectedAnswer === currentQuestions[currentQIndex].answer) score++;
            content.innerHTML = renderGrammar(); initGrammar(); return;
        }
        if (e.target.closest('#btn-submit-fill') && !answered) {
            const input = document.getElementById('fill-input');
            fillAnswer = input ? input.value : ''; answered = true;
            if (fillAnswer.trim().toLowerCase() === currentQuestions[currentQIndex].answer.toLowerCase()) score++;
            content.innerHTML = renderGrammar(); initGrammar(); return;
        }
        if (e.target.closest('#btn-next-q')) {
            currentQIndex++; answered = false; selectedAnswer = null; fillAnswer = '';
            if (currentQIndex >= currentQuestions.length) addGrammarScore(score, currentQuestions.length);
            content.innerHTML = renderGrammar(); initGrammar();
            setTimeout(() => { const input = document.getElementById('fill-input'); if (input) input.focus(); }, 100);
            return;
        }
    });
    content.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && e.target.id === 'fill-input' && !answered) {
            fillAnswer = e.target.value; answered = true;
            if (fillAnswer.trim().toLowerCase() === currentQuestions[currentQIndex].answer.toLowerCase()) score++;
            content.innerHTML = renderGrammar(); initGrammar();
        }
    });
}
