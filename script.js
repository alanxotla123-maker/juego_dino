// 1. CONFIGURACIÓN E INICIALIZACIÓN
const container = document.getElementById('game-container');
const scoreElement = document.getElementById('score');
let score = 0;
let concurrentMeteors = 1;
let meteorTutorialShown = false;

// Audio
const bgMusic = new Audio('sound/musicaepica.mp3');
bgMusic.loop = true;
bgMusic.volume = 0.3;

const launchSound = new Audio('sound/meteorito.mp4');
launchSound.volume = 0.4;
launchSound.playbackRate = 1.5;

// Base de datos de dinosaurios
const dinos = [
    { src: 'img/alberto.png', type: 'carnivoro' },
    { src: 'img/rex.png', type: 'carnivoro' },
    { src: 'img/velo.png', type: 'carnivoro' },
    { src: 'img/spino.jpeg', type: 'carnivoro' },
    { src: 'img/stego.png', type: 'herbivoro' },
    { src: 'img/tri.png', type: 'herbivoro' },
    { src: 'img/para.avif', type: 'herbivoro' },
    { src: 'img/braqui.png', type: 'herbivoro' }
];

// 2. SISTEMA DE DISPARO (CLIC DEL JUGADOR)
container.addEventListener('click', (e) => {
    if (bgMusic.paused) bgMusic.play();
    
    const x = e.clientX;
    const y = e.clientY;
    
    launchSound.currentTime = 2;
    launchSound.play();

    const meteor = document.createElement('div');
    meteor.classList.add('player-meteor');
    
    // Posición inicial (diagonal)
    meteor.style.left = (x + 300) + 'px';
    meteor.style.top = (y - 300) + 'px';
    container.appendChild(meteor);

    // Animación de caída rápida
    setTimeout(() => {
        meteor.style.left = x + 'px';
        meteor.style.top = y + 'px';
    }, 10);

    // Impacto
    setTimeout(() => {
        meteor.remove();
        impacto(x, y);
    }, 200);
});

// 3. LÓGICA DE IMPACTO Y EXPLOSIÓN
function impacto(x, y) {
    createShockwave(x, y);

    document.body.classList.add('shake');
    setTimeout(() => document.body.classList.remove('shake'), 200);

    const targets = document.querySelectorAll('.target');
    targets.forEach(t => {
        const rect = t.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        // Teorema de Pitágoras para detectar colisión circular
        const dist = Math.sqrt(Math.pow(x - centerX, 2) + Math.pow(y - centerY, 2));

        if (dist < 110) {
            procesarExplosion(t);
        }
    });
}

function procesarExplosion(element) {
    if (element.classList.contains('explode')) return;

    if (element.dataset.type === 'carnivoro') {
        score += 5;
    } else {
        score = Math.max(0, score - 5);
        flashScreen("#450a0a");
    }

    scoreElement.innerText = score;
    checkWinCondition();
    element.classList.add('explode');
    setTimeout(() => element.remove(), 300);
}

// 4. EFECTOS VISUALES
function createShockwave(x, y) {
    const wave = document.createElement('div');
    wave.classList.add('shockwave');
    wave.style.left = x + 'px';
    wave.style.top = y + 'px';
    container.appendChild(wave);
    setTimeout(() => wave.remove(), 400);
}

function flashScreen(color) {
    const overlay = document.createElement('div');
    Object.assign(overlay.style, {
        position: 'fixed', top: '0', left: '0', width: '100vw', height: '100vh',
        backgroundColor: color, zIndex: '9999', pointerEvents: 'none',
        opacity: '0.7', transition: 'opacity 0.15s ease-out'
    });
    document.body.appendChild(overlay);
    setTimeout(() => { overlay.style.opacity = '0'; }, 10);
    setTimeout(() => { overlay.remove(); }, 150);
}

