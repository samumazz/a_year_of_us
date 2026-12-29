const music = document.getElementById('bg-music');
const portal = document.getElementById('portal');
const main = document.getElementById('main-content');

function unlockUniverse() {
    music.play().catch(() => {});
    portal.classList.add('hidden');
    afterUnlock();
    setTimeout(() => {
        main.classList.add('visible');
    }, 300);
}

// --- MOTORE GRAFICO VETTORIALE SU CANVAS ---
const canvas = document.getElementById('cosmos');
const ctx = canvas.getContext('2d');
let w, h;

function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

function drawVectorMoon(ctx, size) {
    ctx.beginPath();
    ctx.arc(0, 0, size, 0.25 * Math.PI, 1.75 * Math.PI, false);
    ctx.arc(size * 0.45, -size * 0.1, size * 0.85, 1.65 * Math.PI, 0.35 * Math.PI, true);
    ctx.closePath();
    ctx.stroke();
}

function drawVectorBear(ctx, size) {
    // Orecchie
    ctx.beginPath();
    ctx.arc(-size * 0.65, -size * 0.65, size * 0.32, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(size * 0.65, -size * 0.65, size * 0.32, 0, Math.PI * 2);
    ctx.stroke();
    // Testa
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.85, 0, Math.PI * 2);
    ctx.stroke();
    // Musetto
    ctx.beginPath();
    ctx.ellipse(0, size * 0.2, size * 0.28, size * 0.2, 0, 0, Math.PI * 2);
    ctx.stroke();
}

function drawVectorHeart(ctx, size) {
    ctx.beginPath();
    const topCurveHeight = size * 0.3;
    ctx.moveTo(0, topCurveHeight);
    ctx.bezierCurveTo(0, 0, -size, 0, -size, topCurveHeight);
    ctx.bezierCurveTo(-size, size * 0.7, 0, size * 0.9, 0, size * 1.2);
    ctx.bezierCurveTo(0, size * 0.9, size, size * 0.7, size, topCurveHeight);
    ctx.bezierCurveTo(size, 0, 0, 0, 0, topCurveHeight);
    ctx.closePath();
    ctx.stroke();
}

const stars = Array.from({ length: 150 }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: Math.random() * 1.3 + 0.2,
    a: Math.random(),
    s: Math.random() * 0.18 + 0.04
}));

const types = ['moon', 'bear', 'heart'];
const floaters = Array.from({ length: 18 }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    type: types[Math.floor(Math.random() * types.length)],
    size: Math.random() * 7 + 8,
    vy: Math.random() * 0.3 + 0.1,
    angle: Math.random() * Math.PI * 2,
    vAngle: (Math.random() - 0.5) * 0.006
}));

function render() {
    ctx.clearRect(0, 0, w, h);

    // Stelle luminose
    stars.forEach(st => {
        st.a += (Math.random() - 0.5) * 0.02;
        st.a = Math.max(0.1, Math.min(0.85, st.a));
        ctx.fillStyle = `rgba(255, 255, 255, ${st.a})`;
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        ctx.fill();

        st.y -= st.s;
        if (st.y < 0) {
            st.y = h;
            st.x = Math.random() * w;
        }
    });

    // Lune, Pupazzi e Cuori vettoriali
    floaters.forEach(fl => {
        ctx.save();
        ctx.translate(fl.x, fl.y);
        ctx.rotate(fl.angle);
        ctx.strokeStyle = fl.type === 'moon' ? 'rgba(232, 216, 156, 0.22)' : 'rgba(255, 255, 255, 0.16)';
        ctx.lineWidth = 1.1;

        if (fl.type === 'moon') drawVectorMoon(ctx, fl.size);
        else if (fl.type === 'bear') drawVectorBear(ctx, fl.size);
        else drawVectorHeart(ctx, fl.size * 0.8);

        ctx.restore();

        fl.y -= fl.vy;
        fl.angle += fl.vAngle;
        if (fl.y < -30) {
            fl.y = h + 30;
            fl.x = Math.random() * w;
        }
    });

    requestAnimationFrame(render);
}
render();
/* ===================== EXTRA ===================== */

// >>> METTI QUI LA DATA DEL VOSTRO INIZIO (anno-mese-giorno T ora) <<<
const START_DATE = new Date('2026-01-17T23:50:00');

