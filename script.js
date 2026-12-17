// --- Fond géométrique animé ---
const canvas = document.getElementById('bg-canvas');
const ctx = canvas.getContext('2d');
let w, h, points;

function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

const numPoints = 60;
points = Array.from({ length: numPoints }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    vx: (Math.random() - 0.5) * 0.3,
    vy: (Math.random() - 0.5) * 0.3
}));

function animateBackground() {
    ctx.clearRect(0, 0, w, h);

    points.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
    });

    for (let i = 0; i < points.length; i++) {
        for (let j = i + 1; j < points.length; j++) {
            const dx = points[i].x - points[j].x;
            const dy = points[i].y - points[j].y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 150) {
                ctx.strokeStyle = `rgba(56, 189, 248, ${1 - dist / 150})`;
                ctx.lineWidth = 0.6;
                ctx.beginPath();
                ctx.moveTo(points[i].x, points[i].y);
                ctx.lineTo(points[j].x, points[j].y);
                ctx.stroke();
            }
        }
        ctx.fillStyle = 'rgba(167, 139, 250, 0.6)';
        ctx.beginPath();
        ctx.arc(points[i].x, points[i].y, 2, 0, Math.PI * 2);
        ctx.fill();
    }

    requestAnimationFrame(animateBackground);
}
animateBackground();

// --- La main qui rapetisse en scrollant ---
const headerSketch = document.querySelector('.header-sketch');

window.addEventListener('scroll', () => {
    if (headerSketch) {
        const scale = Math.max(1 - window.scrollY / 500, 0.5);
        headerSketch.style.transform = `scale(${scale})`;
    }
});

// --- Onglet actif (IntersectionObserver) ---
const sections = document.querySelectorAll('section');
const navLinks = document.querySelectorAll('nav a');

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('in-view');

            const id = entry.target.getAttribute('id');
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === '#' + id) {
                    link.classList.add('active');
                }
            });
        } else {
            entry.target.classList.remove('in-view');
        }
    });
}, { threshold: 0.4 });

sections.forEach(section => observer.observe(section));

sections.forEach(section => observer.observe(section));

// --- Titre qui "monte" vers la nav au scroll ---
const navTitle = document.querySelector('.nav-title');
const mainTitle = document.querySelector('header h1');

window.addEventListener('scroll', () => {
    if (window.scrollY > 150) {
        navTitle.classList.add('visible');
        mainTitle.classList.add('faded');
    } else {
        navTitle.classList.remove('visible');
        mainTitle.classList.remove('faded');
    }
});

// ===== Interface de commande de la main =====
const ANGLE_MIN = 45;
const ANGLE_MAX = 130;
const ANGLE_REPOS = 90;
const PAS = 5;
const DOIGTS = ['Pouce', 'Index', 'Majeur', 'Annulaire', 'Auriculaire']; // A1 à A5

const fenetre = document.getElementById('interface-main');
const modeManuel = document.getElementById('mode-manuel');
const modeFable = document.getElementById('mode-fable');
// --- Actualisation de l'état de connexion ---
const etatConnexion = document.getElementById('etat-connexion');

function actualiserConnexion() {
    fetch('/etat')
        .then(reponse => reponse.json())
        .then(data => {
            if (data.connecte) {
                etatConnexion.textContent = 'Arduino connecté';
                etatConnexion.style.color = '#22c55e';
            } else {
                etatConnexion.textContent = 'Arduino non connecté';
                etatConnexion.style.color = '#ef4444';
            }
        })
        .catch(() => {
            etatConnexion.textContent = 'Serveur non connecté';
            etatConnexion.style.color = '#ef4444';
        });
}

// Vérification toutes les 2 secondes
actualiserConnexion();
setInterval(actualiserConnexion, 2000);

const commandes = [];

// Protection : l'angle reste toujours entre 45° et 130°
function limiterAngle(angle) {
    return Math.min(ANGLE_MAX, Math.max(ANGLE_MIN, angle));
}


// File d'attente pour envoyer les commandes une par une
let fileCommandes = Promise.resolve();

function envoyerCommande(numeroDoigt, angle) {
    const nomsDoigts = [
        'pouce',
        'index',
        'majeur',
        'annulaire',
        'auriculaire'
    ];

    const doigt = nomsDoigts[numeroDoigt];

    fileCommandes = fileCommandes
        .then(() => {
            return fetch(`/commande/${doigt}/${angle}`);
        })
        .then(reponse => {
            if (!reponse.ok) {
                throw new Error(`Erreur HTTP ${reponse.status}`);
            }
            return reponse.json();
        })
        .then(data => {
            console.log("Commande envoyée :", data);
        })
        .catch(erreur => {
            console.error("Erreur de communication :", erreur);
        });
}


function reglerDoigt(numero, angle) {
    const angleSur = limiterAngle(Number(angle));
    const doigt = commandes[numero];

    doigt.curseur.value = angleSur;
    doigt.valeur.textContent = angleSur + '°';

    // Animation : 45° = doigt fermé, 130° = doigt ouvert
    doigt.dessin.style.height = (angleSur - ANGLE_MIN + 35) + 'px';

    envoyerCommande(numero, angleSur);
}

function reglerTousLesDoigts(angle) {
    DOIGTS.forEach((nom, numero) => reglerDoigt(numero, angle));
}

// Création des cinq doigts et des cinq curseurs
DOIGTS.forEach((nom, numero) => {
    const dessin = document.createElement('div');
    dessin.className = 'doigt';
    dessin.title = nom;
    document.getElementById('main-visuelle').appendChild(dessin);

    const ligne = document.createElement('label');
    ligne.className = 'ligne-doigt';
    ligne.innerHTML = `<span>${nom}</span>
        <input type="range" min="${ANGLE_MIN}" max="${ANGLE_MAX}" step="${PAS}">
        <span></span>`;
    document.getElementById('liste-doigts').appendChild(ligne);

    const curseur = ligne.querySelector('input');
    const valeur = ligne.querySelector('span:last-child');
    commandes.push({ curseur, valeur, dessin });
    curseur.addEventListener('input', () => reglerDoigt(numero, curseur.value));
});

reglerTousLesDoigts(ANGLE_REPOS);

// Ouverture, fermeture et choix du mode
function choisirMode(mode) {
    modeManuel.hidden = mode !== 'manuel';
    modeFable.hidden = mode !== 'fable';
}

function clic(id, action) {
    document.getElementById(id).addEventListener('click', action);
}

clic('ouvrir-interface', () => {
    choisirMode(null);
    fenetre.showModal();
});
clic('fermer-interface', () => fenetre.close());
clic('btn-manuel', () => choisirMode('manuel'));
clic('btn-fable', () => choisirMode('fable'));
// Ouvrir la main : 130°
clic('btn-ouvrir', () => reglerTousLesDoigts(ANGLE_MAX));

// Fermer la main : 45°
clic('btn-fermer', () => reglerTousLesDoigts(ANGLE_MIN));
clic('btn-repos', () => reglerTousLesDoigts(ANGLE_REPOS));