// 5. GENERACIÓN DE OBJETIVOS (DINOSAURIOS)
function createTarget() {
    const target = document.createElement('div');
    target.classList.add('target');

    const dinoData = dinos[Math.floor(Math.random() * dinos.length)];
    target.style.backgroundImage = `url('${dinoData.src}')`;
    target.dataset.type = dinoData.type;

    const x = Math.random() * (window.innerWidth - 80);
    const y = Math.random() * (window.innerHeight - 80);
    target.style.left = x + 'px';
    target.style.top = y + 'px';

    container.appendChild(target);
    setTimeout(() => { if (target.parentNode) target.remove(); }, 2500);
}

// 6. MECÁNICA DEL METEORITO GIGANTE
function spawnGiantMeteor() {
    const giant = document.createElement('div');
    giant.classList.add('giant-meteor');

    if (!meteorTutorialShown) {
        showTutorial("¡CLICKEA EL METEORO 5 VECES!");
        meteorTutorialShown = true;
    }

    const startX = Math.random() * Math.max(0, window.innerWidth - 250);
    const startY = -250;
    giant.style.left = startX + 'px';
    giant.style.top = startY + 'px';

    setTimeout(() => {
        giant.style.top = window.innerHeight + 'px';
        giant.style.left = (startX + (Math.random() * 600 - 300)) + 'px';
    }, 50);

    let clicks = 0;
    giant.addEventListener('click', (e) => {
        e.stopPropagation();
        clicks++;
        giant.style.transform = `scale(${1 - (clicks * 0.1)})`;
        
        if (clicks >= 5) {
            clearTimeout(localMeteorTimer);
            if (concurrentMeteors < 5) concurrentMeteors++;
            
            const rect = giant.getBoundingClientRect();
            createShockwave(rect.left + 125, rect.top + 125);
            giant.remove();
            score += 50;
            scoreElement.innerText = score;
            checkWinCondition();
            document.body.classList.add('shake');
            setTimeout(() => document.body.classList.remove('shake'), 400);
        }
    });

    container.appendChild(giant);
    const localMeteorTimer = setTimeout(() => {
        if (document.body.contains(giant)) gameOver();
    }, 5000);
}

function showTutorial(text) {
    const tutorialMsg = document.createElement('div');
    Object.assign(tutorialMsg.style, {
        position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
        textAlign: 'center', zIndex: '150', pointerEvents: 'none', transition: 'opacity 1s ease'
    });
    const h2 = document.createElement('h2');
    h2.innerText = text;
    h2.style.cssText = "font-size:3rem; color:#ffcc00; text-shadow:0 0 20px #000; font-family:Arial Black;";
    tutorialMsg.appendChild(h2);
    document.body.appendChild(tutorialMsg);
    setTimeout(() => {
        tutorialMsg.style.opacity = '0';
        setTimeout(() => tutorialMsg.remove(), 1000);
    }, 3000);
}

// 7. BUCLES Y ESTADOS DEL JUEGO
function scheduleGiantMeteor() {
    const timeToNext = Math.random() * 10000 + 10000;
    setTimeout(() => {
        if (container.style.display !== 'none') {
            for (let i = 0; i < concurrentMeteors; i++) {
                setTimeout(() => {
                    if (container.style.display !== 'none') spawnGiantMeteor();
                }, i * 600);
            }
            scheduleGiantMeteor();
        }
    }, timeToNext);
}

function checkWinCondition() {
    if (score >= 200) winGame();
}

function gameOver() {
    clearInterval(gameInterval);
    document.getElementById('game-over').style.display = 'flex';
    bgMusic.pause();
    container.style.display = 'none';
}

function winGame() {
    clearInterval(gameInterval);
    document.querySelectorAll('.target, .giant-meteor').forEach(el => el.remove());
    document.getElementById('win-screen').style.display = 'flex';
    bgMusic.pause();
    container.style.display = 'none';
}

// INICIO DEL JUEGO
let gameInterval = setInterval(createTarget, 800);
scheduleGiantMeteor();
setTimeout(() => {
    const title = document.getElementById('mission-title');
    if (title) title.style.opacity = '0';
}, 4000);