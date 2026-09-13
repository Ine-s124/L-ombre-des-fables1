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