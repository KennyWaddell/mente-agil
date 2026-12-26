(function(globalScope) {
    'use strict';

    const TABLE_TIPS = {
        1:  'Todo número multiplicado por 1 se queda exactamente igual.',
        2:  'Multiplicar por 2 es simplemente sumar el número consigo mismo (el doble).',
        3:  'Calcula el doble y súmale el número original una vez más.',
        4:  'Duplica el número y vuelve a duplicar el resultado (doble del doble).',
        5:  'Multiplica por 10 y saca la mitad. Siempre acaba en 0 o en 5.',
        6:  'Calcula × 5 y súmale el número original (o el triple del doble).',
        7:  'Multiplica × 5 y súmale el doble (× 2). Ej.: 7 × 8 = 40 + 16 = 56.',
        8:  'Duplica tres veces seguidas: × 2, × 2 y × 2.',
        9:  'Multiplica por 10 y resta el número original (ej. 9 × 7 = 70 − 7 = 63).',
        10: 'Solo añade un 0 al final del número.',
        11: 'Del 1 al 9 se repite el dígito (11 × 6 = 66). Desde 10, calcula × 10 + el número.',
        12: 'Calcula × 10 y súmale el doble (× 2). Muy útil para docenas.',
        13: 'Multiplica × 10 y súmale el triple (× 3).',
        14: 'Calcula × 10 y súmale × 4 (o multiplica × 7 y duplica).',
        15: 'Multiplica × 10 y súmale su mitad (ej. 15 × 8 = 80 + 40 = 120).',
        16: 'Duplica cuatro veces seguidas (× 2, × 2, × 2, × 2) o haz × 10 + × 6.',
        17: 'Multiplica × 20 y réstale el triple (× 3), o haz × 10 + × 7.',
        18: 'Multiplica × 20 y réstale el doble (× 2). Ej.: 18 × 6 = 120 − 12 = 108.',
        19: 'Multiplica × 20 y réstale el número original una vez (19 × 7 = 140 − 7 = 133).',
        20: 'Duplica el número y añádele un 0 al final.',
    };

    const PERCENT_ROWS = [
        ['5%', '0,05', '1 / 20', 'Divide entre 20 (o calcula el 10% y saca la mitad)'],
        ['10%', '0,10', '1 / 10', 'Corre la coma 1 lugar a la izquierda (divide entre 10)'],
        ['20%', '0,20', '1 / 5', 'Divide entre 5 (o calcula el 10% y duplica)'],
        ['25%', '0,25', '1 / 4', 'Divide entre 4 (mitad de la mitad)'],
        ['33,3%', '0,333…', '1 / 3', 'Divide entre 3 aproximadamente'],
        ['50%', '0,50', '1 / 2', 'La mitad exacta (divide entre 2)'],
        ['75%', '0,75', '3 / 4', 'Calcula la mitad (50%) + la mitad de esa mitad (25%)'],
        ['100%', '1,00', '1 / 1', 'El total completo'],
    ];

    const CONVERSION_ROWS = [
        ['Longitud', '1 km = 1.000 m · 1 m = 100 cm · 1 cm = 10 mm'],
        ['Peso / Masa', '1 kg = 1.000 g · 0,5 kg = 500 g · 0,25 kg = 250 g'],
        ['Volumen', '1 litro = 1.000 ml · 0,5 l = 500 ml · 0,25 l = 250 ml'],
        ['Horas decimales', '0,25 h = 15 min · 0,5 h = 30 min · 0,75 h = 45 min · 1,5 h = 1 h 30 min'],
    ];

    const PERCENT_QUIZ = [
        { q: '¿A qué fracción equivale el 25%?', a: '1 / 4', opts: ['1 / 2', '1 / 4', '1 / 5', '3 / 4'], tip: '25% es la cuarta parte (divide entre 4).' },
        { q: '¿Cuánto es el 50% de 80?', a: '40', opts: ['20', '40', '16', '60'], tip: '50% es siempre la mitad exacta.' },
        { q: '¿Qué porcentaje equivale a 0,20?', a: '20%', opts: ['2%', '20%', '25%', '50%'], tip: '0,20 = 20 centésimas = 20%.' },
        { q: '¿Cuánto es el 10% de 350?', a: '35', opts: ['3,5', '35', '70', '17,5'], tip: 'Para el 10%, divide entre 10.' },
        { q: '¿A qué fracción equivale el 75%?', a: '3 / 4', opts: ['1 / 4', '2 / 3', '3 / 4', '4 / 5'], tip: '75% son tres cuartos (50% + 25%).' },
    ];

    const CONVERSION_QUIZ = [
        { q: '¿Cuántos minutos son 0,5 horas?', a: '30 minutos', opts: ['50 minutos', '30 minutos', '15 minutos', '45 minutos'], tip: '0,5 h es media hora = 30 minutos.' },
        { q: '¿Cuántos minutos son 1,5 horas?', a: '1 h y 30 min', opts: ['1 h y 50 min', '1 h y 30 min', '1 h y 15 min', '1 h y 45 min'], tip: '0,5 horas son 30 minutos, nunca 50.' },
        { q: '¿Cuántos gramos son 0,25 kg?', a: '250 g', opts: ['25 g', '250 g', '500 g', '750 g'], tip: '1 kg = 1.000 g → un cuarto son 250 g.' },
        { q: '¿Cuántos mililitros tiene medio litro (0,5 l)?', a: '500 ml', opts: ['50 ml', '250 ml', '500 ml', '1.000 ml'], tip: '1 litro = 1.000 ml → la mitad son 500 ml.' },
        { q: '¿Cuántos centímetros son 2,5 metros?', a: '250 cm', opts: ['25 cm', '205 cm', '250 cm', '2.500 cm'], tip: '1 m = 100 cm → 2,5 × 100 = 250 cm.' },
    ];

    const SQUARES_QUIZ = [
        { q: '¿Cuánto es 12² (12 × 12)?', a: '144', opts: ['124', '144', '164', '132'], tip: '12 × 12 = 144 (una docena de docenas).' },
        { q: '¿Cuánto es 15² (15 × 15)?', a: '225', opts: ['175', '215', '225', '250'], tip: '15 × 10 + 15 × 5 = 150 + 75 = 225.' },
        { q: '¿Cuánto es 11² (11 × 11)?', a: '121', opts: ['111', '121', '131', '141'], tip: '11 × 10 + 11 = 121.' },
        { q: '¿Cuánto es 20² (20 × 20)?', a: '400', opts: ['200', '400', '440', '800'], tip: '2 × 2 = 4 y añades los dos ceros → 400.' },
        { q: '¿Cuánto es 13² (13 × 13)?', a: '169', opts: ['139', '159', '169', '196'], tip: '13 × 13 = 169 (14² es 196, invirtiendo cifras).' },
    ];

    function getTableTip(n) {
        return TABLE_TIPS[n] || TABLE_TIPS[1];
    }

    function generateTableQuizWrongOptions(correctAnswer, baseTable) {
        const wrongSet = new Set();
        const candidates = [
            correctAnswer + baseTable,
            correctAnswer - baseTable,
            correctAnswer + 1,
            correctAnswer - 1,
            correctAnswer + 2,
            correctAnswer - 2,
            correctAnswer + 10,
            correctAnswer - 10,
            correctAnswer + 20,
            correctAnswer - 20,
        ];
        for (const c of candidates) {
            if (wrongSet.size >= 3) break;
            if (c > 0 && c !== correctAnswer) wrongSet.add(c);
        }
        let offset = 3;
        while (wrongSet.size < 3) {
            if (correctAnswer + offset !== correctAnswer) wrongSet.add(correctAnswer + offset);
            offset++;
        }
        const arr = Array.from(wrongSet).slice(0, 3);
        for (let j = arr.length - 1; j > 0; j--) {
            const k = Math.floor(Math.random() * (j + 1));
            [arr[j], arr[k]] = [arr[k], arr[j]];
        }
        return arr;
    }

    function initTablasUI(isViewActiveFn) {
        const selectorGrid = document.getElementById('tables-selector-grid');
        const tipEl = document.getElementById('table-tharek-tip');
        const btnStudyMode = document.getElementById('btn-table-study');
        const btnPracticeMode = document.getElementById('btn-table-practice');
        const studyPanel = document.getElementById('table-study-panel');
        const practicePanel = document.getElementById('table-practice-panel');
        const studyList = document.getElementById('table-study-list');

        const modeWriteBtn = document.getElementById('btn-tquiz-write');
        const modeMultiBtn = document.getElementById('btn-tquiz-multiple');
        const quizProgressEl = document.getElementById('tquiz-progress');
        const quizScoreEl = document.getElementById('tquiz-score');
        const quizExprEl = document.getElementById('tquiz-expr');
        const quizWriteBox = document.getElementById('tquiz-write-box');
        const quizInput = document.getElementById('tquiz-input');
        const quizCheckBtn = document.getElementById('tquiz-check');
        const quizMultiBox = document.getElementById('tquiz-multi-box');
        const quizOptionBtns = document.querySelectorAll('.btn-tquiz-option');
        const quizFeedbackEl = document.getElementById('tquiz-feedback');
        const btnQuizRestart = document.getElementById('btn-tquiz-restart');

        const percentBody = document.getElementById('percent-table-body');
        const convList = document.getElementById('conversion-table-list');
        const squaresGrid = document.getElementById('squares-table-grid');

        const pctQEl = document.getElementById('pct-quiz-q');
        const pctOptsEl = document.getElementById('pct-quiz-opts');
        const pctFeedbackEl = document.getElementById('pct-quiz-feedback');
        const btnPctNext = document.getElementById('btn-pct-next');

        const convQEl = document.getElementById('conv-quiz-q');
        const convOptsEl = document.getElementById('conv-quiz-opts');
        const convFeedbackEl = document.getElementById('conv-quiz-feedback');
        const btnConvNext = document.getElementById('btn-conv-next');

        const sqQEl = document.getElementById('sq-quiz-q');
        const sqOptsEl = document.getElementById('sq-quiz-opts');
        const sqFeedbackEl = document.getElementById('sq-quiz-feedback');
        const btnSqNext = document.getElementById('btn-sq-next');

        if (!selectorGrid || !studyList) return;

        let selectedTable = 12; // 1..20 o 'mix'
        let activeTabMode = 'study'; // 'study' | 'practice'
        let quizAnswerMode = 'multiple'; // 'write' | 'multiple'
        const QUIZ_TOTAL = 10;
        let quizState = {
            index: 0,
            correct: 0,
            incorrect: 0,
            lastKey: null,
            currentBase: 12,
            currentMult: 1,
            currentAnswer: 12,
            locked: false,
            timer: null,
        };

        function clearQuizTimer() {
            if (quizState.timer !== null) {
                clearTimeout(quizState.timer);
                quizState.timer = null;
            }
        }

        const selectorBtns = [];

        function updateSelectorState() {
            selectorBtns.forEach(entry => {
                const isSel = entry.value === selectedTable;
                entry.btn.classList.toggle('selected', isSel);
                entry.btn.setAttribute('aria-pressed', String(isSel));
            });
        }

        function initSelector() {
            while (selectorGrid.firstChild) selectorGrid.removeChild(selectorGrid.firstChild);
            selectorBtns.length = 0;
            for (let n = 1; n <= 20; n++) {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'btn-table-num';
                btn.textContent = String(n);
                btn.setAttribute('aria-label', `Tabla del ${n}`);
                btn.addEventListener('click', function() {
                    selectedTable = n;
                    updateSelectorState();
                    renderStudyTable();
                    if (activeTabMode === 'practice') startPracticeQuiz();
                });
                selectorGrid.appendChild(btn);
                selectorBtns.push({ value: n, btn });
            }
            const mixBtn = document.createElement('button');
            mixBtn.type = 'button';
            mixBtn.className = 'btn-table-num btn-table-mix';
            mixBtn.textContent = '🔀 Mezclar todas las tablas (1–20)';
            mixBtn.addEventListener('click', function() {
                selectedTable = 'mix';
                updateSelectorState();
                renderStudyTable();
                if (activeTabMode === 'practice') startPracticeQuiz();
            });
            selectorGrid.appendChild(mixBtn);
            selectorBtns.push({ value: 'mix', btn: mixBtn });
            updateSelectorState();
        }

        function renderStudyTable() {
            while (studyList.firstChild) studyList.removeChild(studyList.firstChild);
            if (selectedTable === 'mix') {
                if (tipEl) tipEl.textContent = 'Modo Mezcla (1–20): descompón en × 10 + resto, o para 18 y 19 usa × 20 − resto.';
                for (let i = 0; i < 12; i++) {
                    const base = Math.floor(Math.random() * 20) + 1;
                    const m = Math.floor(Math.random() * 12) + 1;
                    const row = document.createElement('div');
                    row.className = 'table-fact-card';
                    const left = document.createElement('span');
                    left.className = 'table-fact-expr';
                    left.textContent = `${base} × ${m}`;
                    const right = document.createElement('strong');
                    right.className = 'table-fact-res';
                    right.textContent = String(base * m);
                    row.appendChild(left);
                    row.appendChild(right);
                    studyList.appendChild(row);
                }
                return;
            }
            if (tipEl) tipEl.textContent = `Atajo del ${selectedTable}: ${getTableTip(selectedTable)}`;
            for (let m = 1; m <= 12; m++) {
                const row = document.createElement('div');
                row.className = 'table-fact-card';
                const left = document.createElement('span');
                left.className = 'table-fact-expr';
                left.textContent = `${selectedTable} × ${m}`;
                const right = document.createElement('strong');
                right.className = 'table-fact-res';
                right.textContent = String(selectedTable * m);
                row.appendChild(left);
                row.appendChild(right);
                studyList.appendChild(row);
            }
        }

        function setTabMode(mode) {
            activeTabMode = mode === 'practice' ? 'practice' : 'study';
            const isStudy = activeTabMode === 'study';
            btnStudyMode.classList.toggle('selected', isStudy);
            btnStudyMode.setAttribute('aria-pressed', String(isStudy));
            btnPracticeMode.classList.toggle('selected', !isStudy);
            btnPracticeMode.setAttribute('aria-pressed', String(!isStudy));
            studyPanel.style.display = isStudy ? 'block' : 'none';
            practicePanel.style.display = isStudy ? 'none' : 'block';
            if (isStudy) {
                clearQuizTimer();
            } else {
                startPracticeQuiz();
            }
        }

        function setQuizAnswerMode(mode) {
            quizAnswerMode = mode === 'write' ? 'write' : 'multiple';
            const isWrite = quizAnswerMode === 'write';
            modeWriteBtn.classList.toggle('selected', isWrite);
            modeWriteBtn.setAttribute('aria-pressed', String(isWrite));
            modeMultiBtn.classList.toggle('selected', !isWrite);
            modeMultiBtn.setAttribute('aria-pressed', String(!isWrite));
            startPracticeQuiz();
        }

        function nextQuizQuestion() {
            clearQuizTimer();
            const label = selectedTable === 'mix' ? 'las tablas mezcladas (1–20)' : `la tabla del ${selectedTable}`;
            if (quizState.index >= QUIZ_TOTAL) {
                quizExprEl.textContent = `🏁 ${quizState.correct} / ${QUIZ_TOTAL}`;
                quizFeedbackEl.textContent = quizState.correct >= 8
                    ? `¡Dominas ${label}!`
                    : `Repasa los fallos de ${label} e inténtalo otra vez.`;
                quizFeedbackEl.className = 'feedback-msg ' + (quizState.correct >= 8 ? 'correct' : 'incorrect');
                quizWriteBox.style.display = 'none';
                quizMultiBox.style.display = 'none';
                quizState.locked = true;
                return;
            }

            let base, m, key;
            let tries = 0;
            do {
                base = selectedTable === 'mix' ? Math.floor(Math.random() * 20) + 1 : selectedTable;
                m = Math.floor(Math.random() * 12) + 1;
                key = `${base}x${m}`;
                tries++;
            } while (key === quizState.lastKey && tries < 20);

            quizState.lastKey = key;
            quizState.currentBase = base;
            quizState.currentMult = m;
            quizState.currentAnswer = base * m;
            quizState.locked = false;

            quizProgressEl.textContent = `Pregunta ${quizState.index + 1} / ${QUIZ_TOTAL}`;
            quizScoreEl.textContent = `✅ ${quizState.correct} · ❌ ${quizState.incorrect}`;
            quizExprEl.textContent = `${base} × ${m} = ?`;
            quizFeedbackEl.textContent = '';
            quizFeedbackEl.className = 'feedback-msg';

            if (quizAnswerMode === 'write') {
                quizWriteBox.style.display = 'flex';
                quizMultiBox.style.display = 'none';
                quizInput.value = '';
                quizCheckBtn.disabled = false;
                if (!isViewActiveFn || isViewActiveFn()) quizInput.focus();
            } else {
                quizWriteBox.style.display = 'none';
                quizMultiBox.style.display = 'grid';
                const wrong = generateTableQuizWrongOptions(quizState.currentAnswer, base);
                const pos = Math.floor(Math.random() * 4);
                const all = wrong.slice();
                all.splice(pos, 0, quizState.currentAnswer);
                quizOptionBtns.forEach((btn, i) => {
                    const valEl = btn.querySelector('.option-value');
                    if (valEl) valEl.textContent = all[i];
                    else btn.textContent = all[i];
                    btn.setAttribute('aria-label', `Opción ${i + 1}: ${all[i]}`);
                    btn.dataset.correct = String(all[i] === quizState.currentAnswer);
                    btn.classList.remove('correct-highlight', 'incorrect-highlight');
                    btn.disabled = false;
                });
            }
        }

        function startPracticeQuiz() {
            clearQuizTimer();
            quizState.index = 0;
            quizState.correct = 0;
            quizState.incorrect = 0;
            quizState.lastKey = null;
            quizState.locked = false;
            nextQuizQuestion();
        }

        function finishQuizStep(isOk, msg, delayMs) {
            quizState.locked = true;
            quizState.index++;
            if (isOk) quizState.correct++;
            else quizState.incorrect++;
            quizScoreEl.textContent = `✅ ${quizState.correct} · ❌ ${quizState.incorrect}`;
            quizFeedbackEl.textContent = msg;
            quizFeedbackEl.className = 'feedback-msg ' + (isOk ? 'correct' : 'incorrect');
            clearQuizTimer();
            quizState.timer = setTimeout(() => {
                quizState.timer = null;
                nextQuizQuestion();
            }, delayMs);
        }

        function checkQuizWritten() {
            if (quizState.locked || activeTabMode !== 'practice') return;
            const hasBadInput = Boolean(quizInput.validity && quizInput.validity.badInput);
            const raw = quizInput.value.trim();
            if (!hasBadInput && raw === '') {
                quizInput.focus();
                return;
            }
            if (hasBadInput || !/^\d+$/.test(raw)) {
                quizFeedbackEl.textContent = '⚠️ Ingresa un número entero positivo.';
                quizFeedbackEl.className = 'feedback-msg incorrect';
                quizInput.value = '';
                quizInput.focus();
                return;
            }
            quizCheckBtn.disabled = true;
            const val = Number(raw);
            if (val === quizState.currentAnswer) {
                finishQuizStep(true, '✅ ¡Correcto!', 600);
            } else {
                finishQuizStep(false, `❌ Era ${quizState.currentAnswer} (${getTableTip(quizState.currentBase)})`, 2200);
            }
        }

        function checkQuizOption(btn) {
            if (quizState.locked || activeTabMode !== 'practice') return;
            const isOk = btn.dataset.correct === 'true';
            quizOptionBtns.forEach(b => { b.disabled = true; });
            if (isOk) {
                btn.classList.add('correct-highlight');
                finishQuizStep(true, '✅ ¡Correcto!', 600);
            } else {
                btn.classList.add('incorrect-highlight');
                quizOptionBtns.forEach(b => {
                    if (b.dataset.correct === 'true') b.classList.add('correct-highlight');
                });
                finishQuizStep(false, `❌ Era ${quizState.currentAnswer} (${getTableTip(quizState.currentBase)})`, 2200);
            }
        }

        function renderReferenceTables() {
            if (percentBody) {
                while (percentBody.firstChild) percentBody.removeChild(percentBody.firstChild);
                for (const row of PERCENT_ROWS) {
                    const tr = document.createElement('tr');
                    row.forEach(cell => {
                        const td = document.createElement('td');
                        td.textContent = cell;
                        tr.appendChild(td);
                    });
                    percentBody.appendChild(tr);
                }
            }
            if (convList) {
                while (convList.firstChild) convList.removeChild(convList.firstChild);
                for (const [cat, desc] of CONVERSION_ROWS) {
                    const item = document.createElement('div');
                    item.className = 'conv-item';
                    const title = document.createElement('strong');
                    title.textContent = cat;
                    const text = document.createElement('span');
                    text.textContent = desc;
                    item.appendChild(title);
                    item.appendChild(text);
                    convList.appendChild(item);
                }
            }
            if (squaresGrid) {
                while (squaresGrid.firstChild) squaresGrid.removeChild(squaresGrid.firstChild);
                for (let n = 1; n <= 20; n++) {
                    const card = document.createElement('div');
                    card.className = 'table-fact-card';
                    const left = document.createElement('span');
                    left.className = 'table-fact-expr';
                    left.textContent = `${n}²`;
                    const right = document.createElement('strong');
                    right.className = 'table-fact-res';
                    right.textContent = String(n * n);
                    card.appendChild(left);
                    card.appendChild(right);
                    squaresGrid.appendChild(card);
                }
            }
        }

        // Event bindings
        btnStudyMode.addEventListener('click', () => setTabMode('study'));
        btnPracticeMode.addEventListener('click', () => setTabMode('practice'));
        modeWriteBtn.addEventListener('click', () => setQuizAnswerMode('write'));
        modeMultiBtn.addEventListener('click', () => setQuizAnswerMode('multiple'));
        quizCheckBtn.addEventListener('click', checkQuizWritten);
        quizInput.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.code === 'NumpadEnter') {
                e.preventDefault();
                if (!quizState.locked) {
                    e.stopPropagation();
                    checkQuizWritten();
                } else if (quizState.timer !== null) {
                    clearQuizTimer();
                    nextQuizQuestion();
                }
            }
        });
        quizOptionBtns.forEach(btn => {
            btn.addEventListener('click', function() { checkQuizOption(this); });
        });
        btnQuizRestart.addEventListener('click', startPracticeQuiz);

        document.addEventListener('keydown', function(e) {
            if (isViewActiveFn && !isViewActiveFn()) return;
            if (activeTabMode !== 'practice') return;
            if (e.ctrlKey || e.metaKey || e.altKey) return;
            if ((e.key === 'Enter' || e.code === 'NumpadEnter') && quizState.locked) {
                const active = document.activeElement;
                if (active && active.tagName === 'INPUT') return;
                if (quizState.index >= QUIZ_TOTAL) {
                    if (!active || active.tagName !== 'BUTTON' || active === btnQuizRestart) {
                        e.preventDefault();
                        startPracticeQuiz();
                    }
                } else if (quizState.timer !== null) {
                    e.preventDefault();
                    clearQuizTimer();
                    nextQuizQuestion();
                }
                return;
            }
            if (quizAnswerMode !== 'multiple' || quizState.locked) return;
            const numMap = { '1': 0, '2': 1, '3': 2, '4': 3, Numpad1: 0, Numpad2: 1, Numpad3: 2, Numpad4: 3 };
            const idx = Object.prototype.hasOwnProperty.call(numMap, e.key)
                ? numMap[e.key]
                : (Object.prototype.hasOwnProperty.call(numMap, e.code) ? numMap[e.code] : -1);
            if (idx >= 0 && quizOptionBtns[idx] && !quizOptionBtns[idx].disabled) {
                e.preventDefault();
                checkQuizOption(quizOptionBtns[idx]);
            }
        });

        function setupExtraQuiz(items, qEl, optsEl, feedbackEl, nextBtn) {
            if (!qEl || !optsEl || !feedbackEl) return;
            let idx = 0;
            function render() {
                const item = items[idx % items.length];
                qEl.textContent = item.q;
                feedbackEl.textContent = '';
                feedbackEl.className = 'mini-quiz-feedback';
                while (optsEl.firstChild) optsEl.removeChild(optsEl.firstChild);
                item.opts.forEach(opt => {
                    const btn = document.createElement('button');
                    btn.type = 'button';
                    btn.className = 'btn-mini-opt';
                    btn.textContent = opt;
                    btn.addEventListener('click', function() {
                        const all = optsEl.querySelectorAll('.btn-mini-opt');
                        all.forEach(b => { b.disabled = true; });
                        if (opt === item.a) {
                            btn.classList.add('is-correct');
                            feedbackEl.textContent = `✅ ¡Bien! ${item.tip}`;
                            feedbackEl.className = 'mini-quiz-feedback is-correct';
                        } else {
                            btn.classList.add('is-incorrect');
                            all.forEach(b => { if (b.textContent === item.a) b.classList.add('is-correct'); });
                            feedbackEl.textContent = `❌ Era «${item.a}». ${item.tip}`;
                            feedbackEl.className = 'mini-quiz-feedback is-incorrect';
                        }
                    });
                    optsEl.appendChild(btn);
                });
            }
            if (nextBtn) {
                nextBtn.addEventListener('click', function() {
                    idx = (idx + 1) % items.length;
                    render();
                });
            }
            render();
        }

        initSelector();
        renderStudyTable();
        renderReferenceTables();
        setupExtraQuiz(PERCENT_QUIZ, pctQEl, pctOptsEl, pctFeedbackEl, btnPctNext);
        setupExtraQuiz(CONVERSION_QUIZ, convQEl, convOptsEl, convFeedbackEl, btnConvNext);
        setupExtraQuiz(SQUARES_QUIZ, sqQEl, sqOptsEl, sqFeedbackEl, btnSqNext);
        setTabMode('study');
    }

    const api = Object.freeze({
        TABLE_TIPS,
        getTableTip,
        generateTableQuizWrongOptions,
        initTablasUI,
    });

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = api;
    } else {
        globalScope.MenteAgilTablas = api;
    }
})(typeof window !== 'undefined' ? window : globalThis);
