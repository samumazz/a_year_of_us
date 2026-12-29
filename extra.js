// ===== PAGINE EXTRA: Costellazione + Apri quando =====
const MESI = ['Gennaio','Febbraio','Marzo','Aprile','Maggio','Giugno','Luglio','Agosto','Settembre','Ottobre','Novembre','Dicembre'];

// >>> PERSONALIZZA QUI LE BUSTE <<<
const BUSTE = [
    ['ti manco', 'Chiudi gli occhi un secondo. Ovunque io sia, sto pensando anche io a te. Poi scrivimi, subito.'],
    ['sei triste', 'Con me non devi essere forte per forza. Chiamami, a qualsiasi ora, anche se non so cosa dire, resto lì con te.'],
    ['abbiamo litigato', 'Sono testardo, lo so. Ma per te metterei da parte il mio ego, perché tu sei più importante per me enon voglio perderti.'],
    ['non riesci a dormire', 'Pensa alla nostra giornata più bella e raccontamela su whatsapp. Poi la commenteremo insieme.'],
    ['dubiti di te', 'Guardati come ti guardo io: stupenda, dolce, forte, e con quella testa un po\u2019 scema che adoro.'],
    ['vuoi un regalo', 'Vale un abbraccio lunghissimo più una cena scelta da te. Mostrami questa busta per riscattarlo qualunque volta tu voglia.']
];

function creaPagina(id, titolo, sotto, corpo) {
    document.body.insertAdjacentHTML('beforeend', `<div class="page" id="${id}">
        <button class="page-x" aria-label="Chiudi">&times;</button>
        <h2>${titolo}</h2><p class="page-sub">${sotto}</p>${corpo}</div>`);
    const p = document.getElementById(id);
    p.querySelector('.page-x').onclick = () => p.classList.remove('open');
    return p;
}

// --- Costellazione: 12 stelle disposte a cuore ---
const pts = MESI.map((_, i) => {
    const t = i / 12 * Math.PI * 2;
    return [16 * Math.sin(t) ** 3, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))];
});
const cielo = creaPagina('cielo', 'Il cielo del nostro anno', 'Accendi le dodici stelle, una per mese.',
    `<div class="sky"><img class="sky-photo" alt=""><svg viewBox="-20 -16 40 37">
    ${pts.map((p, i) => { const q = pts[(i + 1) % 12]; return `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}"/>`; }).join('')}
    ${pts.map((p, i) => `<g class="star" data-i="${i}" transform="translate(${p})"><circle r="2.6" class="hit"/><path d="M0-1.5L.4-.4 1.5 0 .4.4 0 1.5-.4.4-1.5 0-.4-.4Z"/></g>`).join('')}
    </svg></div><div class="sky-msg">0 / 12</div>`);
const accese = new Set(), linee = cielo.querySelectorAll('line');
cielo.querySelectorAll('.star').forEach(s => s.addEventListener('click', () => {
    const i = +s.dataset.i, foto = cielo.querySelector('.sky-photo'), completo = accese.size === 12;
    accese.add(i); s.classList.add('on');
    foto.src = `${i + 1}.jpg`; foto.classList.add('show');
    linee.forEach((l, k) => l.classList.toggle('on', accese.has(k) && accese.has((k + 1) % 12)));
    const fine = accese.size === 12;
    cielo.querySelector('.sky-msg').textContent = fine ? 'Dodici mesi, un solo cuore. Il tuo e il mio.' : `${MESI[i]} · ${accese.size} / 12`;
    if (fine && !completo) {
        cielo.classList.add('done');
        for (let k = 0; k < 7; k++) setTimeout(() => burst(Math.random() * innerWidth, Math.random() * innerHeight * 0.6, 45), k * 300);
    }
}));

// --- Apri quando... ---
const posta = creaPagina('posta', 'Apri quando…', 'Una busta per ogni momento. Toccala per aprirla.',
    `<div class="mail">${BUSTE.map(([q, m]) => `<button class="env"><span class="env-in"><span class="env-f">…${q}</span><span class="env-b">${m}</span></span></button>`).join('')}</div>`);
posta.querySelectorAll('.env').forEach(b => b.onclick = () => b.classList.toggle('flip'));

document.body.insertAdjacentHTML('beforeend', '<nav class="pages-nav"><button data-p="cielo">Il nostro cielo</button><button data-p="posta">Apri quando</button></nav>');
document.querySelectorAll('.pages-nav button').forEach(b => b.onclick = () => document.getElementById(b.dataset.p).classList.add('open'));
addEventListener('keydown', e => { if (e.key === 'Escape') document.querySelectorAll('.page.open').forEach(p => p.classList.remove('open')); });
