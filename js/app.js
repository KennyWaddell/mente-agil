(function() {
    'use strict';

    function initApp() {
        const Engine = window.MenteAgilEngine;
        const Storage = window.MenteAgilStorage;
        if (!Engine || !Storage) return;

        // --- DOM references ---
        const rootEl = document.documentElement;
        const btnBrandHome = document.getElementById('btn-brand-home');
        const btnThemeToggle = document.getElementById('btn-theme-toggle');
        const navTabs = document.querySelectorAll('.nav-tab');
        const appViews = document.querySelectorAll('.app-view');
        const startScreen = document.getElementById('start-screen');
        const gameScreen = document.getElementById('game-screen');
        const endScreen = document.getElementById('end-screen');
        const allSelectBtns = document.querySelectorAll('.btn-select');
        const btnToggleNeg = document.getElementById('btn-toggle-neg');
        const recordPreview = document.getElementById('record-preview');
        const btnStart = document.getElementById('btn-start');
        const startHint = document.getElementById('start-hint');

        const badgeLevel = document.getElementById('badge-level');
        const badgeMode = document.getElementById('badge-mode');
        const badgeOp = document.getElementById('badge-op');
        const btnExitGame = document.getElementById('btn-exit-game');
        const exitConfirm = document.getElementById('exit-confirm');
        const btnConfirmExit = document.getElementById('btn-confirm-exit');
        const btnCancelExit = document.getElementById('btn-cancel-exit');

        const scoreCorrectEl = document.getElementById('score-correct');
        const scoreIncorrectEl = document.getElementById('score-incorrect');
        const streakCurrentEl = document.getElementById('streak-current');
        const timerDisplayEl = document.getElementById('timer-display');
        const progressText = document.getElementById('progress-text');
        const progressPct = document.getElementById('progress-pct');
        const progressFill = document.getElementById('progress-fill');

        const operationExpr = document.getElementById('operation-expr');
        const questionDisplay = document.getElementById('question-display');
        const answerAreaWrite = document.getElementById('answer-area-write');
        const answerInput = document.getElementById('answer-input');
        const btnCheck = document.getElementById('btn-check');
        const answerAreaMultiple = document.getElementById('answer-area-multiple');
        const optionBtns = document.querySelectorAll('.btn-option');
        const feedbackMsg = document.getElementById('feedback-msg');

        const resultScore = document.getElementById('result-score');
        const resultPercent = document.getElementById('result-percent');
        const recordBadge = document.getElementById('record-badge');
        const resultMessage = document.getElementById('result-message');
        const endTimeEl = document.getElementById('end-time');
        const endAvgEl = document.getElementById('end-avg');
        const endStreakEl = document.getElementById('end-streak');
        const tharekSummaryText = document.getElementById('tharek-summary-text');
        const mistakesList = document.getElementById('mistakes-list');
        const btnRestart = document.getElementById('btn-restart');
        const btnChangeMode = document.getElementById('btn-change-mode');
        const tharekIntroQuote = document.getElementById('tharek-intro-quote');

        const THAREK_INTROS = [
            '«Elige tu reto. Si fallas alguna operación, al final te enseñaré el truco exacto para clavarla la próxima vez».',
            '«La velocidad llega después de la precisión. Tómate cada ejercicio con calma y mantén la racha viva».',
            '«¿Listo para afilar el cálculo? Si te trabas en una cuenta, no pasa nada: cada error es una pista para mejorar».',
        ];

        // --- Game state ---
        const gameState = {
            level: null,
            mode: null,
            operationType: null,
            totalQuestions: 50,
            allowNegatives: false,
            currentQuestionIndex: 0,
            correctAnswers: 0,
            incorrectAnswers: 0,
            currentStreak: 0,
            maxStreak: 0,
            currentQuestionObj: null,
            lastQuestionText: null,
            mistakes: [],
            startTimeMs: 0,
            elapsedMs: 0,
            isLocked: false,
        };

        let pendingTimer = null;
        let validationTimer = null;
        let clockInterval = null;
        let deferredAdvance = false;
        let activeView = 'entrenar';

        const VALID_VIEWS = new Set(['entrenar', 'trucos', 'tablas', 'vidareal', 'logros']);
        const btnOpenLogros = document.getElementById('btn-open-logros');
        const btnLogrosBack = document.getElementById('btn-logros-back');
        const logrosCountPill = document.getElementById('logros-count-pill');
        const logrosUnlockedLabel = document.getElementById('logros-unlocked-label');
        const logrosSummaryGrid = document.getElementById('logros-summary-grid');
        const achievementsGrid = document.getElementById('achievements-grid');
        const appVersionEl = document.getElementById('app-version');
        const btnResetProgress = document.getElementById('btn-reset-progress');
        const resetProgressConfirm = document.getElementById('reset-progress-confirm');
        const btnConfirmReset = document.getElementById('btn-confirm-reset');
        const btnCancelReset = document.getElementById('btn-cancel-reset');
        const resetProgressStatus = document.getElementById('reset-progress-status');
        let lastRunSummary = null;

        function renderLogrosView() {
            const catalog = Storage.ACHIEVEMENTS_CATALOG || [];
            const unlockedIds = new Set(typeof Storage.getUnlockedAchievements === 'function' ? Storage.getUnlockedAchievements() : []);
            const totalCount = catalog.length;
            const unlockedCount = unlockedIds.size;

            if (logrosCountPill) logrosCountPill.textContent = `${unlockedCount}/${totalCount}`;
            if (logrosUnlockedLabel) logrosUnlockedLabel.textContent = `${unlockedCount} de ${totalCount}`;

            if (logrosSummaryGrid && typeof Storage.getGlobalStats === 'function') {
                const s = Storage.getGlobalStats();
                const pct = s.totalQuestionsAnswered > 0 ? Math.round((s.totalCorrect / s.totalQuestionsAnswered) * 100) : 0;
                const mins = s.totalTimeMs > 0 ? Math.max(1, Math.round(s.totalTimeMs / 60000)) : 0;
                const summaryItems = [
                    { label: 'Retos', val: String(s.sessionsCompleted) },
                    { label: 'Precisión', val: `${pct}%` },
                    { label: 'Aciertos', val: `${s.totalCorrect}/${s.totalQuestionsAnswered}` },
                    { label: 'Tiempo / Racha', val: `${mins}m · ${s.bestGlobalStreak}` },
                ];
                while (logrosSummaryGrid.firstChild) logrosSummaryGrid.removeChild(logrosSummaryGrid.firstChild);
                summaryItems.forEach(item => {
                    const box = document.createElement('div');
                    box.className = 'logros-stat-box';
                    const lbl = document.createElement('span');
                    lbl.className = 'logros-stat-label';
                    lbl.textContent = item.label;
                    const val = document.createElement('span');
                    val.className = 'logros-stat-val';
                    val.textContent = item.val;
                    box.appendChild(lbl);
                    box.appendChild(val);
                    logrosSummaryGrid.appendChild(box);
                });
            }

            const btnShareHist = document.getElementById('btn-share-history');
            const startShareStatus = document.getElementById('start-share-status');
            const statsNow = typeof Storage.getGlobalStats === 'function' ? Storage.getGlobalStats() : null;
            const hasHistory = Boolean(statsNow && statsNow.sessionsCompleted > 0);
            const emptyShareMsg = 'Completa al menos 1 reto para generar tu tarjeta de historial.';
            if (btnShareHist) btnShareHist.disabled = !hasHistory;
            if (startShareStatus) {
                if (!hasHistory) startShareStatus.textContent = emptyShareMsg;
                else if (startShareStatus.textContent === emptyShareMsg) startShareStatus.textContent = '';
            }
            if (btnResetProgress) {
                const hasProgress = hasHistory || unlockedCount > 0;
                btnResetProgress.disabled = !hasProgress;
                if (resetProgressStatus) {
                    const emptyResetMsg = 'Aún no tienes progreso guardado para borrar.';
                    if (!hasProgress && !resetProgressStatus.textContent) {
                        resetProgressStatus.className = 'reset-progress-status';
                        resetProgressStatus.textContent = emptyResetMsg;
                    } else if (hasProgress && resetProgressStatus.textContent === emptyResetMsg) {
                        resetProgressStatus.textContent = '';
                    }
                }
            }

            if (achievementsGrid) {
                while (achievementsGrid.firstChild) achievementsGrid.removeChild(achievementsGrid.firstChild);
                catalog.forEach(ach => {
                    const isUnlocked = unlockedIds.has(ach.id);
                    const card = document.createElement('article');
                    card.className = `achievement-card ${isUnlocked ? 'unlocked' : 'locked'}`;

                    const icon = document.createElement('span');
                    icon.className = 'achievement-icon';
                    icon.setAttribute('aria-hidden', 'true');
                    icon.textContent = isUnlocked ? ach.icon : '🔒';

                    const body = document.createElement('div');
                    body.className = 'achievement-body';
                    const h3 = document.createElement('h3');
                    h3.textContent = ach.title;
                    const p = document.createElement('p');
                    p.textContent = ach.desc;
                    const status = document.createElement('span');
                    status.className = 'achievement-status';
                    status.textContent = isUnlocked ? '✅ Desbloqueado' : 'Bloqueado';

                    body.appendChild(h3);
                    body.appendChild(p);
                    body.appendChild(status);
                    card.appendChild(icon);
                    card.appendChild(body);
                    achievementsGrid.appendChild(card);
                });
            }
        }

        function applyConfigToUI(cfg) {
            const c = cfg || (typeof Storage.getSavedConfig === 'function' ? Storage.getSavedConfig() : null);
            if (!c) return;
            gameState.level = c.level;
            gameState.mode = c.mode;
            gameState.operationType = c.operationType;
            gameState.totalQuestions = c.totalQuestions;
            gameState.allowNegatives = Boolean(c.allowNegatives);

            allSelectBtns.forEach(btn => {
                const g = btn.dataset.group;
                let match = false;
                if (g === 'level') match = btn.dataset.level === c.level;
                else if (g === 'mode') match = btn.dataset.mode === c.mode;
                else if (g === 'optype') match = btn.dataset.optype === c.operationType;
                else if (g === 'count') match = Number(btn.dataset.count) === c.totalQuestions;
                btn.classList.toggle('selected', match);
                btn.setAttribute('aria-pressed', String(match));
            });

            if (btnToggleNeg) {
                btnToggleNeg.setAttribute('aria-pressed', String(gameState.allowNegatives));
                btnToggleNeg.textContent = gameState.allowNegatives ? 'Activado' : 'Desactivado';
            }
            updateStartHint();
        }

        function switchView(viewName, updateHash) {
            const target = VALID_VIEWS.has(viewName) ? viewName : 'entrenar';
            if (activeView === 'entrenar' && target !== 'entrenar' && gameScreen.classList.contains('active')) {
                returnToConfig(true);
            }
            if (activeView === 'logros' && target !== 'logros' && resetProgressConfirm) {
                resetProgressConfirm.classList.remove('visible');
            }
            activeView = target;
            if (target === 'logros') {
                renderLogrosView();
            }
            appViews.forEach(v => {
                v.classList.toggle('active', v.id === `view-${target}`);
            });
            navTabs.forEach(tab => {
                const isActive = tab.dataset.view === target;
                tab.classList.toggle('active', isActive);
                if (isActive) tab.setAttribute('aria-current', 'page');
                else tab.removeAttribute('aria-current');
            });
            if (btnOpenLogros) {
                btnOpenLogros.classList.toggle('active', target === 'logros');
            }
            if (updateHash && typeof window !== 'undefined' && window.location) {
                const nextHash = `#${target}`;
                if (window.location.hash !== nextHash) {
                    window.location.hash = nextHash;
                }
            }
        }

        function readViewFromHash() {
            if (typeof window === 'undefined' || !window.location) return 'entrenar';
            const raw = String(window.location.hash || '').replace(/^#/, '').toLowerCase();
            return VALID_VIEWS.has(raw) ? raw : 'entrenar';
        }

        // --- Theme ---
        function applyTheme(theme, persist) {
            const normalized = theme === 'dark' ? 'dark' : 'light';
            rootEl.setAttribute('data-theme', normalized);
            const isDark = normalized === 'dark';
            btnThemeToggle.textContent = isDark ? '☀️ Modo claro' : '🌙 Modo oscuro';
            btnThemeToggle.setAttribute('aria-pressed', String(isDark));
            btnThemeToggle.setAttribute('aria-label', isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
            if (persist) Storage.saveTheme(normalized);
        }

        // --- Timers ---
        function clearValidationTimer() {
            if (validationTimer !== null) {
                clearTimeout(validationTimer);
                validationTimer = null;
            }
        }

        function clearPendingTimer() {
            if (pendingTimer !== null) {
                clearTimeout(pendingTimer);
                pendingTimer = null;
            }
            clearValidationTimer();
        }

        function stopClock() {
            if (clockInterval !== null) {
                clearInterval(clockInterval);
                clockInterval = null;
            }
        }

        function formatDuration(ms) {
            const totalSec = Math.max(0, Math.floor(ms / 1000));
            const mins = Math.floor(totalSec / 60);
            const secs = totalSec % 60;
            return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
        }

        function updateClockDisplay() {
            if (gameState.startTimeMs <= 0) {
                timerDisplayEl.textContent = '00:00';
                return;
            }
            gameState.elapsedMs = Date.now() - gameState.startTimeMs;
            timerDisplayEl.textContent = formatDuration(gameState.elapsedMs);
        }

        function startClock() {
            stopClock();
            gameState.startTimeMs = Date.now();
            gameState.elapsedMs = 0;
            timerDisplayEl.textContent = '00:00';
            clockInterval = setInterval(updateClockDisplay, 250);
        }

        // --- Screens & Config ---
        function showScreen(screen) {
            [startScreen, gameScreen, endScreen].forEach(s => s.classList.remove('active'));
            screen.classList.add('active');
            screen.style.animation = 'none';
            screen.offsetHeight;
            screen.style.animation = '';
        }

        function setRandomTharekIntro() {
            if (!tharekIntroQuote) return;
            const idx = Engine.randomInt(0, THAREK_INTROS.length - 1);
            tharekIntroQuote.textContent = THAREK_INTROS[idx];
        }

        function updateRecordPreview() {
            if (!gameState.level || !gameState.mode || !gameState.operationType) {
                recordPreview.classList.remove('visible');
                recordPreview.textContent = '';
                return;
            }
            const rec = Storage.getRecord(gameState);
            if (!rec) {
                recordPreview.classList.remove('visible');
                recordPreview.textContent = '';
                return;
            }
            recordPreview.textContent = `🏆 Récord actual: ${rec.bestScore}/${gameState.totalQuestions} · ⏱️ ${formatDuration(rec.bestTimeMs)} · 🔥 Racha ${rec.bestStreak}`;
            recordPreview.classList.add('visible');
        }

        function updateStartHint() {
            if (gameState.level && gameState.mode && gameState.operationType) {
                btnStart.disabled = false;
                startHint.textContent = '¡Todo listo! Pulsa para comenzar.';
            } else {
                btnStart.disabled = true;
                const missing = [];
                if (!gameState.level) missing.push('nivel');
                if (!gameState.mode) missing.push('modo');
                if (!gameState.operationType) missing.push('operación');
                startHint.textContent = 'Selecciona: ' + missing.join(', ') + ' para comenzar';
            }
            updateRecordPreview();
        }

        function hideExitConfirm() {
            exitConfirm.classList.remove('visible');
        }

        function requestExitGame() {
            if (gameState.currentQuestionIndex === 0 && !gameState.isLocked) {
                returnToConfig(true);
                return;
            }
            if (pendingTimer !== null) {
                clearPendingTimer();
                deferredAdvance = true;
            }
            exitConfirm.classList.add('visible');
            btnCancelExit.focus();
        }

        function cancelExitGame() {
            hideExitConfirm();
            if (deferredAdvance) {
                deferredAdvance = false;
                if (gameState.currentQuestionIndex >= gameState.totalQuestions) endGame();
                else nextQuestion();
                return;
            }
            if (gameState.mode === 'write') answerInput.focus();
        }

        function updateBadges() {
            const levelConfig = {
                easy:      { class: 'badge-level-easy', text: '🌱 Fácil' },
                normal:    { class: 'badge-level-normal', text: '📘 Normal' },
                hard:      { class: 'badge-level-hard', text: '🔥 Difícil' },
                legendary: { class: 'badge-level-legendary', text: '👑 Legendario' },
            };
            const lc = levelConfig[gameState.level] || levelConfig.easy;
            badgeLevel.className = 'badge ' + lc.class;
            badgeLevel.textContent = lc.text;
            badgeMode.textContent = gameState.mode === 'write' ? '⌨️ Escritura' : '🔘 Opción múltiple';

            const opMap = {
                addition: '➕ Sumas',
                subtraction: '➖ Restas',
                multiplication: '✖️ Multiplicar',
                division: '➗ Dividir',
                mixed: '🔀 Mixto',
            };
            const negTag = gameState.allowNegatives ? ' · ±' : '';
            badgeOp.textContent = (opMap[gameState.operationType] || opMap.addition) + negTag;

            progressFill.classList.remove('level-easy', 'level-normal', 'level-hard', 'level-legendary');
            progressFill.classList.add('level-' + gameState.level);
        }

        function updateScoreDisplay() {
            scoreCorrectEl.textContent = gameState.correctAnswers;
            scoreIncorrectEl.textContent = gameState.incorrectAnswers;
            streakCurrentEl.textContent = gameState.currentStreak;
            const qNum = Math.min(gameState.currentQuestionIndex + 1, gameState.totalQuestions);
            progressText.textContent = `Pregunta ${qNum} / ${gameState.totalQuestions}`;
            const pct = Math.round((gameState.currentQuestionIndex / gameState.totalQuestions) * 100);
            progressPct.textContent = pct + '%';
            progressFill.style.width = pct + '%';
        }

        function displayQuestion(question) {
            clearValidationTimer();
            hideExitConfirm();
            operationExpr.textContent = `${Engine.formatQuestionText(question)} = `;
            questionDisplay.classList.remove('is-correct', 'is-incorrect');
            feedbackMsg.textContent = '';
            feedbackMsg.className = 'feedback-msg';
            answerInput.classList.remove('correct-flash', 'incorrect-flash');
            answerInput.value = '';
            answerInput.setAttribute('inputmode', gameState.allowNegatives ? 'text' : 'numeric');
            if (gameState.mode === 'write') answerInput.focus();
            optionBtns.forEach(btn => {
                btn.classList.remove('correct-highlight', 'incorrect-highlight');
                btn.disabled = false;
            });
            btnCheck.disabled = false;
            gameState.isLocked = false;
        }

        function nextQuestion() {
            if (gameState.currentQuestionIndex >= gameState.totalQuestions) {
                endGame();
                return;
            }

            let question;
            let questionText;
            let attempts = 0;
            do {
                question = Engine.generateQuestion(gameState.level, gameState.operationType, gameState.allowNegatives);
                questionText = Engine.formatQuestionText(question);
                attempts++;
            } while (questionText === gameState.lastQuestionText && attempts < 30);

            gameState.lastQuestionText = questionText;
            gameState.currentQuestionObj = question;

            if (gameState.mode === 'write') {
                answerAreaWrite.style.display = 'flex';
                answerAreaMultiple.style.display = 'none';
            } else {
                answerAreaWrite.style.display = 'none';
                answerAreaMultiple.style.display = 'grid';
                const wrongOpts = Engine.generateWrongOptions(
                    question.answer,
                    gameState.level,
                    question.op,
                    gameState.allowNegatives
                );
                const correctPos = Engine.randomInt(0, 3);
                const allOptions = wrongOpts.slice();
                allOptions.splice(correctPos, 0, question.answer);

                optionBtns.forEach((btn, i) => {
                    const valueEl = btn.querySelector('.option-value');
                    if (valueEl) valueEl.textContent = allOptions[i];
                    else btn.textContent = allOptions[i];
                    btn.setAttribute('aria-label', `Opción ${i + 1}: ${allOptions[i]}`);
                    btn.dataset.correct = (allOptions[i] === question.answer) ? 'true' : 'false';
                });
            }

            displayQuestion(question);
            updateScoreDisplay();
        }

        function scheduleAdvance(delayMs) {
            clearPendingTimer();
            pendingTimer = setTimeout(() => {
                pendingTimer = null;
                if (exitConfirm.classList.contains('visible')) {
                    deferredAdvance = true;
                    return;
                }
                if (gameState.currentQuestionIndex >= gameState.totalQuestions) endGame();
                else nextQuestion();
            }, delayMs);
        }

        function advanceImmediately() {
            if (!gameState.isLocked || pendingTimer === null || exitConfirm.classList.contains('visible')) return;
            clearPendingTimer();
            if (gameState.currentQuestionIndex >= gameState.totalQuestions) endGame();
            else nextQuestion();
        }

        function handleCorrect() {
            clearValidationTimer();
            gameState.correctAnswers++;
            gameState.currentStreak++;
            if (gameState.currentStreak > gameState.maxStreak) {
                gameState.maxStreak = gameState.currentStreak;
            }
            gameState.currentQuestionIndex++;
            updateScoreDisplay();
            feedbackMsg.textContent = '✅ ¡Correcto!';
            feedbackMsg.className = 'feedback-msg correct';
            questionDisplay.classList.remove('is-incorrect');
            questionDisplay.classList.add('is-correct');
            gameState.isLocked = true;
            scheduleAdvance(600);
        }

        function handleIncorrect(userAnswerText) {
            clearValidationTimer();
            const q = gameState.currentQuestionObj;
            gameState.incorrectAnswers++;
            gameState.currentStreak = 0;
            gameState.currentQuestionIndex++;
            gameState.mistakes.push({
                questionText: Engine.formatQuestionText(q),
                userAnswer: userAnswerText,
                correctAnswer: q.answer,
                explanation: Engine.explainQuestion(q),
            });
            updateScoreDisplay();
            feedbackMsg.textContent = `❌ Era ${q.answer} · Pulsa Enter para seguir`;
            feedbackMsg.className = 'feedback-msg incorrect';
            questionDisplay.classList.remove('is-correct');
            questionDisplay.classList.add('is-incorrect');
            gameState.isLocked = true;
            scheduleAdvance(2500);
        }

        function showFormatError() {
            clearValidationTimer();
            answerInput.classList.add('incorrect-flash');
            feedbackMsg.textContent = '⚠️ Ingresa solo números enteros (ej. 15 o -4).';
            feedbackMsg.className = 'feedback-msg incorrect';
            validationTimer = setTimeout(() => {
                validationTimer = null;
                answerInput.classList.remove('incorrect-flash');
                feedbackMsg.textContent = '';
                feedbackMsg.className = 'feedback-msg';
            }, 1400);
            answerInput.value = '';
            answerInput.focus();
        }

        function validateWrittenAnswer() {
            if (gameState.isLocked) return;
            hideExitConfirm();
            const hasBadInput = Boolean(answerInput.validity && answerInput.validity.badInput);
            const rawValue = answerInput.value.trim();
            if (hasBadInput) {
                showFormatError();
                return;
            }
            if (rawValue === '') {
                answerInput.focus();
                return;
            }
            if (!/^-?\d+$/.test(rawValue)) {
                showFormatError();
                return;
            }
            const parsed = Number(rawValue);
            btnCheck.disabled = true;
            if (parsed === gameState.currentQuestionObj.answer) {
                answerInput.classList.add('correct-flash');
                handleCorrect();
            } else {
                answerInput.classList.add('incorrect-flash');
                handleIncorrect(String(parsed));
            }
        }

        function validateOption(selectedBtn) {
            if (gameState.isLocked) return;
            hideExitConfirm();
            const valueEl = selectedBtn.querySelector('.option-value');
            const chosenText = valueEl ? valueEl.textContent : selectedBtn.textContent;
            const isCorrect = selectedBtn.dataset.correct === 'true';
            optionBtns.forEach(b => { b.disabled = true; });
            if (isCorrect) {
                selectedBtn.classList.add('correct-highlight');
                handleCorrect();
            } else {
                selectedBtn.classList.add('incorrect-highlight');
                optionBtns.forEach(b => {
                    if (b.dataset.correct === 'true') b.classList.add('correct-highlight');
                });
                handleIncorrect(chosenText);
            }
        }

        function renderMistakesReview() {
            while (mistakesList.firstChild) {
                mistakesList.removeChild(mistakesList.firstChild);
            }

            const nameSpan = document.createElement('span');
            nameSpan.className = 'tharek-name';
            nameSpan.textContent = 'Profesor Tharek: ';
            while (tharekSummaryText.firstChild) {
                tharekSummaryText.removeChild(tharekSummaryText.firstChild);
            }
            tharekSummaryText.appendChild(nameSpan);

            if (gameState.mistakes.length === 0) {
                tharekSummaryText.appendChild(
                    document.createTextNode('«¡Impecable! No fallaste ni una sola operación. Sube el nivel o prueba con negativos para seguir afilando la mente».')
                );
                return;
            }

            tharekSummaryText.appendChild(
                document.createTextNode(`«Aquí tienes los ${gameState.mistakes.length} fallos de esta ronda. Léelos con calma: entender el truco vale más que memorizar».`)
            );

            for (const item of gameState.mistakes) {
                const card = document.createElement('article');
                card.className = 'mistake-item';

                const head = document.createElement('div');
                head.className = 'mistake-head';

                const opSpan = document.createElement('span');
                opSpan.textContent = `${item.questionText} = ${item.correctAnswer}`;

                const ansSpan = document.createElement('span');
                const userSpan = document.createElement('span');
                userSpan.className = 'mistake-user';
                userSpan.textContent = `Pusiste: ${item.userAnswer}`;
                const sep = document.createTextNode(' · ');
                const okSpan = document.createElement('span');
                okSpan.className = 'mistake-correct';
                okSpan.textContent = `Correcta: ${item.correctAnswer}`;
                ansSpan.appendChild(userSpan);
                ansSpan.appendChild(sep);
                ansSpan.appendChild(okSpan);

                head.appendChild(opSpan);
                head.appendChild(ansSpan);

                const tip = document.createElement('p');
                tip.className = 'mistake-tip';
                tip.textContent = item.explanation;

                card.appendChild(head);
                card.appendChild(tip);
                mistakesList.appendChild(card);
            }
        }

        function endGame() {
            clearPendingTimer();
            stopClock();
            deferredAdvance = false;
            hideExitConfirm();

            const elapsedMs = gameState.startTimeMs > 0 ? Math.max(0, Date.now() - gameState.startTimeMs) : 0;
            const total = gameState.correctAnswers + gameState.incorrectAnswers;
            const pct = total > 0 ? Math.round((gameState.correctAnswers / total) * 100) : 0;
            const avgSec = total > 0 ? (elapsedMs / 1000 / total).toFixed(1) : '0.0';

            let scoreClass, msgClass, message;
            if (pct >= 90)      { scoreClass = 'excellent'; msgClass = 'msg-excellent'; message = '🏆 ¡Excelente! Dominio total del cálculo mental.'; }
            else if (pct >= 70) { scoreClass = 'good';      msgClass = 'msg-good';      message = '👏 ¡Muy bien! Vas por muy buen camino.'; }
            else if (pct >= 50) { scoreClass = 'ok';        msgClass = 'msg-ok';        message = '📚 Buen intento. Revisa los trucos de Tharek abajo.'; }
            else                { scoreClass = 'low';       msgClass = 'msg-low';       message = '💪 Sin miedo: revisa cada explicación abajo e inténtalo de nuevo.'; }

            const { isNewRecord } = Storage.updateRecord(gameState, gameState.correctAnswers, elapsedMs, gameState.maxStreak);
            if (typeof Storage.updateGlobalStats === 'function') {
                const updatedStats = Storage.updateGlobalStats(total, gameState.correctAnswers, elapsedMs, gameState.maxStreak);
                if (typeof Storage.evaluateAchievements === 'function') {
                    Storage.evaluateAchievements(updatedStats, { pct, level: gameState.level });
                }
                renderLogrosView();
            }

            const OP_LABELS = {
                addition: 'Sumas',
                subtraction: 'Restas',
                multiplication: 'Multiplicación',
                division: 'División',
                mixed: 'Mixto',
            };
            const levelCfg = Engine.LEVELS ? Engine.LEVELS[gameState.level] : null;
            lastRunSummary = {
                correctCount: gameState.correctAnswers,
                totalCount: gameState.totalQuestions,
                pct,
                levelLabel: levelCfg ? levelCfg.label : String(gameState.level || ''),
                opLabel: OP_LABELS[gameState.operationType] || String(gameState.operationType || ''),
                timeText: formatDuration(elapsedMs),
                maxStreak: gameState.maxStreak,
            };
            const shareStatusEl = document.getElementById('share-card-status');
            if (shareStatusEl) shareStatusEl.textContent = '';

            resultScore.textContent = `${gameState.correctAnswers} / ${gameState.totalQuestions}`;
            resultScore.className = 'result-score ' + scoreClass;
            resultPercent.textContent = `${pct}% de aciertos`;
            recordBadge.classList.toggle('visible', isNewRecord);
            resultMessage.textContent = message;
            resultMessage.className = 'result-message ' + msgClass;

            endTimeEl.textContent = formatDuration(elapsedMs);
            endAvgEl.textContent = `${avgSec} s`;
            endStreakEl.textContent = String(gameState.maxStreak);

            renderMistakesReview();
            showScreen(endScreen);
        }

        function restartGame() {
            clearPendingTimer();
            deferredAdvance = false;
            hideExitConfirm();
            gameState.currentQuestionIndex = 0;
            gameState.correctAnswers = 0;
            gameState.incorrectAnswers = 0;
            gameState.currentStreak = 0;
            gameState.maxStreak = 0;
            gameState.currentQuestionObj = null;
            gameState.lastQuestionText = null;
            gameState.mistakes = [];
            gameState.isLocked = false;

            updateBadges();
            startClock();
            showScreen(gameScreen);
            nextQuestion();
        }

        function returnToConfig(preserveSelections) {
            clearPendingTimer();
            stopClock();
            deferredAdvance = false;
            hideExitConfirm();
            if (!preserveSelections) {
                allSelectBtns.forEach(b => {
                    if (b.dataset.group === 'count') {
                        const isDefault = b.dataset.count === '50';
                        b.classList.toggle('selected', isDefault);
                        b.setAttribute('aria-pressed', String(isDefault));
                    } else {
                        b.classList.remove('selected');
                        b.setAttribute('aria-pressed', 'false');
                    }
                });
                gameState.level = null;
                gameState.mode = null;
                gameState.operationType = null;
                gameState.totalQuestions = 50;
                gameState.allowNegatives = false;
                btnToggleNeg.setAttribute('aria-pressed', 'false');
                btnToggleNeg.textContent = 'Desactivado';
            }
            updateStartHint();
            setRandomTharekIntro();
            showScreen(startScreen);
        }

        // --- Event listeners ---
        btnThemeToggle.addEventListener('click', function() {
            const nextTheme = rootEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            applyTheme(nextTheme, true);
        });

        allSelectBtns.forEach(btn => {
            btn.addEventListener('click', function() {
                const group = this.dataset.group;
                document.querySelectorAll(`.btn-select[data-group="${group}"]`).forEach(s => {
                    s.classList.remove('selected');
                    s.setAttribute('aria-pressed', 'false');
                });
                this.classList.add('selected');
                this.setAttribute('aria-pressed', 'true');
                if (group === 'level') gameState.level = this.dataset.level;
                else if (group === 'mode') gameState.mode = this.dataset.mode;
                else if (group === 'optype') gameState.operationType = this.dataset.optype;
                else if (group === 'count') gameState.totalQuestions = Number(this.dataset.count) || 15;
                if (typeof Storage.saveConfig === 'function') {
                    Storage.saveConfig(gameState);
                }
                updateStartHint();
            });
        });

        btnToggleNeg.addEventListener('click', function() {
            gameState.allowNegatives = !gameState.allowNegatives;
            this.setAttribute('aria-pressed', String(gameState.allowNegatives));
            this.textContent = gameState.allowNegatives ? 'Activado' : 'Desactivado';
            if (typeof Storage.saveConfig === 'function') {
                Storage.saveConfig(gameState);
            }
            updateRecordPreview();
        });

        btnStart.addEventListener('click', function() {
            if (!gameState.level || !gameState.mode || !gameState.operationType) return;
            restartGame();
        });

        btnCheck.addEventListener('click', validateWrittenAnswer);
        answerInput.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.code === 'NumpadEnter') {
                e.preventDefault();
                if (!gameState.isLocked) {
                    e.stopPropagation();
                    validateWrittenAnswer();
                }
            }
        });

        optionBtns.forEach(btn => {
            btn.addEventListener('click', function() {
                if (gameState.mode !== 'multiple') return;
                validateOption(this);
            });
        });

        document.addEventListener('keydown', function(e) {
            if (e.ctrlKey || e.metaKey || e.altKey) return;
            if (activeView === 'logros') {
                if (e.key === 'Escape' && resetProgressConfirm && resetProgressConfirm.classList.contains('visible')) {
                    e.preventDefault();
                    resetProgressConfirm.classList.remove('visible');
                }
                return;
            }
            if (activeView !== 'entrenar') return;
            const isEnter = e.key === 'Enter' || e.code === 'NumpadEnter';

            if (startScreen.classList.contains('active')) {
                if (isEnter && !btnStart.disabled) {
                    const active = document.activeElement;
                    if (active && active.tagName === 'INPUT') return;
                    if (!active || active.tagName !== 'BUTTON' || active === btnStart) {
                        e.preventDefault();
                        restartGame();
                    }
                }
                return;
            }

            if (endScreen.classList.contains('active')) {
                if (isEnter) {
                    const active = document.activeElement;
                    if (active && active.tagName === 'INPUT') return;
                    if (!active || active.tagName !== 'BUTTON' || active === btnRestart) {
                        e.preventDefault();
                        restartGame();
                    }
                } else if (e.key === 'Escape') {
                    e.preventDefault();
                    returnToConfig(true);
                }
                return;
            }

            if (!gameScreen.classList.contains('active')) return;
            if (e.key === 'Escape') {
                if (exitConfirm.classList.contains('visible')) cancelExitGame();
                else requestExitGame();
                return;
            }
            if (isEnter && gameState.isLocked) {
                e.preventDefault();
                advanceImmediately();
                return;
            }
            if (gameState.mode !== 'multiple' || gameState.isLocked) return;
            const numMap = { '1': 0, '2': 1, '3': 2, '4': 3, Numpad1: 0, Numpad2: 1, Numpad3: 2, Numpad4: 3 };
            const idx = Object.prototype.hasOwnProperty.call(numMap, e.key)
                ? numMap[e.key]
                : (Object.prototype.hasOwnProperty.call(numMap, e.code) ? numMap[e.code] : -1);
            if (idx >= 0) {
                e.preventDefault();
                if (optionBtns[idx] && !optionBtns[idx].disabled) {
                    validateOption(optionBtns[idx]);
                }
            }
        });

        btnExitGame.addEventListener('click', requestExitGame);
        btnConfirmExit.addEventListener('click', function() { returnToConfig(false); });
        btnCancelExit.addEventListener('click', cancelExitGame);
        btnRestart.addEventListener('click', restartGame);
        btnChangeMode.addEventListener('click', function() { returnToConfig(true); });

        // Navigation tabs & hashchange
        if (btnBrandHome) {
            btnBrandHome.addEventListener('click', function() {
                switchView('entrenar', true);
                returnToConfig(true);
            });
        }

        navTabs.forEach(tab => {
            tab.addEventListener('click', function() {
                switchView(this.dataset.view, true);
            });
        });
        if (typeof window !== 'undefined' && window.addEventListener) {
            window.addEventListener('hashchange', function() {
                switchView(readViewFromHash(), false);
            });
        }

        if (btnOpenLogros) {
            btnOpenLogros.addEventListener('click', function() {
                if (resetProgressConfirm) resetProgressConfirm.classList.remove('visible');
                if (resetProgressStatus) resetProgressStatus.textContent = '';
                switchView('logros', true);
            });
        }
        if (btnLogrosBack) {
            btnLogrosBack.addEventListener('click', function() {
                if (resetProgressConfirm) resetProgressConfirm.classList.remove('visible');
                switchView('entrenar', true);
            });
        }
        if (btnResetProgress && resetProgressConfirm) {
            btnResetProgress.addEventListener('click', function() {
                if (resetProgressStatus) resetProgressStatus.textContent = '';
                resetProgressConfirm.classList.add('visible');
            });
        }
        if (btnCancelReset && resetProgressConfirm) {
            btnCancelReset.addEventListener('click', function() {
                resetProgressConfirm.classList.remove('visible');
            });
        }
        if (btnConfirmReset) {
            btnConfirmReset.addEventListener('click', function() {
                const ok = typeof Storage.resetAllProgress === 'function' ? Storage.resetAllProgress() : false;
                if (!ok) {
                    if (resetProgressConfirm) resetProgressConfirm.classList.remove('visible');
                    if (resetProgressStatus) {
                        resetProgressStatus.className = 'reset-progress-status is-error';
                        resetProgressStatus.textContent = '❌ No se pudo borrar el progreso (almacenamiento bloqueado).';
                    }
                    return;
                }
                lastRunSummary = null;
                clearPendingTimer();
                stopClock();
                const shareStatusEl = document.getElementById('share-card-status');
                const startShareStatusEl = document.getElementById('start-share-status');
                const shareNickEl = document.getElementById('share-nickname');
                const startShareNickEl = document.getElementById('start-share-nickname');
                if (shareStatusEl) shareStatusEl.textContent = '';
                if (startShareStatusEl) startShareStatusEl.textContent = '';
                if (shareNickEl) shareNickEl.value = '';
                if (startShareNickEl) startShareNickEl.value = '';
                applyConfigToUI(Storage.DEFAULT_CONFIG);
                updateRecordPreview();
                renderLogrosView();
                showScreen(startScreen);
                if (resetProgressConfirm) resetProgressConfirm.classList.remove('visible');
                if (resetProgressStatus) {
                    resetProgressStatus.className = 'reset-progress-status';
                    resetProgressStatus.textContent = '✅ Progreso borrado. ¡Todo listo para empezar de cero!';
                }
            });
        }

        // Init
        if (appVersionEl && Storage.APP_VERSION) {
            appVersionEl.textContent = Storage.APP_VERSION;
        }
        applyTheme(Storage.getSavedTheme(), false);
        setRandomTharekIntro();
        applyConfigToUI();
        renderLogrosView();
        showScreen(startScreen);
        if (window.MenteAgilTrucos && typeof window.MenteAgilTrucos.initTrucosUI === 'function') {
            window.MenteAgilTrucos.initTrucosUI();
        }
        if (window.MenteAgilTablas && typeof window.MenteAgilTablas.initTablasUI === 'function') {
            window.MenteAgilTablas.initTablasUI(() => activeView === 'tablas');
        }
        if (window.MenteAgilVidaReal && typeof window.MenteAgilVidaReal.initVidaRealUI === 'function') {
            window.MenteAgilVidaReal.initVidaRealUI();
        }
        if (window.MenteAgilShare && typeof window.MenteAgilShare.initShareUI === 'function') {
            window.MenteAgilShare.initShareUI(
                () => ({
                    summary: lastRunSummary,
                    globalStats: typeof Storage.getGlobalStats === 'function' ? Storage.getGlobalStats() : null,
                }),
                () => {
                    const stats = typeof Storage.getGlobalStats === 'function' ? Storage.getGlobalStats() : null;
                    if (!stats || stats.sessionsCompleted <= 0) return null;
                    const pct = stats.totalQuestionsAnswered > 0
                        ? Math.round((stats.totalCorrect / stats.totalQuestionsAnswered) * 100)
                        : 0;
                    const mins = Math.max(1, Math.round(stats.totalTimeMs / 60000));
                    return {
                        summary: {
                            correctCount: stats.totalCorrect,
                            totalCount: stats.totalQuestionsAnswered,
                            pct,
                            levelLabel: 'Historial acumulado',
                            opLabel: `${stats.sessionsCompleted} reto${stats.sessionsCompleted === 1 ? '' : 's'}`,
                            timeText: `${mins} min`,
                            maxStreak: stats.bestGlobalStreak,
                        },
                        globalStats: stats,
                    };
                }
            );
        }
        if (
            typeof navigator !== 'undefined' &&
            'serviceWorker' in navigator &&
            typeof window !== 'undefined' &&
            window.location &&
            (window.location.protocol === 'https:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
        ) {
            window.addEventListener('load', function() {
                navigator.serviceWorker.register('./sw.js').catch(function() {});
            });
        }
        switchView(readViewFromHash(), false);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initApp);
    } else {
        initApp();
    }
})();
