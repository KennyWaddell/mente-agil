(function(globalScope) {
    'use strict';

    const CARD_WIDTH = 2160;
    const CARD_HEIGHT = 2700;
    const SHARE_URL = 'kennywaddell.github.io/mente-agil';

    function sanitizeNickname(raw) {
        if (typeof raw !== 'string') return '';
        return raw.replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 24);
    }

    function roundRectPath(ctx, x, y, w, h, r) {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + w - r, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h - r);
        ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
    }

    function drawTharekPortrait(ctx, cx, cy, scale) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(scale, scale);

        // Background badge
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.arc(0, 0, 56, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#38bdf8';
        ctx.stroke();

        // Suit shoulders & tie
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.moveTo(-36, 42);
        ctx.quadraticCurveTo(-28, 16, 0, 16);
        ctx.quadraticCurveTo(28, 16, 36, 42);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.moveTo(-10, 18);
        ctx.lineTo(0, 36);
        ctx.lineTo(10, 18);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.moveTo(-8, 18);
        ctx.lineTo(0, 24);
        ctx.lineTo(-8, 30);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(8, 18);
        ctx.lineTo(0, 24);
        ctx.lineTo(8, 30);
        ctx.closePath();
        ctx.fill();

        // Cat ears
        ctx.fillStyle = '#090d16';
        ctx.beginPath();
        ctx.moveTo(-26, -12);
        ctx.lineTo(-32, -42);
        ctx.lineTo(-8, -26);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(26, -12);
        ctx.lineTo(32, -42);
        ctx.lineTo(8, -26);
        ctx.closePath();
        ctx.fill();

        // Head
        ctx.beginPath();
        ctx.arc(0, -6, 28, 0, Math.PI * 2);
        ctx.fill();

        // Glasses & eyes
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(-11, -7, 8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(11, -7, 8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-3, -7);
        ctx.lineTo(3, -7);
        ctx.stroke();

        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(-11, -7, 2.5, 0, Math.PI * 2);
        ctx.arc(11, -7, 2.5, 0, Math.PI * 2);
        ctx.fill();

        // Nose
        ctx.fillStyle = '#f472b6';
        ctx.beginPath();
        ctx.moveTo(-3, 2);
        ctx.lineTo(3, 2);
        ctx.lineTo(0, 6);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
    }

    function drawMetricBox(ctx, x, y, w, h, label, value, accent) {
        roundRectPath(ctx, x, y, w, h, 36);
        ctx.fillStyle = '#1e293b';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
        ctx.stroke();

        ctx.fillStyle = '#94a3b8';
        ctx.font = '600 42px system-ui, -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(label, x + w / 2, y + 86, w - 64);

        ctx.fillStyle = accent || '#f8fafc';
        ctx.font = '800 84px system-ui, -apple-system, sans-serif';
        ctx.fillText(value, x + w / 2, y + 195, w - 64);
    }

    function renderShareCardToCanvas(canvas, summary, globalStats, rawNickname) {
        canvas.width = CARD_WIDTH;
        canvas.height = CARD_HEIGHT;
        const ctx = canvas.getContext('2d');
        if (!ctx) return false;

        // Background gradient
        const grad = ctx.createLinearGradient(0, 0, CARD_WIDTH, CARD_HEIGHT);
        grad.addColorStop(0, '#0b1120');
        grad.addColorStop(0.55, '#0f172a');
        grad.addColorStop(1, '#1e1b4b');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

        // Outer frame
        roundRectPath(ctx, 72, 72, CARD_WIDTH - 144, CARD_HEIGHT - 144, 64);
        ctx.lineWidth = 6;
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.stroke();

        // Header
        drawTharekPortrait(ctx, CARD_WIDTH / 2, 270, 2.1);

        ctx.textAlign = 'center';
        ctx.fillStyle = '#38bdf8';
        ctx.font = '800 64px system-ui, -apple-system, sans-serif';
        ctx.fillText('MENTE ÁGIL', CARD_WIDTH / 2, 470);

        ctx.fillStyle = '#cbd5e1';
        ctx.font = '500 44px system-ui, -apple-system, sans-serif';
        ctx.fillText('Entrenamiento de Matemáticas Básicas', CARD_WIDTH / 2, 540);

        // Nickname pill
        const nick = sanitizeNickname(rawNickname) || 'Estudiante de Mente Ágil';
        roundRectPath(ctx, 260, 620, CARD_WIDTH - 520, 128, 64);
        ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#38bdf8';
        ctx.stroke();

        ctx.fillStyle = '#f8fafc';
        ctx.font = '700 58px system-ui, -apple-system, sans-serif';
        ctx.fillText(nick, CARD_WIDTH / 2, 704, CARD_WIDTH - 620);

        // Hero score
        const safeSummary = summary && typeof summary === 'object' ? summary : {};
        const pct = Math.max(0, Math.min(100, Number.isFinite(Number(safeSummary.pct)) ? Math.round(Number(safeSummary.pct)) : 0));
        const correctCount = Number.isFinite(Number(safeSummary.correctCount)) ? Math.max(0, Math.floor(Number(safeSummary.correctCount))) : 0;
        const totalCount = Number.isFinite(Number(safeSummary.totalCount)) ? Math.max(0, Math.floor(Number(safeSummary.totalCount))) : 0;
        const maxStreak = Number.isFinite(Number(safeSummary.maxStreak)) ? Math.max(0, Math.floor(Number(safeSummary.maxStreak))) : 0;
        const levelLabel = typeof safeSummary.levelLabel === 'string' && safeSummary.levelLabel.trim() ? safeSummary.levelLabel.trim() : 'Mente Ágil';
        const opLabel = typeof safeSummary.opLabel === 'string' && safeSummary.opLabel.trim() ? safeSummary.opLabel.trim() : 'Cálculo mental';
        const timeText = typeof safeSummary.timeText === 'string' && safeSummary.timeText.trim() ? safeSummary.timeText.trim() : '00:00';

        ctx.fillStyle = pct >= 75 ? '#34d399' : '#fbbf24';
        ctx.font = '900 220px system-ui, -apple-system, sans-serif';
        ctx.fillText(`${pct}%`, CARD_WIDTH / 2, 1020);

        ctx.fillStyle = '#e2e8f0';
        ctx.font = '700 56px system-ui, -apple-system, sans-serif';
        ctx.fillText(`${correctCount} de ${totalCount} aciertos`, CARD_WIDTH / 2, 1115, CARD_WIDTH - 240);

        ctx.fillStyle = '#94a3b8';
        ctx.font = '600 44px system-ui, -apple-system, sans-serif';
        ctx.fillText(`${levelLabel} · ${opLabel}`, CARD_WIDTH / 2, 1195, CARD_WIDTH - 240);

        // 2x2 Metrics grid
        const boxW = 880;
        const boxH = 260;
        const gap = 80;
        const leftX = (CARD_WIDTH - (boxW * 2 + gap)) / 2;
        const rightX = leftX + boxW + gap;
        const row1Y = 1310;
        const row2Y = row1Y + boxH + 64;

        const sessions = globalStats && Number.isFinite(Number(globalStats.sessionsCompleted)) ? Math.max(0, Math.floor(Number(globalStats.sessionsCompleted))) : 1;
        const totalMs = globalStats && Number.isFinite(Number(globalStats.totalTimeMs)) ? Math.max(0, Number(globalStats.totalTimeMs)) : 0;
        const totalMin = totalMs > 0 ? Math.max(1, Math.round(totalMs / 60000)) : 0;

        drawMetricBox(ctx, leftX, row1Y, boxW, boxH, 'Tiempo del reto', timeText, '#38bdf8');
        drawMetricBox(ctx, rightX, row1Y, boxW, boxH, 'Mejor racha', `${maxStreak} seguidas`, '#fbbf24');
        drawMetricBox(ctx, leftX, row2Y, boxW, boxH, 'Retos completados', String(sessions), '#34d399');
        drawMetricBox(ctx, rightX, row2Y, boxW, boxH, 'Tiempo acumulado', `${totalMin} min`, '#c084fc');

        // Call to action footer
        roundRectPath(ctx, 180, 2060, CARD_WIDTH - 360, 340, 48);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(52, 211, 153, 0.4)';
        ctx.stroke();

        ctx.fillStyle = '#34d399';
        ctx.font = '800 58px system-ui, -apple-system, sans-serif';
        ctx.fillText('¿Puedes superar este reto mental?', CARD_WIDTH / 2, 2190);

        ctx.fillStyle = '#cbd5e1';
        ctx.font = '500 42px system-ui, -apple-system, sans-serif';
        ctx.fillText('Practica cálculo, tablas y trucos gratis en:', CARD_WIDTH / 2, 2275);

        ctx.fillStyle = '#38bdf8';
        ctx.font = '700 48px system-ui, -apple-system, sans-serif';
        ctx.fillText(SHARE_URL, CARD_WIDTH / 2, 2350);

        // Credit line
        ctx.fillStyle = '#64748b';
        ctx.font = '500 36px system-ui, -apple-system, sans-serif';
        ctx.fillText('Mente Ágil · Proyecto libre GPLv3 · Kenny Waddell', CARD_WIDTH / 2, 2530);

        return true;
    }

    function exportShareCard(summary, globalStats, rawNickname, onStatus) {
        if (typeof document === 'undefined') return Promise.resolve(false);
        const canvas = document.createElement('canvas');
        const ok = renderShareCardToCanvas(canvas, summary, globalStats, rawNickname);
        if (!ok || typeof canvas.toBlob !== 'function') {
            if (onStatus) onStatus('No se pudo generar la imagen en este navegador.');
            return Promise.resolve(false);
        }

        return new Promise(resolve => {
            canvas.toBlob(async function(blob) {
                canvas.width = 0;
                canvas.height = 0;
                if (!blob) {
                    if (onStatus) onStatus('Error al exportar la imagen PNG.');
                    resolve(false);
                    return;
                }

                const fileName = 'mente-agil-logro.png';
                try {
                    if (typeof File === 'function' && navigator && typeof navigator.share === 'function' && typeof navigator.canShare === 'function') {
                        const file = new File([blob], fileName, { type: 'image/png' });
                        if (navigator.canShare({ files: [file] })) {
                            await navigator.share({
                                title: 'Mi logro en Mente Ágil',
                                text: `Logré ${summary.pct}% en Mente Ágil (${summary.levelLabel}). ¿Puedes superarlo?`,
                                files: [file],
                            });
                            if (onStatus) onStatus('¡Tarjeta UHD compartida!');
                            resolve(true);
                            return;
                        }
                    }
                } catch (err) {
                    if (err && err.name === 'AbortError') {
                        if (onStatus) onStatus('Compartir cancelado.');
                        resolve(false);
                        return;
                    }
                }

                try {
                    const url = URL.createObjectURL(blob);
                    const link = document.createElement('a');
                    link.href = url;
                    link.download = fileName;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    setTimeout(() => URL.revokeObjectURL(url), 4000);
                    if (onStatus) onStatus('Tarjeta UHD (2160×2700) descargada como mente-agil-logro.png.');
                    resolve(true);
                } catch (_) {
                    if (onStatus) onStatus('No se pudo descargar la imagen en este navegador.');
                    resolve(false);
                }
            }, 'image/png');
        });
    }

    function bindShareButton(btnId, nickId, statusId, getContextFn) {
        const btn = document.getElementById(btnId);
        const nickInput = document.getElementById(nickId);
        const statusEl = document.getElementById(statusId);
        if (!btn) return;

        btn.addEventListener('click', function() {
            const ctx = typeof getContextFn === 'function' ? getContextFn() : null;
            if (!ctx || !ctx.summary) return;
            btn.disabled = true;
            if (statusEl) statusEl.textContent = 'Generando tarjeta UHD...';
            exportShareCard(
                ctx.summary,
                ctx.globalStats,
                nickInput ? nickInput.value : '',
                msg => { if (statusEl) statusEl.textContent = msg; }
            ).finally(() => {
                btn.disabled = false;
            });
        });
    }

    function initShareUI(getEndContextFn, getHistoryContextFn) {
        bindShareButton('btn-share-card', 'share-nickname', 'share-card-status', getEndContextFn);
        bindShareButton('btn-share-history', 'start-share-nickname', 'start-share-status', getHistoryContextFn);
    }

    const api = Object.freeze({
        CARD_WIDTH,
        CARD_HEIGHT,
        sanitizeNickname,
        renderShareCardToCanvas,
        exportShareCard,
        initShareUI,
    });

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = api;
    } else {
        globalScope.MenteAgilShare = api;
    }
})(typeof window !== 'undefined' ? window : globalThis);
