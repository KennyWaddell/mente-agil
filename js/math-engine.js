(function(globalScope) {
    'use strict';

    const LEVELS = {
        easy:      { min: 1,    max: 20,    label: '🌱 Fácil (1–20)' },
        normal:    { min: 20,   max: 100,   label: '📘 Normal (20–100)' },
        hard:      { min: 100,  max: 1000,  label: '🔥 Difícil (100–1000)' },
        legendary: { min: 1000, max: 10000, label: '👑 Legendario (1000–10000)' },
    };

    const OP_SYMBOLS = {
        addition: '+',
        subtraction: '−',
        multiplication: '×',
        division: '÷',
    };

    function randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    function shuffleArray(arr) {
        const copy = arr.slice();
        for (let j = copy.length - 1; j > 0; j--) {
            const k = Math.floor(Math.random() * (j + 1));
            [copy[j], copy[k]] = [copy[k], copy[j]];
        }
        return copy;
    }

    function getRange(level) {
        return LEVELS[level] || LEVELS.easy;
    }

    function formatOperand(n, isSecond) {
        return isSecond && n < 0 ? `(${n})` : String(n);
    }

    function formatQuestionText(question) {
        return `${formatOperand(question.a, false)} ${question.op} ${formatOperand(question.b, true)}`;
    }

    function getMulDivBounds(level) {
        switch (level) {
            case 'legendary': return { aMin: 15, aMax: 95, bMin: 12, bMax: 49, divMin: 8, divMax: 35, qMin: 15, qMax: 85 };
            case 'hard':      return { aMin: 11, aMax: 35, bMin: 6,  bMax: 29, divMin: 6, divMax: 25, qMin: 11, qMax: 45 };
            case 'normal':    return { aMin: 3,  aMax: 12, bMin: 4,  bMax: 15, divMin: 3, divMax: 12, qMin: 4,  qMax: 15 };
            case 'easy':
            default:          return { aMin: 2,  aMax: 10, bMin: 2,  bMax: 10, divMin: 2, divMax: 10, qMin: 1,  qMax: 10 };
        }
    }

    function maybeNegate(value, probability) {
        return Math.random() < probability ? -value : value;
    }

    function generateQuestion(level, operationType, allowNegatives) {
        const { min, max } = getRange(level);
        const allOps = ['+', '−', '×', '÷'];
        const op = OP_SYMBOLS[operationType] || allOps[randomInt(0, allOps.length - 1)];
        const neg = Boolean(allowNegatives);
        let a, b, answer;

        if (op === '+') {
            if (neg) {
                a = maybeNegate(randomInt(min, max), 0.45);
                b = maybeNegate(randomInt(min, max), 0.55);
            } else {
                const maxA = max - min;
                if (maxA < min) {
                    a = min;
                    b = min;
                } else {
                    a = randomInt(min, maxA);
                    b = randomInt(min, Math.min(max, max - a));
                }
            }
            answer = a + b;
        } else if (op === '−') {
            if (neg) {
                a = maybeNegate(randomInt(min, max), 0.35);
                b = maybeNegate(randomInt(min, max), 0.35);
                // Asegurar variedad de resultados negativos frecuentes
                if (a >= 0 && b >= 0 && a >= b && Math.random() < 0.5) {
                    [a, b] = [b, a];
                }
            } else {
                const minA = Math.min(max, min * 2);
                a = randomInt(minA, max);
                const upperB = Math.max(min, Math.min(max, a - min));
                b = randomInt(min, upperB);
            }
            answer = a - b;
        } else if (op === '×') {
            const bounds = getMulDivBounds(level);
            a = randomInt(bounds.aMin, bounds.aMax);
            b = randomInt(bounds.bMin, bounds.bMax);
            if (neg) {
                a = maybeNegate(a, 0.4);
                b = maybeNegate(b, 0.35);
            }
            answer = a * b;
        } else {
            const bounds = getMulDivBounds(level);
            let divisor = randomInt(bounds.divMin, bounds.divMax);
            let quotient = randomInt(bounds.qMin, bounds.qMax);
            if (neg) {
                divisor = maybeNegate(divisor, 0.3);
                quotient = maybeNegate(quotient, 0.4);
            }
            a = divisor * quotient;
            b = divisor;
            answer = quotient;
        }

        // Normalizar -0 a 0
        if (Object.is(answer, -0)) answer = 0;
        return { a, b, op, answer };
    }

    function getOptionBounds(correctAnswer, level, op, allowNegatives) {
        if (!allowNegatives && (op === '+' || op === '−')) {
            return getRange(level);
        }
        const spread = Math.max(40, Math.floor(Math.abs(correctAnswer) * 0.5) + 15);
        const min = allowNegatives ? correctAnswer - spread : Math.max(1, correctAnswer - spread);
        const max = correctAnswer + spread;
        return { min, max };
    }

    function generateWrongOptions(correctAnswer, level, op, allowNegatives) {
        const { min, max } = getOptionBounds(correctAnswer, level, op, allowNegatives);
        const wrongSet = new Set();
        const span = max - min;

        // Trampa de signo cuando hay negativos activos
        if (allowNegatives && correctAnswer !== 0 && Math.random() < 0.65) {
            const flipped = -correctAnswer;
            if (flipped >= min && flipped <= max) {
                wrongSet.add(flipped);
            }
        }

        // Distractores con la misma última cifra para evitar atajos por unidades
        const sameUnitOffsets = shuffleArray([
            10, -10, 20, -20, 30, -30, 40, -40, 50, -50,
            90, -90, 100, -100, 110, -110, 200, -200
        ]);
        const sameUnitTarget = span >= 50 ? randomInt(2, 3) : 1;
        for (let i = 0; wrongSet.size < sameUnitTarget && i < sameUnitOffsets.length; i++) {
            const candidate = correctAnswer + sameUnitOffsets[i];
            if (candidate >= min && candidate <= max && candidate !== correctAnswer) {
                wrongSet.add(candidate);
            }
        }

        // Trampas cercanas (±1..±5)
        const closeOffsets = shuffleArray([1, -1, 2, -2, 3, -3, 4, -4, 5, -5]);
        for (let i = 0; wrongSet.size < 3 && i < closeOffsets.length; i++) {
            const candidate = correctAnswer + closeOffsets[i];
            if (candidate >= min && candidate <= max && candidate !== correctAnswer) {
                wrongSet.add(candidate);
            }
        }

        // Aleatorios en rango cercano y respaldo determinista
        const halfRange = Math.max(Math.floor(Math.abs(correctAnswer) * 0.4), 6);
        const low = Math.max(min, correctAnswer - halfRange);
        const high = Math.min(max, Math.max(low, correctAnswer + halfRange));
        let attempts = 0;
        while (wrongSet.size < 3 && attempts < 100) {
            const candidate = randomInt(low, high);
            if (candidate !== correctAnswer) wrongSet.add(candidate);
            attempts++;
        }

        for (let candidate = min; wrongSet.size < 3 && candidate <= max; candidate++) {
            if (candidate !== correctAnswer) wrongSet.add(candidate);
        }

        return shuffleArray(Array.from(wrongSet).slice(0, 3));
    }

    function decomposePlaceValues(n) {
        const abs = Math.abs(n);
        const parts = [];
        for (const unit of [1000, 100, 10]) {
            const val = Math.floor((abs % (unit * 10)) / unit) * unit;
            if (val > 0) parts.push(val);
        }
        const ones = abs % 10;
        if (ones > 0 || parts.length === 0) parts.push(ones);
        return parts;
    }

    function explainQuestion(question) {
        const { a, b, op, answer } = question;

        if (op === '+') {
            if (a < 0 || b < 0) {
                if (a < 0 && b < 0) {
                    return `Dos números negativos se suman en valor absoluto (${Math.abs(a)} + ${Math.abs(b)} = ${Math.abs(answer)}) y mantienen el signo menos → ${answer}.`;
                }
                const pos = a >= 0 ? a : b;
                const negAbs = Math.abs(a < 0 ? a : b);
                return `Sumar un negativo equivale a restar: calcula ${pos} − ${negAbs}. Como manda el de mayor valor, el resultado es ${answer}.`;
            }
            if (a >= 100 || b >= 100) {
                const partsA = decomposePlaceValues(a);
                const partsB = decomposePlaceValues(b);
                return `Suma por valor posicional: (${partsA.join(' + ')}) + (${partsB.join(' + ')}). Junta primero los bloques grandes y al final las unidades → ${answer}.`;
            }
            if (a >= 10 && b >= 10) {
                const tensA = Math.floor(a / 10) * 10;
                const unitsA = a % 10;
                const tensB = Math.floor(b / 10) * 10;
                const unitsB = b % 10;
                return `Separa decenas y unidades: (${tensA} + ${tensB}) = ${tensA + tensB} y (${unitsA} + ${unitsB}) = ${unitsA + unitsB}. Luego suma ambos → ${answer}.`;
            }
            return `Suma por partes: parte desde ${Math.max(a, b)} y añade ${Math.min(a, b)} → ${answer}.`;
        }

        if (op === '−') {
            if (b < 0) {
                return `Restar un negativo es como sumar: ${a} − (${b}) = ${a} + ${Math.abs(b)} = ${answer}.`;
            }
            if (a < 0) {
                return `Partes en negativo (${a}) y restas ${b} más: suma ${Math.abs(a)} + ${b} = ${Math.abs(answer)} manteniendo el menos → ${answer}.`;
            }
            if (b > a) {
                return `Como restas un número mayor (${b} > ${a}), el resultado queda negativo: calcula ${b} − ${a} = ${Math.abs(answer)} y añade el signo menos → ${answer}.`;
            }
            if (b >= 100) {
                const partsB = decomposePlaceValues(b);
                return `Resta por partes de izquierda a derecha: a ${a} réstale sucesivamente ${partsB.join(', luego ')} → ${answer}.`;
            }
            if (b >= 10) {
                const tensB = Math.floor(b / 10) * 10;
                const unitsB = b % 10;
                const step1 = a - tensB;
                return `Resta por pasos: primero quita ${tensB} (${a} − ${tensB} = ${step1}) y después quita ${unitsB} → ${answer}.`;
            }
            return `Cuenta cuánto le falta a ${b} para llegar a ${a}: ${b} + ${answer} = ${a}.`;
        }

        if (op === '×') {
            const absA = Math.abs(a);
            const absB = Math.abs(b);
            const signNote = (a < 0 || b < 0)
                ? ` Regla de signos: ${(a < 0) === (b < 0) ? 'signos iguales dan +' : 'signos distintos dan −'} → ${answer}.`
                : '';
            if (absB >= 10) {
                const tens = Math.floor(absB / 10) * 10;
                const units = absB % 10;
                return `Descompón ${absB} en ${tens} + ${units}: (${absA} × ${tens} = ${absA * tens}) + (${absA} × ${units} = ${absA * units}) = ${absA * absB}.${signNote}`;
            }
            return `Multiplica ${absA} × ${absB} = ${absA * absB}.${signNote || ` Piensa en ${absB} veces ${absA}.`}`;
        }

        // División
        const absA = Math.abs(a);
        const absB = Math.abs(b);
        const absAns = Math.abs(answer);
        const signNote = (a < 0 || b < 0)
            ? ` Regla de signos: ${(a < 0) === (b < 0) ? 'signos iguales dan +' : 'signos distintos dan −'} → ${answer}.`
            : '';
        return `Usa la multiplicación inversa: pregúntate qué número por ${absB} da ${absA}. Como ${absB} × ${absAns} = ${absA}, es ${absAns}.${signNote}`;
    }

    const api = Object.freeze({
        LEVELS,
        OP_SYMBOLS,
        randomInt,
        getRange,
        formatQuestionText,
        generateQuestion,
        generateWrongOptions,
        explainQuestion,
    });

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = api;
    } else {
        globalScope.MenteAgilEngine = api;
    }
})(typeof window !== 'undefined' ? window : globalThis);
