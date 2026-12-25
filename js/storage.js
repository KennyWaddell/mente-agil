(function(globalScope) {
    'use strict';

    const APP_VERSION = 'v1.0.0';
    const THEME_KEY = 'mente_agil_theme';
    const RECORDS_KEY = 'mente_agil_records';
    const STATS_KEY = 'mente_agil_stats';
    const CONFIG_KEY = 'mente_agil_config';
    const ACHIEVEMENTS_KEY = 'mente_agil_achievements';

    const VALID_LEVELS = new Set(['easy', 'normal', 'hard', 'legendary']);
    const VALID_MODES = new Set(['write', 'multiple']);
    const VALID_OPS = new Set(['addition', 'subtraction', 'multiplication', 'division', 'mixed']);
    const VALID_COUNTS = new Set([15, 25, 50]);

    const DEFAULT_CONFIG = Object.freeze({
        level: 'easy',
        mode: 'multiple',
        operationType: 'mixed',
        totalQuestions: 15,
        allowNegatives: false,
    });

    const ACHIEVEMENTS_CATALOG = Object.freeze([
        { id: 'first_run', icon: '🌱', title: 'Primer Paso', desc: 'Completa tu primer reto de cálculo mental.' },
        { id: 'streak_10', icon: '🔥', title: 'Racha de Fuego', desc: 'Alcanza una racha de 10 aciertos seguidos.' },
        { id: 'streak_25', icon: '⚡', title: 'Imparable', desc: 'Alcanza una racha de 25 aciertos seguidos.' },
        { id: 'precision_90', icon: '🎯', title: 'Precisión Quirúrgica', desc: 'Completa un reto con 90% o más de aciertos.' },
        { id: 'perfect_100', icon: '💯', title: 'Perfección Absoluta', desc: 'Completa un reto con 100% de aciertos.' },
        { id: 'sessions_5', icon: '🏋️', title: 'Constancia', desc: 'Completa 5 retos acumulados.' },
        { id: 'correct_100', icon: '📚', title: 'Centenario', desc: 'Suma 100 respuestas correctas en tu historial.' },
        { id: 'legendary_done', icon: '👑', title: 'Leyenda de Tharek', desc: 'Completa un reto en nivel Legendario.' },
    ]);

    function getSavedTheme() {
        try {
            const stored = localStorage.getItem(THEME_KEY);
            if (stored === 'dark' || stored === 'light') return stored;
        } catch (_) {}
        if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            return 'dark';
        }
        return 'light';
    }

    function saveTheme(theme) {
        const normalized = theme === 'dark' ? 'dark' : 'light';
        try {
            localStorage.setItem(THEME_KEY, normalized);
        } catch (_) {}
        return normalized;
    }

    function buildRecordKey(config) {
        return `${config.level}|${config.mode}|${config.operationType}|${config.totalQuestions}|${config.allowNegatives ? 'neg' : 'pos'}`;
    }

    function isValidRecord(rec) {
        return Boolean(
            rec &&
            typeof rec === 'object' &&
            !Array.isArray(rec) &&
            Number.isInteger(rec.bestScore) && rec.bestScore >= 0 &&
            Number.isFinite(rec.bestTimeMs) && rec.bestTimeMs >= 0 &&
            Number.isInteger(rec.bestStreak) && rec.bestStreak >= 0
        );
    }

    function loadAllRecords() {
        try {
            const raw = localStorage.getItem(RECORDS_KEY);
            if (!raw) return {};
            const parsed = JSON.parse(raw);
            if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
            const clean = {};
            for (const key of Object.keys(parsed)) {
                if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
                if (isValidRecord(parsed[key])) {
                    clean[key] = {
                        bestScore: parsed[key].bestScore,
                        bestTimeMs: parsed[key].bestTimeMs,
                        bestStreak: parsed[key].bestStreak,
                    };
                }
            }
            return clean;
        } catch (_) {
            return {};
        }
    }

    function getRecord(config) {
        const all = loadAllRecords();
        return all[buildRecordKey(config)] || null;
    }

    function updateRecord(config, score, timeMs, maxStreak) {
        const safeScore = Number.isFinite(score) ? Math.max(0, Math.floor(score)) : 0;
        const safeTime = Number.isFinite(timeMs) ? Math.max(0, timeMs) : 0;
        const safeStreak = Number.isFinite(maxStreak) ? Math.max(0, Math.floor(maxStreak)) : 0;
        const all = loadAllRecords();
        const key = buildRecordKey(config);
        const prev = all[key];
        let isNewRecord = false;

        if (!prev) {
            all[key] = { bestScore: safeScore, bestTimeMs: safeTime, bestStreak: safeStreak };
            isNewRecord = safeScore > 0;
        } else {
            const betterScore = safeScore > prev.bestScore;
            const sameScoreFaster = safeScore > 0 && safeScore === prev.bestScore && safeTime < prev.bestTimeMs;
            isNewRecord = safeScore > 0 && (betterScore || sameScoreFaster);
            all[key] = {
                bestScore: Math.max(prev.bestScore, safeScore),
                bestTimeMs: (safeScore > 0 && (betterScore || sameScoreFaster || prev.bestScore === 0)) ? safeTime : prev.bestTimeMs,
                bestStreak: Math.max(prev.bestStreak, safeStreak),
            };
        }

        try {
            localStorage.setItem(RECORDS_KEY, JSON.stringify(all));
        } catch (_) {}

        return { record: all[key], isNewRecord };
    }

    function getGlobalStats() {
        const empty = {
            sessionsCompleted: 0,
            totalQuestionsAnswered: 0,
            totalCorrect: 0,
            totalTimeMs: 0,
            bestGlobalStreak: 0,
        };
        try {
            const raw = localStorage.getItem(STATS_KEY);
            if (!raw) return empty;
            const parsed = JSON.parse(raw);
            if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return empty;
            const sessions = Number.isInteger(parsed.sessionsCompleted) && parsed.sessionsCompleted >= 0 ? parsed.sessionsCompleted : 0;
            const totalQ = Number.isInteger(parsed.totalQuestionsAnswered) && parsed.totalQuestionsAnswered >= 0 ? parsed.totalQuestionsAnswered : 0;
            const totalOk = Number.isInteger(parsed.totalCorrect) && parsed.totalCorrect >= 0 && parsed.totalCorrect <= totalQ ? parsed.totalCorrect : 0;
            const totalTime = Number.isFinite(parsed.totalTimeMs) && parsed.totalTimeMs >= 0 ? parsed.totalTimeMs : 0;
            const bestStreak = Number.isInteger(parsed.bestGlobalStreak) && parsed.bestGlobalStreak >= 0 ? parsed.bestGlobalStreak : 0;
            return {
                sessionsCompleted: sessions,
                totalQuestionsAnswered: totalQ,
                totalCorrect: totalOk,
                totalTimeMs: totalTime,
                bestGlobalStreak: bestStreak,
            };
        } catch (_) {
            return empty;
        }
    }

    function updateGlobalStats(questionsCount, correctCount, elapsedMs, maxStreak) {
        const prev = getGlobalStats();
        const safeQ = Number.isFinite(questionsCount) ? Math.max(0, Math.floor(questionsCount)) : 0;
        const safeCorrect = Number.isFinite(correctCount) ? Math.min(safeQ, Math.max(0, Math.floor(correctCount))) : 0;
        const safeTime = Number.isFinite(elapsedMs) ? Math.max(0, elapsedMs) : 0;
        const safeStreak = Number.isFinite(maxStreak) ? Math.max(0, Math.floor(maxStreak)) : 0;
        const next = {
            sessionsCompleted: prev.sessionsCompleted + 1,
            totalQuestionsAnswered: prev.totalQuestionsAnswered + safeQ,
            totalCorrect: prev.totalCorrect + safeCorrect,
            totalTimeMs: prev.totalTimeMs + safeTime,
            bestGlobalStreak: Math.max(prev.bestGlobalStreak, safeStreak),
        };
        try {
            localStorage.setItem(STATS_KEY, JSON.stringify(next));
        } catch (_) {}
        return next;
    }

    function getSavedConfig() {
        const fallback = { ...DEFAULT_CONFIG };
        try {
            const raw = localStorage.getItem(CONFIG_KEY);
            if (!raw) return fallback;
            const parsed = JSON.parse(raw);
            if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return fallback;
            return {
                level: VALID_LEVELS.has(parsed.level) ? parsed.level : fallback.level,
                mode: VALID_MODES.has(parsed.mode) ? parsed.mode : fallback.mode,
                operationType: VALID_OPS.has(parsed.operationType) ? parsed.operationType : fallback.operationType,
                totalQuestions: VALID_COUNTS.has(Number(parsed.totalQuestions)) ? Number(parsed.totalQuestions) : fallback.totalQuestions,
                allowNegatives: Boolean(parsed.allowNegatives),
            };
        } catch (_) {
            return fallback;
        }
    }

    function saveConfig(cfg) {
        if (!cfg || typeof cfg !== 'object') return { ...DEFAULT_CONFIG };
        const clean = {
            level: VALID_LEVELS.has(cfg.level) ? cfg.level : DEFAULT_CONFIG.level,
            mode: VALID_MODES.has(cfg.mode) ? cfg.mode : DEFAULT_CONFIG.mode,
            operationType: VALID_OPS.has(cfg.operationType) ? cfg.operationType : DEFAULT_CONFIG.operationType,
            totalQuestions: VALID_COUNTS.has(Number(cfg.totalQuestions)) ? Number(cfg.totalQuestions) : DEFAULT_CONFIG.totalQuestions,
            allowNegatives: Boolean(cfg.allowNegatives),
        };
        try {
            localStorage.setItem(CONFIG_KEY, JSON.stringify(clean));
        } catch (_) {}
        return clean;
    }

    function getUnlockedAchievements() {
        const validIds = new Set(ACHIEVEMENTS_CATALOG.map(a => a.id));
        try {
            const raw = localStorage.getItem(ACHIEVEMENTS_KEY);
            if (!raw) return [];
            const parsed = JSON.parse(raw);
            if (!Array.isArray(parsed)) return [];
            return [...new Set(parsed.filter(id => typeof id === 'string' && validIds.has(id)))];
        } catch (_) {
            return [];
        }
    }

    function evaluateAchievements(stats, lastRun) {
        const unlocked = new Set(getUnlockedAchievements());
        const s = stats || getGlobalStats();
        if (s.sessionsCompleted >= 1) unlocked.add('first_run');
        if (s.sessionsCompleted >= 5) unlocked.add('sessions_5');
        if (s.totalCorrect >= 100) unlocked.add('correct_100');
        if (s.bestGlobalStreak >= 10) unlocked.add('streak_10');
        if (s.bestGlobalStreak >= 25) unlocked.add('streak_25');
        if (lastRun && typeof lastRun === 'object') {
            if (Number(lastRun.pct) >= 90) unlocked.add('precision_90');
            if (Number(lastRun.pct) === 100) unlocked.add('perfect_100');
            if (lastRun.level === 'legendary') unlocked.add('legendary_done');
        }
        const list = [...unlocked];
        try {
            localStorage.setItem(ACHIEVEMENTS_KEY, JSON.stringify(list));
        } catch (_) {}
        return list;
    }

    function resetAllProgress() {
        try {
            localStorage.removeItem(RECORDS_KEY);
            localStorage.removeItem(STATS_KEY);
            localStorage.removeItem(CONFIG_KEY);
            localStorage.removeItem(ACHIEVEMENTS_KEY);
        } catch (_) {
            return false;
        }
        return true;
    }

    const api = Object.freeze({
        APP_VERSION,
        DEFAULT_CONFIG,
        ACHIEVEMENTS_CATALOG,
        getSavedTheme,
        saveTheme,
        getSavedConfig,
        saveConfig,
        buildRecordKey,
        getRecord,
        updateRecord,
        getGlobalStats,
        updateGlobalStats,
        getUnlockedAchievements,
        evaluateAchievements,
        resetAllProgress,
    });

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = api;
    } else {
        globalScope.MenteAgilStorage = api;
    }
})(typeof window !== 'undefined' ? window : globalThis);
