// ===== 1+1=11 e mattoncini =====
const nav = document.querySelector('.pages-nav');
function voce(testo, pagina, avvia) {
    const b = document.createElement('button');
    b.textContent = testo;
    b.onclick = () => { pagina.classList.add('open'); avvia(); };
    nav.appendChild(b);
}

// --- 1 + 1 = 11: un unico testo per scena [frase, secondi] ---
const SCENE = [
    ['Quanto fa 1+1? Sembra la domanda più facile del mondo', 3],
    ['per la matematica fa 2, per noi fa 11', 3],
    ['è la metafora del matrimonio perfetto', 3],
    ['non due metà che si completano, ma due persone intere', 3],
    ['ognuno cresce, cambia e prende la sua forma', 3],
    ['poi ci si mette fianco a fianco, alla pari, senza sparire nell’altro', 3],
    ['così si è più forti: 11 è molto più di 2', 3],
    ['io e te, il nostro 11', 3]
];
const undici = creaPagina('undici', '', '', '<div class="film"><div class="fondo"></div><p class="parola"></p></div><button class="azione rivedi">Rivivilo</button>');
const parola = undici.querySelector('.parola');
undici.querySelector('.fondo').style.background = '#000 url(12.jpg) center/cover';
let attesa;
function scena(i) {
    clearTimeout(attesa);
    if (!undici.classList.contains('open')) return;
    if (i >= SCENE.length) return festa('11', 'io e te');
    parola.textContent = SCENE[i][0];
    parola.classList.remove('entra'); void parola.offsetWidth; parola.classList.add('entra');
    if (i === SCENE.length - 1) burst(innerWidth / 2, innerHeight / 2, 100);
    attesa = setTimeout(() => scena(i + 1), SCENE[i][1] * 1000);
}
undici.querySelector('.rivedi').onclick = () => scena(0);
voce('1+1=11', undici, () => scena(0));

// --- Puzzle a incastro 4x5 ---
const gioco = creaPagina('mattoni', 'Il nostro puzzle', 'Tocca un pezzo, poi il suo posto.',
    '<svg class="tavola" viewBox="0 0 400 500"></svg><div class="stato"></div><div class="vassoio"></div><button class="azione">Prossimo ricordo</button>');
const tavola = gioco.querySelector('.tavola'), vassoio = gioco.querySelector('.vassoio'), stato = gioco.querySelector('.stato');
let foto = 0, scelto = null, resto = [], H, V, forme = [], messi = new Set(), partita = 0;

function lato(x0, y0, x1, y1, s) {
    if (!s) return `L${x1} ${y1}`;
    const dx = x1 - x0, dy = y1 - y0;
    const P = (u, v) => `${x0 + dx * u + dy * v * s} ${y0 + dy * u - dx * v * s}`;
    return `C${P(.34, 0)} ${P(.44, .02)} ${P(.4, .09)} C${P(.3, .26)} ${P(.7, .26)} ${P(.6, .09)} C${P(.56, .02)} ${P(.66, 0)} ${P(1, 0)}`;
}
function forma(p) {
    const x = p % 4, y = Math.floor(p / 4), a = x * 100, b = y * 100;
    return `M${a} ${b}` + lato(a, b, a + 100, b, y ? -H[y][x] : 0)
        + lato(a + 100, b, a + 100, b + 100, x < 3 ? V[y][x + 1] : 0)
        + lato(a + 100, b + 100, a, b + 100, y < 4 ? H[y + 1][x] : 0)
        + lato(a, b + 100, a, b, x ? -V[y][x] : 0) + 'Z';
}
const immagine = extra => `<image href="${foto + 1}.jpg" width="400" height="500" preserveAspectRatio="xMidYMid slice" ${extra}/>`;
const tassello = (p, id) => `<clipPath id="${id}"><path d="${forme[p]}"/></clipPath>${immagine(`clip-path="url(#${id})"`)}<path class="bordo" d="${forme[p]}"/>`;

function riempi() {
    while (vassoio.children.length < 4 && resto.length) {
        const p = resto.splice(Math.floor(Math.random() * resto.length), 1)[0];
        const b = document.createElement('button');
        b.className = 'pezzo'; b.dataset.p = p;
        b.innerHTML = `<svg viewBox="${(p % 4) * 100 - 25} ${Math.floor(p / 4) * 100 - 25} 150 150">${tassello(p, 'v' + p)}</svg>`;
        b.onclick = () => {
            if (scelto) scelto.classList.remove('scelto');
            scelto = b; b.classList.add('scelto');
        };
        vassoio.appendChild(b);
    }
}
function nuova() {
    partita++; scelto = null; messi = new Set(); resto = [...Array(20).keys()];
    const caso = () => Math.random() < .5 ? 1 : -1;
    H = [...Array(5)].map(() => [...Array(4)].map(caso));
    V = [...Array(5)].map(() => [...Array(4)].map(caso));
    forme = [...Array(20).keys()].map(forma);
    tavola.classList.remove('finita');
    tavola.innerHTML = immagine('opacity=".16"') + forme.map(d => `<path class="vuoto" d="${d}"/>`).join('');
    vassoio.innerHTML = ''; stato.textContent = '0 / 20';
    riempi();
}
tavola.addEventListener('click', e => {
    if (!scelto) return;
    const r = tavola.getBoundingClientRect();
    const x = Math.floor((e.clientX - r.left) / r.width * 4), y = Math.floor((e.clientY - r.top) / r.height * 5);
    const posto = y * 4 + x, p = +scelto.dataset.p;
    if (messi.has(posto)) return;
    if (posto !== p) {
        tavola.classList.remove('no'); void tavola.getBoundingClientRect(); tavola.classList.add('no');
        return;
    }
    messi.add(p);
    tavola.insertAdjacentHTML('beforeend', `<g class="messo">${tassello(p, 't' + p)}</g>`);
    scelto.remove(); scelto = null; riempi();
    stato.textContent = `${messi.size} / 20`;
    burst(e.clientX, e.clientY, 10);
    if (messi.size === 20) {
        const questa = partita;
        tavola.classList.add('finita');
        stato.textContent = 'Ricordo completato, insieme.';
        setTimeout(() => questa === partita && gioco.classList.contains('open') && festa('♥', 'completato insieme'), 2600);
    }
});
gioco.querySelector('.azione').onclick = () => { foto = (foto + 1) % 12; nuova(); };
let avviato = false;
voce('Puzzle', gioco, () => { if (!avviato) { avviato = true; nuova(); } });

// --- Animazione finale ---
function festa(grande, frase) {
    document.body.insertAdjacentHTML('beforeend', `<div class="festa"><div class="anelli"><i></i><i></i><i></i></div><b>${grande}</b><p>${frase}</p><small>tocca per continuare</small></div>`);
    const f = document.body.lastElementChild;
    f.onclick = () => f.remove();
    for (let k = 0; k < 10; k++) setTimeout(() => f.isConnected && burst(Math.random() * innerWidth, innerHeight * (0.15 + Math.random() * 0.7), 40), k * 320);
}