// --- Contatore live ---
const cEls = ['d', 'h', 'm', 's'].map(k => document.getElementById('c-' + k));
function tick() {
    const t = Math.max(0, Math.floor((Date.now() - START_DATE) / 1000));
    [Math.floor(t / 86400), Math.floor(t % 86400 / 3600), Math.floor(t % 3600 / 60), t % 60]
        .forEach((n, i) => cEls[i].textContent = i ? String(n).padStart(2, '0') : n);
}
tick(); setInterval(tick, 1000);

// --- Barra di avanzamento (cattura lo scroll di qualunque contenitore) ---
const bar = document.getElementById('progress');
document.addEventListener('scroll', e => {
    const s = e.target === document ? document.scrollingElement : e.target;
    const max = s.scrollHeight - s.clientHeight;
    if (max > 0) bar.style.width = (s.scrollTop / max * 100) + '%';
}, true);

// --- Lettera: ogni paragrafo appare mentre leggi ---
const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    io.unobserve(e.target);
    setTimeout(() => e.target.classList.remove('reveal', 'in'), 1400);
}), { threshold: 0.2 });
document.querySelectorAll('.letter-body p').forEach(p => { p.classList.add('reveal'); io.observe(p); });

// --- Effetti: cuori e scintille al tocco + stelle cadenti ---
const fx = document.getElementById('fx'), fctx = fx.getContext('2d');
function fxResize() { fx.width = innerWidth; fx.height = innerHeight; }
addEventListener('resize', fxResize); fxResize();
const parts = [], shoots = [];

function burst(x, y, n = 20) {
    for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, v = Math.random() * 4 + 1.5;
        parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, life: 1, dec: Math.random() * 0.012 + 0.008,
            s: Math.random() * 5 + 5, rot: Math.random() * 6, heart: Math.random() < 0.55, gold: Math.random() < 0.4 });
    }
}

function fxLoop() {
    fctx.clearRect(0, 0, fx.width, fx.height);

    if (Math.random() < 0.004) shoots.push({ x: fx.width * (0.3 + Math.random() * 0.7), y: Math.random() * fx.height * 0.4, vx: -(7 + Math.random() * 4), vy: 3 + Math.random() * 2, l: 1 });
    for (let i = shoots.length; i--;) {
        const s = shoots[i]; s.x += s.vx; s.y += s.vy; s.l -= 0.012;
        const g = fctx.createLinearGradient(s.x, s.y, s.x - s.vx * 9, s.y - s.vy * 9);
        g.addColorStop(0, `rgba(255,255,255,${Math.max(0, s.l) * 0.8})`); g.addColorStop(1, 'rgba(255,255,255,0)');
        fctx.strokeStyle = g; fctx.lineWidth = 1.4;
        fctx.beginPath(); fctx.moveTo(s.x, s.y); fctx.lineTo(s.x - s.vx * 9, s.y - s.vy * 9); fctx.stroke();
        if (s.l <= 0) shoots.splice(i, 1);
    }

    for (let i = parts.length; i--;) {
        const p = parts[i];
        p.vy += 0.06; p.x += p.vx; p.y += p.vy; p.vx *= 0.99; p.life -= p.dec;
        if (p.life <= 0) { parts.splice(i, 1); continue; }
        fctx.save();
        fctx.translate(p.x, p.y); fctx.rotate(p.rot += 0.02);
        fctx.globalAlpha = p.life; fctx.strokeStyle = p.gold ? '#e8d89c' : '#fff'; fctx.lineWidth = 1.2;
        if (p.heart) drawVectorHeart(fctx, p.s * 0.6);
        else { fctx.beginPath(); fctx.moveTo(-p.s, 0); fctx.lineTo(p.s, 0); fctx.moveTo(0, -p.s); fctx.lineTo(0, p.s); fctx.stroke(); }
        fctx.restore();
    }
    requestAnimationFrame(fxLoop);
}
fxLoop();

addEventListener('pointerdown', e => { if (!e.target.closest('#lightbox, .music-btn, #ent')) burst(e.clientX, e.clientY, 18); });
addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && Math.random() < 0.3) burst(e.clientX, e.clientY, 1); });

// --- Finale: pioggia di cuori quando arrivi in fondo alla lettera ---
let finale = false;
new IntersectionObserver(([e]) => {
    if (!e.isIntersecting || finale) return;
    finale = true;
    let k = 0;
    const t = setInterval(() => { burst(Math.random() * innerWidth, innerHeight * (0.2 + Math.random() * 0.4), 36); if (++k > 8) clearInterval(t); }, 350);
}, { threshold: 0.8 }).observe(document.querySelector('.signature'));

