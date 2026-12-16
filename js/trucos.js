(function(globalScope) {
    'use strict';

    const UNITS = ['', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve'];
    const TEENS = [
        'diez', 'once', 'doce', 'trece', 'catorce', 'quince',
        'dieciséis', 'diecinueve'.replace('diecinueve', 'diecisiete'), 'dieciocho', 'diecinueve'
    ];
    const TWENTIES = [
        'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro',
        'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'
    ];
    const TENS = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
    const HUNDREDS = [
        '', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos',
        'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'
    ];

    function convertHundreds(num, apocope) {
        if (num === 0) return '';
        if (num === 100) return 'cien';
        const c = Math.floor(num / 100);
        const rem = num % 100;
        const parts = [];
        if (c > 0) parts.push(HUNDREDS[c]);

        if (rem > 0) {
            if (rem < 10) {
                parts.push(apocope && rem === 1 ? 'un' : UNITS[rem]);
            } else if (rem < 20) {
                parts.push(TEENS[rem - 10]);
            } else if (rem < 30) {
                parts.push(apocope && rem === 21 ? 'veintiún' : TWENTIES[rem - 20]);
            } else {
                const d = Math.floor(rem / 10);
                const u = rem % 10;
                if (u === 0) {
                    parts.push(TENS[d]);
                } else {
                    const unitWord = apocope && u === 1 ? 'un' : UNITS[u];
                    parts.push(`${TENS[d]} y ${unitWord}`);
                }
            }
        }
        return parts.join(' ');
    }

    function sanitizeDigits(raw) {
        return String(raw || '').replace(/\D/g, '').replace(/^0+(?=\d)/, '');
    }

    function parseNumberInput(raw) {
        const str = String(raw || '').trim().replace(/\s+/g, '');
        if (!str) return null;

        let intRaw = str;
        let decRaw = '';

        if (str.includes(',')) {
            const idx = str.indexOf(',');
            intRaw = str.slice(0, idx).replace(/\./g, '');
            decRaw = str.slice(idx + 1).replace(/\D/g, '').slice(0, 3);
        } else {
            const dotMatches = str.match(/\./g) || [];
            if (dotMatches.length === 1) {
                const idx = str.indexOf('.');
                const after = str.slice(idx + 1).replace(/\D/g, '');
                const before = str.slice(0, idx).replace(/\D/g, '');
                if (after.length > 0 && (after.length <= 2 || before === '0')) {
                    intRaw = before;
                    decRaw = after.slice(0, 3);
                } else {
                    intRaw = str.replace(/\./g, '');
                }
            } else {
                intRaw = str.replace(/\./g, '');
            }
        }

        const intDigits = sanitizeDigits(intRaw);
        if (!intDigits && !decRaw) return null;
        return {
            intDigits: intDigits || '0',
            decDigits: decRaw,
        };
    }

    function formatGroupedNumber(intDigits, decDigits) {
        const grouped = String(intDigits).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
        return decDigits ? `${grouped},${decDigits}` : grouped;
    }

    function splitPeriods(digitsStr) {
        const clean = sanitizeDigits(digitsStr);
        if (!clean) return [];
        const padded = clean.padStart(Math.ceil(clean.length / 3) * 3, '0');
        const labels = ['Unidades', 'Miles', 'Millones', 'Miles de millones'];
        const periods = [];
        const totalGroups = padded.length / 3;
        for (let i = 0; i < totalGroups; i++) {
            const start = i * 3;
            const groupIdxFromRight = totalGroups - 1 - i;
            const rawChunk = padded.slice(start, start + 3);
            const displayChunk = i === 0 ? String(Number(rawChunk)) : rawChunk;
            periods.push({
                label: labels[groupIdxFromRight] || '',
                digits: displayChunk,
                value: Number(rawChunk),
                powerIndex: groupIdxFromRight,
            });
        }
        return periods;
    }

    function integerToSpanishWords(digitsStr) {
        const clean = sanitizeDigits(digitsStr);
        if (!clean || clean.length > 12) return '';
        const n = Number(clean);
        if (n === 0) return 'cero';

        const billions = Math.floor(n / 1e9);
        const millions = Math.floor((n % 1e9) / 1e6);
        const thousands = Math.floor((n % 1e6) / 1000);
        const ones = n % 1000;
        const segments = [];

        if (billions > 0) {
            segments.push(billions === 1 ? 'mil' : `${convertHundreds(billions, true)} mil`);
            if (millions === 0) segments.push('millones');
        }
        if (millions > 0) {
            if (billions === 0 && millions === 1) segments.push('un millón');
            else segments.push(`${convertHundreds(millions, true)} millones`);
        }
        if (thousands > 0) {
            segments.push(thousands === 1 ? 'mil' : `${convertHundreds(thousands, true)} mil`);
        }
        if (ones > 0) {
            segments.push(convertHundreds(ones, false));
        }
        return segments.join(' ').replace(/\s+/g, ' ').trim();
    }

    function numberToSpanishWords(rawOrDigits) {
        const parsed = parseNumberInput(rawOrDigits);
        if (!parsed) return '';
        if (parsed.intDigits.length > 12) return '';
        const intWords = integerToSpanishWords(parsed.intDigits);
        if (!parsed.decDigits) return intWords;

        const decVal = Number(parsed.decDigits);
        if (decVal === 0) return intWords;
        const decLen = parsed.decDigits.length;
        const scaleSingular = ['décima', 'centésima', 'milésima'][decLen - 1];
        const scalePlural = ['décimas', 'centésimas', 'milésimas'][decLen - 1];
        const scaleWord = decVal === 1 ? scaleSingular : scalePlural;
        const decWords = decVal === 1 ? 'una' : integerToSpanishWords(String(decVal));
        const intPrefix = Number(parsed.intDigits) === 1 ? 'un entero' : `${intWords} enteros`;
        if (Number(parsed.intDigits) === 0) {
            return `${decWords} ${scaleWord}`;
        }
        return `${intPrefix} con ${decWords} ${scaleWord}`;
    }

    const DECIMAL_QUIZ = [
        { display: '0,5', answer: 'Cinco décimas', options: ['Cinco décimas', 'Cinco centésimas', 'Cincuenta centésimas', 'Cinco milésimas'], tip: '1 cifra tras la coma = décimas.' },
        { display: '0,25', answer: 'Veinticinco centésimas', options: ['Veinticinco décimas', 'Veinticinco centésimas', 'Veinticinco milésimas', 'Dos coma cinco'], tip: '2 cifras tras la coma = centésimas (como 25 centavos).' },
        { display: '0,04', answer: 'Cuatro centésimas', options: ['Cuatro décimas', 'Cuatro centésimas', 'Cuarenta centésimas', 'Cuatro milésimas'], tip: 'El 4 está en la segunda posición decimal: 4 de 100.' },
        { display: '0,008', answer: 'Ocho milésimas', options: ['Ocho décimas', 'Ocho centésimas', 'Ocho milésimas', 'Ochenta milésimas'], tip: '3 cifras tras la coma = milésimas (como 8 mm en 1 metro).' },
        { display: '1,75', answer: 'Un entero con setenta y cinco centésimas', options: ['Un entero con setenta y cinco décimas', 'Un entero con setenta y cinco centésimas', 'Ciento setenta y cinco décimas', 'Un entero con siete milésimas'], tip: 'Parte entera (1) + 2 decimales = centésimas.' },
        { display: '0,1', answer: 'Una décima', options: ['Una décima', 'Una centésima', 'Diez centésimas', 'Una milésima'], tip: '1 cifra decimal = décima (1/10).' },
        { display: '0,01', answer: 'Una centésima', options: ['Una décima', 'Una centésima', 'Una milésima', 'Diez milésimas'], tip: '2 cifras decimales = centésima (1/100).' },
        { display: '0,001', answer: 'Una milésima', options: ['Una décima', 'Una centésima', 'Una milésima', 'Cien milésimas'], tip: '3 cifras decimales = milésima (1/1000).' },
        { display: '2,3', answer: 'Dos enteros con tres décimas', options: ['Dos enteros con tres décimas', 'Dos enteros con tres centésimas', 'Veintitrés décimas', 'Dos enteros con treinta milésimas'], tip: 'Solo hay 1 cifra tras la coma: décimas.' },
        { display: '0,15', answer: 'Quince centésimas', options: ['Quince décimas', 'Quince centésimas', 'Quince milésimas', 'Ciento cincuenta milésimas'], tip: 'Dos cifras tras la coma → quince centésimas.' },
        { display: '3,05', answer: 'Tres enteros con cinco centésimas', options: ['Tres enteros con cinco décimas', 'Tres enteros con cinco centésimas', 'Tres enteros con cincuenta décimas', 'Tres enteros con cinco milésimas'], tip: 'El 0 ocupa las décimas y el 5 las centésimas.' },
        { display: '0,125', answer: 'Ciento veinticinco milésimas', options: ['Ciento veinticinco décimas', 'Ciento veinticinco centésimas', 'Ciento veinticinco milésimas', 'Doce coma cinco centésimas'], tip: '3 cifras decimales (125) = milésimas (1/8).' },
        { display: '4,8', answer: 'Cuatro enteros con ocho décimas', options: ['Cuatro enteros con ocho décimas', 'Cuatro enteros con ocho centésimas', 'Cuarenta y ocho centésimas', 'Cuatro enteros con ochenta milésimas'], tip: '1 cifra decimal = ocho décimas.' },
        { display: '0,99', answer: 'Noventa y nueve centésimas', options: ['Noventa y nueve décimas', 'Noventa y nueve centésimas', 'Noventa y nueve milésimas', 'Nueve coma nueve décimas'], tip: 'A 1 centésima de llegar a 1 entero.' },
        { display: '10,02', answer: 'Diez enteros con dos centésimas', options: ['Diez enteros con dos décimas', 'Diez enteros con dos centésimas', 'Diez enteros con veinte centésimas', 'Diez enteros con dos milésimas'], tip: '2 cifras tras la coma = dos centésimas.' },
    ];

    const ORDINAL_QUIZ = [
        { num: '11.º', answer: 'Undécimo', options: ['Onceavo', 'Undécimo', 'Decimotercero', 'Vigésimo'], tip: '«Onceavo» es una fracción (1/11); el orden es «undécimo».' },
        { num: '12.º', answer: 'Duodécimo', options: ['Doceavo', 'Duodécimo', 'Trigésimo', 'Vigesimosegundo'], tip: '«Doceavo» es 1/12; el puesto 12 es «duodécimo».' },
        { num: '13.º', answer: 'Decimotercero', options: ['Treceavo', 'Decimotercero', 'Trigésimo', 'Duodécimo'], tip: 'Del 13 al 19 se unen «decimo-» + el ordinal simple.' },
        { num: '15.º', answer: 'Decimoquinto', options: ['Quinceavo', 'Decimoquinto', 'Quincuagésimo', 'Vigésimo'], tip: '15.º es «decimoquinto»; «quincuagésimo» es el 50.º.' },
        { num: '20.º', answer: 'Vigésimo', options: ['Veinteavo', 'Vigésimo', 'Trigésimo', 'Cuadragésimo'], tip: '20.º es «vigésimo».' },
        { num: '24.º', answer: 'Vigesimocuarto', options: ['Veinticuatroavo', 'Vigesimocuarto', 'Cuadragésimo cuarto', 'Decimocuarto'], tip: '20 + 4 = «vigesimocuarto».' },
        { num: '30.º', answer: 'Trigésimo', options: ['Treintavo', 'Vigésimo', 'Trigésimo', 'Cuadragésimo'], tip: '30.º es «trigésimo».' },
        { num: '40.º', answer: 'Cuadragésimo', options: ['Cuarentavo', 'Trigésimo', 'Cuadragésimo', 'Quincuagésimo'], tip: '40.º es «cuadragésimo».' },
        { num: '50.º', answer: 'Quincuagésimo', options: ['Cincuentavo', 'Cuadragésimo', 'Quincuagésimo', 'Sexagésimo'], tip: 'El piso 50 de un edificio es el «quincuagésimo».' },
        { num: '60.º', answer: 'Sexagésimo', options: ['Quincuagésimo', 'Sexagésimo', 'Septuagésimo', 'Octogésimo'], tip: '60.º es «sexagésimo».' },
        { num: '70.º', answer: 'Septuagésimo', options: ['Setentavo', 'Sexagésimo', 'Septuagésimo', 'Octogésimo'], tip: '70.º es «septuagésimo».' },
        { num: '80.º', answer: 'Octogésimo', options: ['Ochentavo', 'Septuagésimo', 'Octogésimo', 'Nonagésimo'], tip: '80.º es «octogésimo».' },
        { num: '90.º', answer: 'Nonagésimo', options: ['Noventavo', 'Octogésimo', 'Nonagésimo', 'Centésimo'], tip: '90.º es «nonagésimo».' },
        { num: '100.º', answer: 'Centésimo', options: ['Cienavo', 'Nonagésimo', 'Centésimo', 'Milésimo'], tip: '100.º es «centésimo».' },
        { num: '1.º', answer: 'Primero', options: ['Uno', 'Primero', 'Primo', 'Unitario'], tip: '1.º es «primero» (o «primer» delante de sustantivo masculino).' },
    ];

    const SAMPLE_NUMBERS = ['1258219351', '1255,94', '40500320', '0,025', '900000001'];

    const ROMAN_QUIZ = [
        { roman: 'IV', answer: '4', options: ['4', '6', '5', '9'], tip: 'I (1) antes de V (5) resta: 5 − 1 = 4.' },
        { roman: 'IX', answer: '9', options: ['11', '9', '8', '19'], tip: 'I (1) antes de X (10) resta: 10 − 1 = 9.' },
        { roman: 'XL', answer: '40', options: ['60', '40', '45', '90'], tip: 'X (10) antes de L (50) resta: 50 − 10 = 40.' },
        { roman: 'XC', answer: '90', options: ['110', '80', '90', '40'], tip: 'X (10) antes de C (100) resta: 100 − 10 = 90.' },
        { roman: 'CD', answer: '400', options: ['600', '400', '450', '900'], tip: 'C (100) antes de D (500) resta: 500 − 100 = 400.' },
        { roman: 'CM', answer: '900', options: ['1100', '800', '900', '400'], tip: 'C (100) antes de M (1000) resta: 1000 − 100 = 900.' },
        { roman: 'XIV', answer: '14', options: ['16', '14', '24', '15'], tip: 'X (10) + IV (4) = 14.' },
        { roman: 'XXIX', answer: '29', options: ['31', '29', '19', '28'], tip: 'XX (20) + IX (9) = 29.' },
        { roman: 'LXXV', answer: '75', options: ['65', '75', '85', '55'], tip: 'L (50) + XX (20) + V (5) = 75.' },
        { roman: 'MMXXVI', answer: '2026', options: ['2024', '2026', '2126', '1926'], tip: 'MM (2000) + XX (20) + VI (6) = 2026.' },
    ];

    const CLASSIFY_QUIZ = [
        { value: '7', answer: 'Entero y primo', options: ['Entero y primo', 'Entero compuesto', 'Decimal exacto', 'Negativo'], tip: '7 solo es divisible exactamente entre 1 y 7.' },
        { value: '12', answer: 'Entero compuesto', options: ['Entero y primo', 'Entero compuesto', 'Decimal exacto', 'Irracional'], tip: '12 se puede dividir entre 1, 2, 3, 4, 6 y 12.' },
        { value: '3,25', answer: 'Decimal', options: ['Entero y primo', 'Entero compuesto', 'Decimal', 'Ordinal'], tip: 'Tiene parte entera (3) y parte decimal (25 centésimas).' },
        { value: '2', answer: 'Entero y primo', options: ['Entero y primo', 'Entero compuesto', 'Decimal', 'Impar'], tip: 'El 2 es el único número primo que es par.' },
        { value: '1', answer: 'Entero (ni primo ni compuesto)', options: ['Entero y primo', 'Entero (ni primo ni compuesto)', 'Decimal', 'Primo par'], tip: 'Por definición, un primo necesita exactamente dos divisores distintos; el 1 solo tiene uno.' },
        { value: '−15', answer: 'Entero negativo', options: ['Entero y primo', 'Entero negativo', 'Decimal', 'Natural'], tip: 'Los enteros incluyen positivos, el cero y los negativos sin decimales.' },
        { value: '0,5', answer: 'Decimal', options: ['Entero y primo', 'Entero compuesto', 'Decimal', 'Ordinal'], tip: '0,5 equivale a cinco décimas (la mitad de una unidad).' },
        { value: '19', answer: 'Entero y primo', options: ['Entero y primo', 'Entero compuesto', 'Decimal', 'Múltiplo de 3'], tip: '19 no tiene otros divisores aparte de 1 y 19.' },
        { value: '21', answer: 'Entero compuesto', options: ['Entero y primo', 'Entero compuesto', 'Decimal', 'Impar primo'], tip: 'Cuidado: aunque es impar, 21 = 3 × 7, así que es compuesto.' },
        { value: '29', answer: 'Entero y primo', options: ['Entero y primo', 'Entero compuesto', 'Decimal', 'Múltiplo de 9'], tip: '29 solo se divide de forma exacta entre 1 y 29.' },
    ];

    const MYTHS_LIST = [
        { title: '«Hay gente que nace sin cerebro matemático»', body: 'Falso. La fluidez numérica es una habilidad entrenable como leer o montar en bicicleta: 10 minutos al día cambian la agilidad mental.' },
        { title: '«Usar los dedos es de niños»', body: 'Falso. Contar o agrupar mentalmente de 5 en 5 y de 10 en 10 viene de nuestras manos; es una estrategia visual válida mientras automatizas.' },
        { title: '«Las matemáticas no sirven en el día a día»', body: 'Falso. Cada vez que comparas precios por kilo, repartes una cuenta, calculas propinas o cuadras horarios usas las 4 operaciones.' },
        { title: '«Ser rápido es lo único que importa»', body: 'Falso. Entender por qué fallas y corregir la estrategia vale más que responder sin pensar. Primero precisión, luego velocidad.' },
        { title: '«Si fallas una vez, ya no sirves para esto»', body: 'Falso. Equivocarse señala exactamente qué patrón conviene repasar; cada error analizado evita diez errores futuros.' },
        { title: '«Multiplicar siempre hace el número más grande»', body: 'Falso. Si multiplicas por un número entre 0 y 1 (como 0,5), el resultado es más pequeño que el original.' },
        { title: '«Dividir siempre hace el número más pequeño»', body: 'Falso. Dividir entre 0,5 equivale a multiplicar por 2: cuántas mitades caben en un entero.' },
        { title: '«Solo hay una forma correcta de calcular»', body: 'Falso. Para 48 + 27 puedes hacer 48 + 20 + 7 o 50 + 25. Mientras respete el valor posicional, el atajo mental es tuyo.' },
        { title: '«La calculadora hace inútil el cálculo mental»', body: 'Falso. Sin cálculo mental no detectas si tecleaste un cero de más o si un descuento en caja está mal cobrado.' },
        { title: '«Memorizar las tablas no sirve para nada»', body: 'Falso. Automatizar del 1 al 10 libera memoria de trabajo para resolver problemas reales sin atascarte en cada paso.' },
        { title: '«Los números grandes no se usan fuera del cole»', body: 'Falso. Presupuestos públicos, hipotecas, audiencias o estadísticas médicas hablan de millones todos los días.' },
        { title: '«El orden de los ceros decimales no importa»', body: 'Falso. 0,5 (50 centésimas) es diez veces mayor que 0,05 (5 centésimas); confundirlos cambia precios y dosis.' },
    ];

    function initTrucosUI() {
        const numInput = document.getElementById('giant-num-input');
        const btnSample = document.getElementById('btn-giant-sample');
        const btnSpeak = document.getElementById('btn-giant-speak');
        const formattedEl = document.getElementById('giant-formatted');
        const periodsBox = document.getElementById('giant-periods');
        const wordsEl = document.getElementById('giant-words');
        const ttsNote = document.getElementById('giant-tts-note');

        const decNumEl = document.getElementById('dec-quiz-num');
        const decOptsEl = document.getElementById('dec-quiz-opts');
        const decFeedbackEl = document.getElementById('dec-quiz-feedback');
        const btnDecNext = document.getElementById('btn-dec-next');

        const ordNumEl = document.getElementById('ord-quiz-num');
        const ordOptsEl = document.getElementById('ord-quiz-opts');
        const ordFeedbackEl = document.getElementById('ord-quiz-feedback');
        const btnOrdNext = document.getElementById('btn-ord-next');

        const romNumEl = document.getElementById('rom-quiz-num');
        const romOptsEl = document.getElementById('rom-quiz-opts');
        const romFeedbackEl = document.getElementById('rom-quiz-feedback');
        const btnRomNext = document.getElementById('btn-rom-next');

        const clsNumEl = document.getElementById('cls-quiz-num');
        const clsOptsEl = document.getElementById('cls-quiz-opts');
        const clsFeedbackEl = document.getElementById('cls-quiz-feedback');
        const btnClsNext = document.getElementById('btn-cls-next');

        const mythsGridEl = document.getElementById('myths-grid');
        const mythsPageInfoEl = document.getElementById('myths-page-info');
        const btnMythsNext = document.getElementById('btn-myths-next');

        if (!numInput || !periodsBox || !wordsEl) return;

        let sampleIdx = 0;
        let decIdx = 0;
        let ordIdx = 0;
        let romIdx = 0;
        let clsIdx = 0;
        let mythsPage = 0;
        const MYTHS_PER_PAGE = 4;

        function hasSpeechSupport() {
            return Boolean(
                typeof window !== 'undefined' &&
                'speechSynthesis' in window &&
                typeof window.SpeechSynthesisUtterance === 'function'
            );
        }

        function updateTtsState() {
            if (!btnSpeak || !ttsNote) return;
            if (!hasSpeechSupport()) {
                btnSpeak.style.display = 'none';
                ttsNote.textContent = 'Tu navegador no soporta lectura por voz; usa la lectura escrita por bloques.';
                return;
            }
            const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
            if (voices.length === 0) {
                btnSpeak.style.display = 'inline-flex';
                ttsNote.textContent = 'Aviso: si tu navegador o sistema no tiene voces de síntesis instaladas, el audio puede no sonar; la lectura escrita funciona siempre.';
                return;
            }
            btnSpeak.style.display = 'inline-flex';
            const hasEs = voices.some(v => /^es\b/i.test(v.lang));
            ttsNote.textContent = hasEs
                ? 'Pulsa Escuchar para oír la pronunciación en español.'
                : 'No se detectó voz en español en tu sistema; puede sonar con acento del idioma por defecto.';
        }

        function renderGiantNumber() {
            const parsed = parseNumberInput(numInput.value);
            while (periodsBox.firstChild) periodsBox.removeChild(periodsBox.firstChild);

            if (!parsed) {
                if (formattedEl) formattedEl.textContent = '';
                wordsEl.textContent = 'Escribe un entero (hasta 12 dígitos) o un decimal (ej. 1255,94).';
                if (btnSpeak) btnSpeak.disabled = true;
                return;
            }
            if (parsed.intDigits.length > 12) {
                if (formattedEl) formattedEl.textContent = '';
                wordsEl.textContent = 'Máximo 12 dígitos en la parte entera (hasta miles de millones).';
                if (btnSpeak) btnSpeak.disabled = true;
                return;
            }

            const formatted = formatGroupedNumber(parsed.intDigits, parsed.decDigits);
            const typeTag = parsed.decDigits ? 'Decimal' : 'Entero';
            if (formattedEl) formattedEl.textContent = `${formatted} · (${typeTag})`;

            const periods = splitPeriods(parsed.intDigits);
            for (const p of periods) {
                const card = document.createElement('div');
                card.className = 'period-chip';

                const digitsSpan = document.createElement('span');
                digitsSpan.className = 'period-digits';
                digitsSpan.textContent = p.digits;

                const labelSpan = document.createElement('span');
                labelSpan.className = 'period-label';
                labelSpan.textContent = p.label;

                card.appendChild(digitsSpan);
                card.appendChild(labelSpan);
                periodsBox.appendChild(card);
            }

            if (parsed.decDigits) {
                const decCard = document.createElement('div');
                decCard.className = 'period-chip';
                const decDigitsSpan = document.createElement('span');
                decDigitsSpan.className = 'period-digits';
                decDigitsSpan.textContent = `,${parsed.decDigits}`;
                const decLabelSpan = document.createElement('span');
                decLabelSpan.className = 'period-label';
                decLabelSpan.textContent = ['Décimas', 'Centésimas', 'Milésimas'][parsed.decDigits.length - 1];
                decCard.appendChild(decDigitsSpan);
                decCard.appendChild(decLabelSpan);
                periodsBox.appendChild(decCard);
            }

            const words = numberToSpanishWords(numInput.value);
            wordsEl.textContent = words ? words.charAt(0).toUpperCase() + words.slice(1) : '';
            if (btnSpeak) btnSpeak.disabled = !words;
        }

        function speakGiantNumber() {
            if (!hasSpeechSupport()) return;
            const words = numberToSpanishWords(numInput.value);
            if (!words) return;
            try {
                window.speechSynthesis.cancel();
                const utter = new window.SpeechSynthesisUtterance(words);
                utter.lang = 'es-ES';
                utter.rate = 0.95;
                const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
                const esVoice = voices.find(v => /^es\b/i.test(v.lang));
                if (esVoice) utter.voice = esVoice;
                window.speechSynthesis.speak(utter);
            } catch (_) {}
        }

        function renderMiniQuiz(items, idx, titleEl, optsEl, feedbackEl, getPromptText) {
            if (!titleEl || !optsEl || !feedbackEl) return;
            const item = items[idx % items.length];
            titleEl.textContent = getPromptText(item);
            feedbackEl.textContent = '';
            feedbackEl.className = 'mini-quiz-feedback';
            while (optsEl.firstChild) optsEl.removeChild(optsEl.firstChild);

            item.options.forEach(optText => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'btn-mini-opt';
                btn.textContent = optText;
                btn.addEventListener('click', function() {
                    const allBtns = optsEl.querySelectorAll('.btn-mini-opt');
                    allBtns.forEach(b => { b.disabled = true; });
                    if (optText === item.answer) {
                        btn.classList.add('is-correct');
                        feedbackEl.textContent = `✅ ¡Exacto! ${item.tip}`;
                        feedbackEl.className = 'mini-quiz-feedback is-correct';
                    } else {
                        btn.classList.add('is-incorrect');
                        allBtns.forEach(b => {
                            if (b.textContent === item.answer) b.classList.add('is-correct');
                        });
                        feedbackEl.textContent = `❌ Era «${item.answer}». ${item.tip}`;
                        feedbackEl.className = 'mini-quiz-feedback is-incorrect';
                    }
                });
                optsEl.appendChild(btn);
            });
        }

        numInput.addEventListener('input', function() {
            const cleanVal = numInput.value.replace(/[^\d.,]/g, '');
            if (numInput.value !== cleanVal) numInput.value = cleanVal;
            renderGiantNumber();
        });

        if (btnSample) {
            btnSample.addEventListener('click', function() {
                numInput.value = SAMPLE_NUMBERS[sampleIdx % SAMPLE_NUMBERS.length];
                sampleIdx++;
                renderGiantNumber();
            });
        }

        if (btnSpeak) btnSpeak.addEventListener('click', speakGiantNumber);

        if (hasSpeechSupport() && typeof window.speechSynthesis.addEventListener === 'function') {
            window.speechSynthesis.addEventListener('voiceschanged', updateTtsState);
        }

        if (btnDecNext) {
            btnDecNext.addEventListener('click', function() {
                decIdx = (decIdx + 1) % DECIMAL_QUIZ.length;
                renderMiniQuiz(DECIMAL_QUIZ, decIdx, decNumEl, decOptsEl, decFeedbackEl, it => `¿Cómo se lee ${it.display}?`);
            });
        }

        if (btnOrdNext) {
            btnOrdNext.addEventListener('click', function() {
                ordIdx = (ordIdx + 1) % ORDINAL_QUIZ.length;
                renderMiniQuiz(ORDINAL_QUIZ, ordIdx, ordNumEl, ordOptsEl, ordFeedbackEl, it => `¿Cómo se dice el puesto o piso ${it.num}?`);
            });
        }

        if (btnRomNext) {
            btnRomNext.addEventListener('click', function() {
                romIdx = (romIdx + 1) % ROMAN_QUIZ.length;
                renderMiniQuiz(ROMAN_QUIZ, romIdx, romNumEl, romOptsEl, romFeedbackEl, it => `¿Qué número representa ${it.roman}?`);
            });
        }

        if (btnClsNext) {
            btnClsNext.addEventListener('click', function() {
                clsIdx = (clsIdx + 1) % CLASSIFY_QUIZ.length;
                renderMiniQuiz(CLASSIFY_QUIZ, clsIdx, clsNumEl, clsOptsEl, clsFeedbackEl, it => `¿Cómo clasificarías el número ${it.value}?`);
            });
        }

        function renderMythsPage() {
            if (!mythsGridEl) return;
            const totalPages = Math.ceil(MYTHS_LIST.length / MYTHS_PER_PAGE);
            const start = (mythsPage % totalPages) * MYTHS_PER_PAGE;
            const slice = MYTHS_LIST.slice(start, start + MYTHS_PER_PAGE);
            while (mythsGridEl.firstChild) mythsGridEl.removeChild(mythsGridEl.firstChild);
            slice.forEach((myth, idx) => {
                const article = document.createElement('article');
                article.className = 'myth-item';
                const h4 = document.createElement('h4');
                h4.textContent = `${start + idx + 1}. ${myth.title}`;
                const p = document.createElement('p');
                p.textContent = myth.body;
                article.appendChild(h4);
                article.appendChild(p);
                mythsGridEl.appendChild(article);
            });
            if (mythsPageInfoEl) {
                mythsPageInfoEl.textContent = `Página ${(mythsPage % totalPages) + 1} de ${totalPages} (${MYTHS_LIST.length} mitos)`;
            }
        }

        if (btnMythsNext) {
            btnMythsNext.addEventListener('click', function() {
                mythsPage = (mythsPage + 1) % Math.ceil(MYTHS_LIST.length / MYTHS_PER_PAGE);
                renderMythsPage();
            });
        }

        numInput.value = SAMPLE_NUMBERS[0];
        sampleIdx = 1;
        renderGiantNumber();
        updateTtsState();
        renderMiniQuiz(DECIMAL_QUIZ, decIdx, decNumEl, decOptsEl, decFeedbackEl, it => `¿Cómo se lee ${it.display}?`);
        renderMiniQuiz(ORDINAL_QUIZ, ordIdx, ordNumEl, ordOptsEl, ordFeedbackEl, it => `¿Cómo se dice el puesto o piso ${it.num}?`);
        renderMiniQuiz(ROMAN_QUIZ, romIdx, romNumEl, romOptsEl, romFeedbackEl, it => `¿Qué número representa ${it.roman}?`);
        renderMiniQuiz(CLASSIFY_QUIZ, clsIdx, clsNumEl, clsOptsEl, clsFeedbackEl, it => `¿Cómo clasificarías el número ${it.value}?`);
        renderMythsPage();
    }

    const api = Object.freeze({
        sanitizeDigits,
        parseNumberInput,
        formatGroupedNumber,
        splitPeriods,
        numberToSpanishWords,
        DECIMAL_QUIZ,
        ORDINAL_QUIZ,
        ROMAN_QUIZ,
        CLASSIFY_QUIZ,
        MYTHS_LIST,
        initTrucosUI,
    });

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = api;
    } else {
        globalScope.MenteAgilTrucos = api;
    }
})(typeof window !== 'undefined' ? window : globalThis);