// --- Pulsante musica ---
const musicBtn = document.getElementById('music-btn');
musicBtn.addEventListener('click', () => {
    if (music.paused) { music.play().catch(() => {}); musicBtn.classList.remove('off'); }
    else { music.pause(); musicBtn.classList.add('off'); }
});
function afterUnlock() {
    musicBtn.classList.add('show');
    setTimeout(() => burst(innerWidth / 2, innerHeight / 2, 60), 250);
}

// --- Lightbox foto ---
const cards = [...document.querySelectorAll('.photo-card')];
const lb = document.getElementById('lightbox'), lbImg = lb.querySelector('img'), lbCap = lb.querySelector('.lb-cap');
let cur = 0;
function showPhoto(i) {
    cur = (i + cards.length) % cards.length;
    const c = cards[cur];
    lbImg.src = c.querySelector('img').src;
    lbCap.textContent = c.querySelector('.month-num').textContent + '   ' + (cur + 1) + ' / ' + cards.length;
    lb.classList.add('open');
}
cards.forEach((c, i) => c.querySelector('.img-box').addEventListener('click', () => showPhoto(i)));
lb.querySelector('.lb-prev').addEventListener('click', e => { e.stopPropagation(); showPhoto(cur - 1); });
lb.querySelector('.lb-next').addEventListener('click', e => { e.stopPropagation(); showPhoto(cur + 1); });
lb.addEventListener('click', () => lb.classList.remove('open'));
addEventListener('keydown', e => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') lb.classList.remove('open');
    if (e.key === 'ArrowRight') showPhoto(cur + 1);
    if (e.key === 'ArrowLeft') showPhoto(cur - 1);
});
let tx0 = 0;
lb.addEventListener('touchstart', e => tx0 = e.touches[0].clientX, { passive: true });
lb.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - tx0; if (Math.abs(d) > 50) showPhoto(cur + (d < 0 ? 1 : -1)); });

// --- Entanglement: muovi un punto, l'altro risponde speculare ---
const ec = document.getElementById('ent'), ex = ec.getContext('2d');
let ptr = null, ax = 0.3, ay = 0.5;
function setPtr(e) { const r = ec.getBoundingClientRect(); ptr = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }; }
ec.addEventListener('pointermove', setPtr);
ec.addEventListener('pointerdown', setPtr);
ec.addEventListener('pointerleave', () => ptr = null);
function entLoop(t) {
    const W = ec.clientWidth, H = ec.clientHeight, d = devicePixelRatio || 1, T = t / 1000;
    if (ec.width !== Math.round(W * d)) { ec.width = Math.round(W * d); ec.height = Math.round(H * d); }
    ex.setTransform(d, 0, 0, d, 0, 0); ex.clearRect(0, 0, W, H);

    const gx = ptr ? ptr.x : 0.5 + 0.32 * Math.cos(T * 0.7), gy = ptr ? ptr.y : 0.5 + 0.28 * Math.sin(T * 1.1);
    ax += (gx - ax) * 0.08; ay += (gy - ay) * 0.08;
    const A = [ax * W, ay * H], B = [(1 - ax) * W, (1 - ay) * H];

    ex.strokeStyle = 'rgba(232,216,156,.5)'; ex.lineWidth = 1; ex.beginPath();
    for (let i = 0; i <= 40; i++) {
        const k = i / 40;
        const x = A[0] + (B[0] - A[0]) * k, y = A[1] + (B[1] - A[1]) * k + Math.sin(k * Math.PI * 4 + T * 3) * 10 * Math.sin(k * Math.PI);
        i ? ex.lineTo(x, y) : ex.moveTo(x, y);
    }
    ex.stroke();

    const pk = (T * 0.5) % 1;
    ex.fillStyle = '#fff'; ex.beginPath(); ex.arc(A[0] + (B[0] - A[0]) * pk, A[1] + (B[1] - A[1]) * pk, 2, 0, 7); ex.fill();

    [A, B].forEach((p, i) => {
        const g = ex.createRadialGradient(p[0], p[1], 0, p[0], p[1], 28);
        g.addColorStop(0, i ? 'rgba(255,255,255,.9)' : 'rgba(232,216,156,.95)'); g.addColorStop(1, 'rgba(232,216,156,0)');
        ex.fillStyle = g; ex.beginPath(); ex.arc(p[0], p[1], 28, 0, 7); ex.fill();
        ex.fillStyle = '#fff'; ex.beginPath(); ex.arc(p[0], p[1], 3.5, 0, 7); ex.fill();
    });
    requestAnimationFrame(entLoop);
}
requestAnimationFrame(entLoop);
