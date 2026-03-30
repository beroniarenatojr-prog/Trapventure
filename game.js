// ============================================
// TRAPVENTURE - A 2D Platformer Game
// Cross-platform: Desktop & Mobile
// Enhanced UI/UX Edition
// ============================================

// Canvas setup
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// UI Elements
const homepage = document.getElementById('homepage');
const gameContainer = document.getElementById('gameContainer');
const modal = document.getElementById('modal');
const playBtn = document.getElementById('playBtn');
const controlsBtn = document.getElementById('controlsBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resumeBtn = document.getElementById('resumeBtn');
const mainMenuBtn = document.getElementById('mainMenuBtn');
const musicBtn = document.getElementById('musicBtn');

// Responsive canvas sizing - optimized for 412x732 mobile
function resizeCanvas() {
    const isMobile = window.innerWidth <= 768;
    const isLandscape = window.innerWidth > window.innerHeight;
    
    let maxWidth, maxHeight;
    
    if (isMobile) {
        if (isLandscape) {
            // Landscape mobile: use most of screen, leave room for UI
            maxWidth = window.innerWidth - 16;
            maxHeight = window.innerHeight - 100;
        } else {
            // Portrait mobile (412x732): optimized spacing
            maxWidth = window.innerWidth - 16; // 396px usable width
            maxHeight = window.innerHeight - 240; // Leave room for UI (80px top) + controls (160px bottom)
        }
    } else {
        // Desktop
        maxWidth = window.innerWidth - 40;
        maxHeight = window.innerHeight - 200;
    }
    
    // Use 4:3 aspect ratio for better mobile fit
    const aspectRatio = isMobile && !isLandscape ? 4 / 3 : 16 / 9;
    let width = Math.min(maxWidth, 800);
    let height = width / aspectRatio;
    
    if (height > maxHeight) {
        height = maxHeight;
        width = height * aspectRatio;
    }
    
    canvas.width = width;
    canvas.height = height;
}

resizeCanvas();
window.addEventListener('resize', resizeCanvas);
window.addEventListener('orientationchange', () => {
    setTimeout(resizeCanvas, 100); // delay for orientation change to complete
});

// Particle system for background
function createParticles() {
    const particleContainer = document.getElementById('particleContainer');
    for (let i = 0; i < 30; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        const size = Math.random() * 4 + 2;
        particle.style.width = size + 'px';
        particle.style.height = size + 'px';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.animationDuration = (Math.random() * 10 + 10) + 's';
        particle.style.animationDelay = Math.random() * 5 + 's';
        particleContainer.appendChild(particle);
    }
}

createParticles();

// Game constants
const GRAVITY = 0.6;
const JUMP_FORCE = -12;
const MOVE_SPEED = 5;
const PLAYER_SIZE = 30;
const DASH_SPEED = 12;
const DASH_DURATION = 10;

// ============================================
// DIFFICULTY SETTINGS
// ============================================
const DIFFICULTIES = {
    easy:   { label: '🌿 EASY',   lives: 3, trapSpeedMult: 0.6, hiddenDelay: 90 },
    medium: { label: '⚔️ MED',    lives: 3, trapSpeedMult: 1.0, hiddenDelay: 60 },
    hard:   { label: '💀 HARD',   lives: 3, trapSpeedMult: 1.6, hiddenDelay: 35 }
};

// Game progression
let gameProgress = {
    unlockedLevels: 1,
    levelStars: {}, // Stars earned per level (0-3)
    totalCoins: 0,
    bestTimes: {},
    achievements: []
};

// ============================================
// AUDIO SYSTEM
// ============================================
class AudioManager {
    constructor() {
        this.audioContext = null;
        this.musicGain = null;
        this.sfxGain = null;
        this.musicEnabled = true;
        this.sfxEnabled = true;
        this.currentOscillators = [];
    }
    
    init() {
        if (!this.audioContext) {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.musicGain = this.audioContext.createGain();
            this.sfxGain = this.audioContext.createGain();
            this.musicGain.connect(this.audioContext.destination);
            this.sfxGain.connect(this.audioContext.destination);
            this.musicGain.gain.value = 0.3;
            this.sfxGain.gain.value = 0.4;
        }
    }
    
    playJump() {
        if (!this.sfxEnabled) return;
        this.init();
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.frequency.setValueAtTime(400, this.audioContext.currentTime);
        osc.frequency.exponentialRampToValueAtTime(600, this.audioContext.currentTime + 0.1);
        gain.gain.setValueAtTime(0.3, this.audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1);
        osc.start();
        osc.stop(this.audioContext.currentTime + 0.1);
    }
    
    playDeath() {
        if (!this.sfxEnabled) return;
        this.init();
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.frequency.setValueAtTime(300, this.audioContext.currentTime);
        osc.frequency.exponentialRampToValueAtTime(50, this.audioContext.currentTime + 0.3);
        gain.gain.setValueAtTime(0.5, this.audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);
        osc.start();
        osc.stop(this.audioContext.currentTime + 0.3);
    }
    
    playLifeLost() {
        if (!this.sfxEnabled) return;
        this.init();
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(200, this.audioContext.currentTime);
        osc.frequency.exponentialRampToValueAtTime(100, this.audioContext.currentTime + 0.2);
        gain.gain.setValueAtTime(0.3, this.audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.2);
        osc.start();
        osc.stop(this.audioContext.currentTime + 0.2);
    }
    
    playLevelComplete() {
        if (!this.sfxEnabled) return;
        this.init();
        const notes = [523.25, 659.25, 783.99]; // C, E, G
        notes.forEach((freq, i) => {
            const osc = this.audioContext.createOscillator();
            const gain = this.audioContext.createGain();
            osc.connect(gain);
            gain.connect(this.sfxGain);
            osc.frequency.value = freq;
            gain.gain.setValueAtTime(0.2, this.audioContext.currentTime + i * 0.1);
            gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + i * 0.1 + 0.3);
            osc.start(this.audioContext.currentTime + i * 0.1);
            osc.stop(this.audioContext.currentTime + i * 0.1 + 0.3);
        });
    }
    
    playTrapActivate() {
        if (!this.sfxEnabled) return;
        this.init();
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.frequency.setValueAtTime(200, this.audioContext.currentTime);
        osc.frequency.exponentialRampToValueAtTime(100, this.audioContext.currentTime + 0.15);
        gain.gain.setValueAtTime(0.3, this.audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.15);
        osc.start();
        osc.stop(this.audioContext.currentTime + 0.15);
    }
    
    startBackgroundMusic() {
        if (!this.musicEnabled) return;
        this.init();
        this.stopBackgroundMusic();
        
        // Simple ambient music loop
        const melody = [
            { freq: 261.63, duration: 0.5 }, // C
            { freq: 329.63, duration: 0.5 }, // E
            { freq: 392.00, duration: 0.5 }, // G
            { freq: 329.63, duration: 0.5 }, // E
            { freq: 293.66, duration: 0.5 }, // D
            { freq: 349.23, duration: 0.5 }, // F
            { freq: 392.00, duration: 0.5 }, // G
            { freq: 349.23, duration: 0.5 }  // F
        ];
        
        let time = this.audioContext.currentTime;
        const playMelody = () => {
            melody.forEach((note, i) => {
                const osc = this.audioContext.createOscillator();
                const gain = this.audioContext.createGain();
                osc.type = 'sine';
                osc.connect(gain);
                gain.connect(this.musicGain);
                osc.frequency.value = note.freq;
                gain.gain.setValueAtTime(0, time + i * note.duration);
                gain.gain.linearRampToValueAtTime(0.15, time + i * note.duration + 0.05);
                gain.gain.exponentialRampToValueAtTime(0.01, time + i * note.duration + note.duration);
                osc.start(time + i * note.duration);
                osc.stop(time + i * note.duration + note.duration);
                this.currentOscillators.push(osc);
            });
        };
        
        playMelody();
        this.musicInterval = setInterval(() => {
            time = this.audioContext.currentTime;
            playMelody();
        }, melody.length * 0.5 * 1000);
    }
    
    stopBackgroundMusic() {
        if (this.musicInterval) {
            clearInterval(this.musicInterval);
            this.musicInterval = null;
        }
        this.currentOscillators.forEach(osc => {
            try { osc.stop(); } catch(e) {}
        });
        this.currentOscillators = [];
    }
    
    toggleMusic() {
        this.musicEnabled = !this.musicEnabled;
        if (this.musicEnabled && gameState.gameStarted) {
            this.startBackgroundMusic();
        } else {
            this.stopBackgroundMusic();
        }
        return this.musicEnabled;
    }
}

const audioManager = new AudioManager();

// Game state
let gameState = {
    currentLevel: 0,
    deaths: 0,
    lives: 5,
    maxLives: 5,
    coins: 0,
    levelCoins: 0,
    gameStarted: false,
    gamePaused: false,
    player: null,
    platforms: [],
    traps: [],
    goal: null,
    checkpoints: [],
    collectibles: [],
    movingPlatforms: [],
    keys: {},
    touchInput: {
        left: false,
        right: false,
        jump: false,
        dash: false
    },
    cameraShake: 0,
    screenFlash: 0,
    levelStartTime: 0,
    particles: [], // Visual effects particles
    backgroundOffset: 0, // For parallax effect
    currentCheckpoint: null,
    canDash: true,
    dashCooldown: 0,
    // Character customization
    playerColor: '#00ff88',
    playerShape: 'square',
    // Difficulty
    difficulty: 'medium',
    retries: 2
};

// ============================================
// PARTICLE EFFECT CLASS
// ============================================
class Particle {
    constructor(x, y, color, velocityX, velocityY, size, life) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.velocityX = velocityX;
        this.velocityY = velocityY;
        this.size = size;
        this.life = life;
        this.maxLife = life;
        this.alpha = 1;
    }
    
    update() {
        this.x += this.velocityX;
        this.y += this.velocityY;
        this.velocityY += 0.2; // Gravity
        this.life--;
        this.alpha = this.life / this.maxLife;
    }
    
    draw() {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.size, this.size);
        ctx.restore();
    }
}

// Create particle burst
function createParticleBurst(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count;
        const speed = Math.random() * 3 + 2;
        const particle = new Particle(
            x,
            y,
            color,
            Math.cos(angle) * speed,
            Math.sin(angle) * speed - 2,
            Math.random() * 4 + 2,
            30 + Math.random() * 20
        );
        gameState.particles.push(particle);
    }
}

// ============================================
// PLAYER CLASS (Enhanced with animations)
// ============================================
class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = PLAYER_SIZE;
        this.height = PLAYER_SIZE;
        this.velocityX = 0;
        this.velocityY = 0;
        this.onGround = false;
        this.alive = true;
        this.animationFrame = 0;
        this.direction = 1; // 1 = right, -1 = left
        this.trailParticles = [];
        this.hitFlash = 0;
    }
    
    update() {
        if (!this.alive) return;
        
        // Horizontal movement
        const moveLeft = gameState.keys['ArrowLeft'] || gameState.keys['a'] || gameState.touchInput.left;
        const moveRight = gameState.keys['ArrowRight'] || gameState.keys['d'] || gameState.touchInput.right;
        
        if (moveLeft) {
            this.velocityX = -MOVE_SPEED;
            this.direction = -1;
        } else if (moveRight) {
            this.velocityX = MOVE_SPEED;
            this.direction = 1;
        } else {
            this.velocityX = 0;
        }
        
        // Apply gravity
        this.velocityY += GRAVITY;
        
        // Terminal velocity
        if (this.velocityY > 15) this.velocityY = 15;
        
        // Update position
        this.x += this.velocityX;
        this.y += this.velocityY;
        
        // Animation frame
        if (this.velocityX !== 0 && this.onGround) {
            this.animationFrame += 0.2;
        }
        
        // Trail effect when moving fast
        if (Math.abs(this.velocityY) > 5 || Math.abs(this.velocityX) > 0) {
            this.trailParticles.push({
                x: this.x + this.width / 2,
                y: this.y + this.height / 2,
                alpha: 0.5,
                size: this.width * 0.8
            });
        }
        
        // Update trail
        this.trailParticles = this.trailParticles.filter(p => {
            p.alpha -= 0.05;
            return p.alpha > 0;
        });
        
        // Hit flash decay
        if (this.hitFlash > 0) this.hitFlash--;
        
        // Check ground collision
        this.onGround = false;
        
        // Platform collision
        gameState.platforms.forEach(platform => {
            if (platform.active && this.checkCollision(platform)) {
                // Top collision (landing)
                if (this.velocityY > 0 && this.y + this.height - this.velocityY <= platform.y) {
                    this.y = platform.y - this.height;
                    this.velocityY = 0;
                    this.onGround = true;
                    platform.onPlayerLand();
                }
                // Bottom collision
                else if (this.velocityY < 0 && this.y - this.velocityY >= platform.y + platform.height) {
                    this.y = platform.y + platform.height;
                    this.velocityY = 0;
                }
                // Side collision
                else {
                    if (this.velocityX > 0) {
                        this.x = platform.x - this.width;
                    } else if (this.velocityX < 0) {
                        this.x = platform.x + platform.width;
                    }
                    this.velocityX = 0;
                }
            }
        });
        
        // Trap collision
        gameState.traps.forEach(trap => {
            if (trap.active && trap.visible && this.checkCollision(trap)) {
                this.die();
            }
        });
        
        // Goal collision
        if (gameState.goal && gameState.goal.active && this.checkCollision(gameState.goal)) {
            nextLevel();
        }
        
        // Boundary collision
        if (this.x < 0) this.x = 0;
        if (this.x + this.width > canvas.width) this.x = canvas.width - this.width;
        
        // Fall death
        if (this.y > canvas.height) {
            this.die();
        }
    }
    
    jump() {
        if (this.onGround && this.alive) {
            this.velocityY = JUMP_FORCE;
            this.onGround = false;
            // Jump particle effect
            createParticleBurst(this.x + this.width / 2, this.y + this.height, gameState.playerColor, 8);
            audioManager.playJump();
        }
    }
    
    checkCollision(obj) {
        return this.x < obj.x + obj.width &&
               this.x + this.width > obj.x &&
               this.y < obj.y + obj.height &&
               this.y + this.height > obj.y;
    }
    
    die() {
        if (!this.alive) return;
        this.alive = false;
        gameState.deaths++;
        gameState.lives--;
        gameState.cameraShake = 10;
        gameState.screenFlash = 15;
        // Death particle effect
        createParticleBurst(this.x + this.width / 2, this.y + this.height / 2, '#ff0044', 20);
        audioManager.playDeath();
        
        // Play life lost sound if still have lives
        if (gameState.lives > 0) {
            setTimeout(() => audioManager.playLifeLost(), 200);
        }
        
        updateUI();
        
        // Check if out of lives
        if (gameState.lives <= 0) {
            setTimeout(() => showGameOverModal(), 800);
        } else {
            setTimeout(() => restartLevel(), 500);
        }
    }
    
    draw() {
        const color = gameState.playerColor;
        const shape = gameState.playerShape;

        // Draw trail
        this.trailParticles.forEach(p => {
            ctx.save();
            ctx.globalAlpha = p.alpha * 0.3;
            ctx.fillStyle = color;
            ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
            ctx.restore();
        });
        
        ctx.save();
        
        // Glow effect when alive
        if (this.alive) {
            ctx.shadowColor = color;
            ctx.shadowBlur = 20;
        }
        
        // Hit flash effect
        const bodyColor = this.hitFlash > 0 ? '#ffffff' : (this.alive ? color : '#ff0044');
        ctx.fillStyle = bodyColor;

        // Draw body based on shape
        if (shape === 'circle') {
            ctx.beginPath();
            ctx.arc(this.x + this.width / 2, this.y + this.height / 2, this.width / 2, 0, Math.PI * 2);
            ctx.fill();
        } else if (shape === 'triangle') {
            ctx.beginPath();
            ctx.moveTo(this.x + this.width / 2, this.y);
            ctx.lineTo(this.x + this.width, this.y + this.height);
            ctx.lineTo(this.x, this.y + this.height);
            ctx.closePath();
            ctx.fill();
        } else {
            // square (default)
            ctx.fillRect(this.x, this.y, this.width, this.height);
        }
        
        // Character details (stick figure style)
        if (this.alive) {
            ctx.fillStyle = '#000';
            
            // Eyes
            const eyeOffset = Math.sin(this.animationFrame) * 2;
            ctx.fillRect(this.x + 8, this.y + 8 + eyeOffset, 4, 4);
            ctx.fillRect(this.x + 18, this.y + 8 + eyeOffset, 4, 4);
            
            // Mouth (changes based on state)
            if (!this.onGround) {
                ctx.fillRect(this.x + 13, this.y + 20, 4, 4);
            } else if (this.velocityX !== 0) {
                ctx.fillRect(this.x + 10, this.y + 20, 10, 2);
            } else {
                ctx.fillRect(this.x + 12, this.y + 20, 6, 2);
            }
            
            // Arms (animated when moving)
            const armSwing = Math.sin(this.animationFrame) * 3;
            ctx.fillRect(this.x + 5, this.y + 12 + armSwing, 2, 8);
            ctx.fillRect(this.x + 23, this.y + 12 - armSwing, 2, 8);
            
            // Legs (animated when moving)
            if (this.onGround && this.velocityX !== 0) {
                const legSwing = Math.sin(this.animationFrame) * 4;
                ctx.fillRect(this.x + 10, this.y + 25, 3, 5 + legSwing);
                ctx.fillRect(this.x + 17, this.y + 25, 3, 5 - legSwing);
            } else {
                ctx.fillRect(this.x + 10, this.y + 25, 3, 5);
                ctx.fillRect(this.x + 17, this.y + 25, 3, 5);
            }
        }
        
        ctx.restore();
    }
}

// ============================================
// PLATFORM CLASS
// ============================================
class Platform {
    constructor(x, y, width, height, type = 'normal') {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.type = type;
        this.active = true;
        this.timer = 0;
        this.fallSpeed = 0;
        this.originalY = y;
    }
    
    onPlayerLand() {
        if (this.type === 'fake') {
            this.timer = 30; // Frames before falling
            // Visual feedback
            createParticleBurst(this.x + this.width / 2, this.y, '#ff6b6b', 5);
            audioManager.playTrapActivate();
        }
    }
    
    update() {
        if (this.type === 'fake' && this.timer > 0) {
            this.timer--;
            if (this.timer === 0) {
                this.fallSpeed = 2;
            }
        }
        
        if (this.fallSpeed > 0) {
            this.y += this.fallSpeed;
            this.fallSpeed += 0.3;
            if (this.y > canvas.height + 100) {
                this.active = false;
            }
        }
        
        if (this.type === 'disappearing') {
            this.timer++;
            if (this.timer > 120) {
                this.active = !this.active;
                this.timer = 0;
            }
        }
    }
    
    draw() {
        if (!this.active && this.type === 'disappearing') {
            // Draw faded when inactive
            ctx.fillStyle = 'rgba(100, 100, 100, 0.3)';
            ctx.fillRect(this.x, this.y, this.width, this.height);
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
            ctx.lineWidth = 2;
            ctx.strokeRect(this.x, this.y, this.width, this.height);
            return;
        }
        
        if (!this.active) return;
        
        let color = '#8b8b8b';
        if (this.type === 'fake') {
            color = this.timer > 0 ? '#ff6b6b' : '#8b8b8b';
        } else if (this.type === 'disappearing') {
            color = '#6b9eff';
        }
        
        // Platform with gradient
        const gradient = ctx.createLinearGradient(this.x, this.y, this.x, this.y + this.height);
        gradient.addColorStop(0, color);
        gradient.addColorStop(1, this.darkenColor(color, 0.3));
        ctx.fillStyle = gradient;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        // Border with glow
        ctx.save();
        ctx.shadowColor = color;
        ctx.shadowBlur = 5;
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x, this.y, this.width, this.height);
        ctx.restore();
    }
    
    darkenColor(color, amount) {
        const hex = color.replace('#', '');
        const r = Math.max(0, parseInt(hex.substr(0, 2), 16) * (1 - amount));
        const g = Math.max(0, parseInt(hex.substr(2, 2), 16) * (1 - amount));
        const b = Math.max(0, parseInt(hex.substr(4, 2), 16) * (1 - amount));
        return `rgb(${r}, ${g}, ${b})`;
    }
}

// ============================================
// TRAP CLASS
// ============================================
class Trap {
    constructor(x, y, width, height, type = 'static') {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.type = type;
        this.active = true;
        this.visible = true;
        this.timer = 0;
        this.direction = 1;
        this.originalX = x;
        this.originalY = y;
        this.moveRange = 100;
        this.activated = false;
    }
    
    update() {
        if (this.type === 'hidden') {
            this.timer++;
            const delay = DIFFICULTIES[gameState.difficulty].hiddenDelay;
            if (this.timer > delay && !this.activated) {
                this.visible = true;
                this.activated = true;
                audioManager.playTrapActivate();
            }
        }
        
        if (this.type === 'moving') {
            const spd = 2 * DIFFICULTIES[gameState.difficulty].trapSpeedMult;
            this.x += spd * this.direction;
            if (Math.abs(this.x - this.originalX) > this.moveRange) {
                this.direction *= -1;
            }
        }
        
        if (this.type === 'movingVertical') {
            const spd = 2 * DIFFICULTIES[gameState.difficulty].trapSpeedMult;
            this.y += spd * this.direction;
            if (Math.abs(this.y - this.originalY) > this.moveRange) {
                this.direction *= -1;
            }
        }
        
        if (this.type === 'memory') {
            // Safe on first pass, deadly after
            if (gameState.player && !this.activated) {
                const dist = Math.abs(gameState.player.x - this.x);
                if (dist < 50) {
                    this.activated = true;
                    this.timer = 120; // Delay before becoming deadly
                }
            }
            if (this.activated && this.timer > 0) {
                this.timer--;
                if (this.timer === 0) {
                    this.visible = true;
                    audioManager.playTrapActivate();
                }
            }
        }
    }
    
    draw() {
        if (!this.visible) return;
        
        // Pulsating glow effect
        const pulseIntensity = Math.sin(Date.now() / 200) * 0.3 + 0.7;
        
        ctx.save();
        ctx.shadowColor = '#ff0044';
        ctx.shadowBlur = 15 * pulseIntensity;
        ctx.fillStyle = '#ff0044';
        ctx.fillRect(this.x, this.y, this.width, this.height);
        ctx.restore();
        
        // Spikes effect with gradient
        const gradient = ctx.createLinearGradient(this.x, this.y, this.x, this.y + this.height);
        gradient.addColorStop(0, '#ff4466');
        gradient.addColorStop(1, '#ff0044');
        ctx.fillStyle = gradient;
        
        for (let i = 0; i < this.width; i += 10) {
            ctx.beginPath();
            ctx.moveTo(this.x + i, this.y + this.height);
            ctx.lineTo(this.x + i + 5, this.y);
            ctx.lineTo(this.x + i + 10, this.y + this.height);
            ctx.fill();
        }
    }
}

// ============================================
// GOAL CLASS
// ============================================
class Goal {
    constructor(x, y, type = 'normal') {
        this.x = x;
        this.y = y;
        this.width = 40;
        this.height = 60;
        this.type = type;
        this.active = true;
        this.originalX = x;
        this.timer = 0;
        this.direction = 1;
    }
    
    update() {
        if (this.type === 'moving') {
            this.timer++;
            if (this.timer > 180) {
                this.x += 3 * this.direction;
                if (Math.abs(this.x - this.originalX) > 150) {
                    this.direction *= -1;
                }
            }
        }
        
        if (this.type === 'fake') {
            // Becomes real after some time
            this.timer++;
            if (this.timer > 120) {
                this.active = true;
            } else {
                this.active = false;
            }
        }
    }
    
    draw() {
        const alpha = this.active ? 1 : 0.3;
        
        // Glow effect
        ctx.save();
        ctx.shadowColor = `rgba(255, 215, 0, ${alpha})`;
        ctx.shadowBlur = 20;
        ctx.fillStyle = `rgba(255, 215, 0, ${alpha})`;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        ctx.restore();
        
        // Door frame with gradient
        const gradient = ctx.createLinearGradient(this.x, this.y, this.x, this.y + this.height);
        gradient.addColorStop(0, `rgba(255, 215, 0, ${alpha})`);
        gradient.addColorStop(1, `rgba(255, 165, 0, ${alpha})`);
        ctx.fillStyle = gradient;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        // Door frame border
        ctx.strokeStyle = `rgba(255, 165, 0, ${alpha})`;
        ctx.lineWidth = 3;
        ctx.strokeRect(this.x, this.y, this.width, this.height);
        
        // Door handle
        ctx.fillStyle = `rgba(139, 69, 19, ${alpha})`;
        ctx.fillRect(this.x + this.width - 10, this.y + this.height / 2 - 5, 5, 10);
    }
}

// ============================================
// CHECKPOINT CLASS
// ============================================
class Checkpoint {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 40;
        this.height = 60;
        this.activated = false;
        this.pulseAnimation = 0;
    }
    
    update() {
        this.pulseAnimation += 0.1;
        
        // Check if player touches checkpoint
        if (gameState.player && !this.activated && gameState.player.checkCollision(this)) {
            this.activate();
        }
    }
    
    activate() {
        this.activated = true;
        gameState.currentCheckpoint = { x: this.x, y: this.y };
        createParticleBurst(this.x + this.width / 2, this.y + this.height / 2, '#00ffff', 15);
        showToast('✓ Checkpoint!', 'success');
    }
    
    draw() {
        const color = this.activated ? '#00ffff' : '#888888';
        const pulse = Math.sin(this.pulseAnimation) * 5;
        
        ctx.save();
        if (this.activated) {
            ctx.shadowColor = '#00ffff';
            ctx.shadowBlur = 15 + pulse;
        }
        
        // Flag pole
        ctx.fillStyle = color;
        ctx.fillRect(this.x + 15, this.y, 5, this.height);
        
        // Flag
        ctx.beginPath();
        ctx.moveTo(this.x + 20, this.y + 10);
        ctx.lineTo(this.x + 35, this.y + 20);
        ctx.lineTo(this.x + 20, this.y + 30);
        ctx.closePath();
        ctx.fill();
        
        ctx.restore();
    }
}

// ============================================
// COLLECTIBLE CLASS
// ============================================
class Collectible {
    constructor(x, y, type = 'coin') {
        this.x = x;
        this.y = y;
        this.width = 20;
        this.height = 20;
        this.type = type;
        this.collected = false;
        this.rotation = 0;
        this.floatOffset = 0;
        this.value = type === 'star' ? 5 : 1;
    }
    
    update() {
        if (this.collected) return;
        
        this.rotation += 0.1;
        this.floatOffset = Math.sin(Date.now() / 500 + this.x) * 5;
        
        // Check if player collects it
        if (gameState.player && gameState.player.checkCollision(this)) {
            this.collect();
        }
    }
    
    collect() {
        this.collected = true;
        gameState.coins += this.value;
        gameState.levelCoins += this.value;
        createParticleBurst(this.x + this.width / 2, this.y + this.height / 2, '#ffd700', 10);
        updateUI();
        saveProgress();
    }
    
    draw() {
        if (this.collected) return;
        
        ctx.save();
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2 + this.floatOffset);
        ctx.rotate(this.rotation);
        
        if (this.type === 'coin') {
            ctx.shadowColor = '#ffd700';
            ctx.shadowBlur = 10;
            ctx.fillStyle = '#ffd700';
            ctx.beginPath();
            ctx.arc(0, 0, 10, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ffed4e';
            ctx.beginPath();
            ctx.arc(0, 0, 7, 0, Math.PI * 2);
            ctx.fill();
        } else {
            ctx.shadowColor = '#00ffff';
            ctx.shadowBlur = 15;
            ctx.fillStyle = '#00ffff';
            // Draw star
            const spikes = 5;
            const outerRadius = 10;
            const innerRadius = 5;
            let rot = Math.PI / 2 * 3;
            const step = Math.PI / spikes;
            
            ctx.beginPath();
            ctx.moveTo(0, -outerRadius);
            for (let i = 0; i < spikes; i++) {
                let x = Math.cos(rot) * outerRadius;
                let y = Math.sin(rot) * outerRadius;
                ctx.lineTo(x, y);
                rot += step;
                
                x = Math.cos(rot) * innerRadius;
                y = Math.sin(rot) * innerRadius;
                ctx.lineTo(x, y);
                rot += step;
            }
            ctx.lineTo(0, -outerRadius);
            ctx.closePath();
            ctx.fill();
        }
        
        ctx.restore();
    }
}

// ============================================
// LEVEL DEFINITIONS
// ============================================
const levels = [
    // Level 1: Introduction
    {
        player: { x: 50, y: 300 },
        platforms: [
            { x: 0, y: 400, width: 200, height: 20, type: 'normal' },
            { x: 250, y: 350, width: 150, height: 20, type: 'normal' },
            { x: 450, y: 300, width: 150, height: 20, type: 'fake' },
            { x: 650, y: 250, width: 150, height: 20, type: 'normal' }
        ],
        traps: [
            { x: 300, y: 330, width: 40, height: 20, type: 'static' }
        ],
        goal: { x: 750, y: 190, type: 'normal' }
    },
    
    // Level 2: Hidden spikes
    {
        player: { x: 50, y: 300 },
        platforms: [
            { x: 0, y: 400, width: 150, height: 20, type: 'normal' },
            { x: 200, y: 350, width: 150, height: 20, type: 'normal' },
            { x: 400, y: 300, width: 150, height: 20, type: 'normal' },
            { x: 600, y: 250, width: 200, height: 20, type: 'normal' }
        ],
        traps: [
            { x: 220, y: 330, width: 40, height: 20, type: 'hidden' },
            { x: 420, y: 280, width: 40, height: 20, type: 'hidden' }
        ],
        goal: { x: 750, y: 190, type: 'normal' }
    },
    
    // Level 3: Moving spikes
    {
        player: { x: 50, y: 350 },
        platforms: [
            { x: 0, y: 420, width: 150, height: 20, type: 'normal' },
            { x: 200, y: 370, width: 250, height: 20, type: 'normal' },
            { x: 500, y: 320, width: 150, height: 20, type: 'normal' },
            { x: 700, y: 270, width: 100, height: 20, type: 'normal' }
        ],
        traps: [
            { x: 250, y: 350, width: 30, height: 20, type: 'moving' },
            { x: 550, y: 300, width: 30, height: 20, type: 'movingVertical' }
        ],
        goal: { x: 730, y: 210, type: 'normal' }
    },
    
    // Level 4: Disappearing platforms
    {
        player: { x: 50, y: 300 },
        platforms: [
            { x: 0, y: 400, width: 150, height: 20, type: 'normal' },
            { x: 200, y: 350, width: 120, height: 20, type: 'disappearing' },
            { x: 370, y: 300, width: 120, height: 20, type: 'disappearing' },
            { x: 540, y: 250, width: 120, height: 20, type: 'disappearing' },
            { x: 700, y: 200, width: 100, height: 20, type: 'normal' }
        ],
        traps: [
            { x: 220, y: 330, width: 30, height: 20, type: 'static' },
            { x: 560, y: 230, width: 30, height: 20, type: 'static' }
        ],
        goal: { x: 730, y: 140, type: 'normal' }
    },
    
    // Level 5: Memory trap + Moving goal
    {
        player: { x: 50, y: 350 },
        platforms: [
            { x: 0, y: 420, width: 150, height: 20, type: 'normal' },
            { x: 200, y: 370, width: 150, height: 20, type: 'normal' },
            { x: 400, y: 320, width: 150, height: 20, type: 'fake' },
            { x: 400, y: 270, width: 150, height: 20, type: 'normal' },
            { x: 600, y: 220, width: 200, height: 20, type: 'normal' }
        ],
        traps: [
            { x: 220, y: 350, width: 40, height: 20, type: 'memory' },
            { x: 420, y: 250, width: 40, height: 20, type: 'moving' }
        ],
        goal: { x: 730, y: 160, type: 'moving' }
    },
    
    // Level 6: Checkpoint Introduction
    {
        player: { x: 50, y: 300 },
        platforms: [
            { x: 0, y: 400, width: 150, height: 20, type: 'normal' },
            { x: 200, y: 350, width: 150, height: 20, type: 'normal' },
            { x: 400, y: 300, width: 150, height: 20, type: 'fake' },
            { x: 600, y: 250, width: 150, height: 20, type: 'normal' }
        ],
        traps: [
            { x: 220, y: 330, width: 40, height: 20, type: 'static' },
            { x: 420, y: 280, width: 40, height: 20, type: 'moving' },
            { x: 620, y: 230, width: 40, height: 20, type: 'hidden' }
        ],
        checkpoints: [
            { x: 380, y: 240 }
        ],
        collectibles: [
            { x: 100, y: 360, type: 'coin' },
            { x: 250, y: 310, type: 'coin' },
            { x: 450, y: 260, type: 'coin' },
            { x: 650, y: 210, type: 'star' }
        ],
        goal: { x: 730, y: 190, type: 'normal' }
    },
    
    // Level 7: Coin Collection Challenge
    {
        player: { x: 50, y: 350 },
        platforms: [
            { x: 0, y: 420, width: 150, height: 20, type: 'normal' },
            { x: 200, y: 370, width: 120, height: 20, type: 'disappearing' },
            { x: 370, y: 320, width: 120, height: 20, type: 'disappearing' },
            { x: 540, y: 270, width: 120, height: 20, type: 'normal' },
            { x: 700, y: 220, width: 100, height: 20, type: 'normal' }
        ],
        traps: [
            { x: 220, y: 350, width: 30, height: 20, type: 'hidden' },
            { x: 390, y: 300, width: 30, height: 20, type: 'hidden' },
            { x: 560, y: 250, width: 30, height: 20, type: 'moving' }
        ],
        collectibles: [
            { x: 100, y: 380, type: 'coin' },
            { x: 250, y: 330, type: 'coin' },
            { x: 420, y: 280, type: 'coin' },
            { x: 590, y: 230, type: 'coin' },
            { x: 730, y: 180, type: 'star' }
        ],
        checkpoints: [
            { x: 520, y: 210 }
        ],
        goal: { x: 730, y: 160, type: 'normal' }
    },
    
    // Level 8: Ultimate Challenge
    {
        player: { x: 50, y: 350 },
        platforms: [
            { x: 0, y: 420, width: 120, height: 20, type: 'normal' },
            { x: 170, y: 370, width: 100, height: 20, type: 'fake' },
            { x: 170, y: 320, width: 100, height: 20, type: 'normal' },
            { x: 320, y: 270, width: 100, height: 20, type: 'disappearing' },
            { x: 470, y: 320, width: 100, height: 20, type: 'disappearing' },
            { x: 620, y: 270, width: 100, height: 20, type: 'normal' },
            { x: 720, y: 220, width: 80, height: 20, type: 'normal' }
        ],
        traps: [
            { x: 190, y: 300, width: 30, height: 20, type: 'memory' },
            { x: 340, y: 250, width: 30, height: 20, type: 'moving' },
            { x: 490, y: 300, width: 30, height: 20, type: 'movingVertical' },
            { x: 640, y: 250, width: 30, height: 20, type: 'hidden' }
        ],
        collectibles: [
            { x: 80, y: 380, type: 'coin' },
            { x: 200, y: 280, type: 'coin' },
            { x: 350, y: 230, type: 'coin' },
            { x: 500, y: 280, type: 'coin' },
            { x: 650, y: 230, type: 'coin' },
            { x: 750, y: 180, type: 'star' }
        ],
        checkpoints: [
            { x: 300, y: 210 },
            { x: 600, y: 210 }
        ],
        goal: { x: 750, y: 160, type: 'normal' }
    }
];

// ============================================
// LEVEL MANAGEMENT
// ============================================
function loadLevel(levelIndex) {
    if (levelIndex >= levels.length) {
        // Game completed
        showVictoryModal();
        return;
    }
    
    const level = levels[levelIndex];
    gameState.currentLevel = levelIndex;
    gameState.levelStartTime = Date.now();
    gameState.levelCoins = 0;
    gameState.currentCheckpoint = null;
    // DON'T reset lives when loading a new level - lives persist!
    
    // Create player
    gameState.player = new Player(level.player.x, level.player.y);
    
    // Create platforms
    gameState.platforms = level.platforms.map(p => 
        new Platform(p.x, p.y, p.width, p.height, p.type)
    );
    
    // Create traps
    gameState.traps = level.traps.map(t => 
        new Trap(t.x, t.y, t.width, t.height, t.type)
    );
    
    // Create goal
    gameState.goal = new Goal(level.goal.x, level.goal.y, level.goal.type);
    
    // Create checkpoints
    gameState.checkpoints = level.checkpoints ? level.checkpoints.map(c => 
        new Checkpoint(c.x, c.y)
    ) : [];
    
    // Create collectibles
    gameState.collectibles = level.collectibles ? level.collectibles.map(c => 
        new Collectible(c.x, c.y, c.type)
    ) : [];
    
    updateUI();
}

function restartLevel() {
    // If checkpoint exists, respawn there
    if (gameState.currentCheckpoint) {
        gameState.player = new Player(
            gameState.currentCheckpoint.x,
            gameState.currentCheckpoint.y - 50
        );
        gameState.player.alive = true;
    } else {
        loadLevel(gameState.currentLevel);
    }
}

function nextLevel() {
    // Level complete particle effect
    if (gameState.player) {
        createParticleBurst(
            gameState.player.x + gameState.player.width / 2,
            gameState.player.y + gameState.player.height / 2,
            '#ffd700',
            30
        );
    }
    audioManager.playLevelComplete();
    
    // Calculate time taken
    const timeTaken = Math.floor((Date.now() - gameState.levelStartTime) / 1000);
    
    setTimeout(() => {
        showLevelCompleteModal(timeTaken);
    }, 300);
}

function updateUI() {
    const levelEl = document.getElementById('levelDisplay');
    const deathEl = document.getElementById('deathCounter');
    const coinEl = document.getElementById('coinDisplay');
    const livesContainer = document.getElementById('livesContainer');
    const diffEl = document.getElementById('diffDisplay');
    
    // Update values
    levelEl.textContent = gameState.currentLevel + 1;
    deathEl.textContent = gameState.deaths;
    coinEl.textContent = gameState.coins;
    if (diffEl) diffEl.textContent = DIFFICULTIES[gameState.difficulty].label;
    
    // Update lives display
    livesContainer.innerHTML = '';
    for (let i = 0; i < gameState.maxLives; i++) {
        const heart = document.createElement('span');
        heart.className = 'heart';
        if (i < gameState.lives) {
            heart.classList.add('active');
            heart.textContent = '❤️';
        } else {
            heart.classList.add('lost');
            heart.textContent = '🖤';
        }
        livesContainer.appendChild(heart);
    }
    
    // Add animation class
    levelEl.parentElement.classList.add('updated');
    deathEl.parentElement.classList.add('updated');
    if (coinEl) coinEl.parentElement.classList.add('updated');
    
    // Remove animation class after animation completes
    setTimeout(() => {
        levelEl.parentElement.classList.remove('updated');
        deathEl.parentElement.classList.remove('updated');
        if (coinEl) coinEl.parentElement.classList.remove('updated');
    }, 500);
}

// ============================================
// MODAL MANAGEMENT
// ============================================
function showLevelCompleteModal(timeTaken) {
    gameState.gamePaused = true;
    const modal = document.getElementById('modal');
    const modalTitle = document.getElementById('modalTitle');
    const modalText = document.getElementById('modalText');
    const modalButtons = document.querySelector('.modal-buttons');
    
    modalTitle.textContent = '🎉 LEVEL COMPLETE!';
    modalText.innerHTML = `
        <div class="modal-stats">
            <div class="stat-row">
                <span class="stat-icon">⏱️</span>
                <span>Time: ${timeTaken}s</span>
            </div>
            <div class="stat-row">
                <span class="stat-icon">💀</span>
                <span>Deaths: ${gameState.deaths}</span>
            </div>
            <div class="stat-row">
                <span class="stat-icon">❤️</span>
                <span>Lives Remaining: ${gameState.lives}</span>
            </div>
        </div>
    `;
    
    modalButtons.innerHTML = `
        <button class="menu-btn" id="nextLevelBtn">Next Level</button>
        <button class="menu-btn menu-btn-secondary" id="backToMenuBtn">Main Menu</button>
    `;
    
    modal.classList.add('active');
    
    // Add event listeners
    document.getElementById('nextLevelBtn').addEventListener('click', () => {
        modal.classList.remove('active');
        gameState.gamePaused = false;
        gameState.lives = gameState.maxLives; // Reset lives on each new level
        saveProgress(); // save coins + level reached
        updateUI();
        loadLevel(gameState.currentLevel + 1);
    });
    
    document.getElementById('backToMenuBtn').addEventListener('click', () => {
        modal.classList.remove('active');
        showHomepage();
        audioManager.stopBackgroundMusic();
        gameState.currentLevel = 0;
        gameState.deaths = 0;
        gameState.lives = gameState.maxLives;
        updateUI();
    });
}

function showGameOverModal() {
    gameState.gamePaused = true;
    const modal = document.getElementById('modal');
    const modalTitle = document.getElementById('modalTitle');
    const modalText = document.getElementById('modalText');
    const modalButtons = document.querySelector('.modal-buttons');

    const hasRetries = gameState.retries > 0;

    modalTitle.textContent = '💀 OUT OF LIVES!';
    modalText.innerHTML = `
        <div class="modal-stats">
            <div class="stat-row">
                <span class="stat-icon">🎯</span>
                <span>Level: ${gameState.currentLevel + 1}</span>
            </div>
            <div class="stat-row">
                <span class="stat-icon">💀</span>
                <span>Total Deaths: ${gameState.deaths}</span>
            </div>
            <div class="modal-message">
                ${hasRetries
                    ? `Retries left: ${gameState.retries} — restart this level with full lives!`
                    : 'No retries left! Restarting from Level 1...'}
            </div>
        </div>
    `;

    if (hasRetries) {
        modalButtons.innerHTML = `
            <button class="menu-btn" id="retryLevelBtn">Retry (${gameState.retries} left)</button>
            <button class="menu-btn menu-btn-secondary" id="quitToMenuBtn">Main Menu</button>
        `;
        modal.classList.add('active');

        document.getElementById('retryLevelBtn').addEventListener('click', () => {
            modal.classList.remove('active');
            gameState.gamePaused = false;
            gameState.retries--;
            gameState.lives = gameState.maxLives;
            loadLevel(gameState.currentLevel);
        });
    } else {
        // No retries left — show message then auto-reset to level 1
        modalButtons.innerHTML = `
            <button class="menu-btn" id="restartFromOneBtn">Back to Level 1</button>
            <button class="menu-btn menu-btn-secondary" id="quitToMenuBtn">Main Menu</button>
        `;
        modal.classList.add('active');

        document.getElementById('restartFromOneBtn').addEventListener('click', () => {
            modal.classList.remove('active');
            gameState.gamePaused = false;
            gameState.retries = 2;
            gameState.lives = gameState.maxLives;
            gameState.deaths = 0;
            gameState.currentLevel = 0;
            loadLevel(0);
        });
    }

    document.getElementById('quitToMenuBtn').addEventListener('click', () => {
        modal.classList.remove('active');
        showHomepage();
        audioManager.stopBackgroundMusic();
        gameState.currentLevel = 0;
        gameState.deaths = 0;
        gameState.lives = gameState.maxLives;
        gameState.retries = 2;
        updateUI();
    });
}

function showVictoryModal() {
    gameState.gamePaused = true;
    const modal = document.getElementById('modal');
    const modalTitle = document.getElementById('modalTitle');
    const modalText = document.getElementById('modalText');
    const modalButtons = document.querySelector('.modal-buttons');
    
    modalTitle.textContent = '🏆 GAME COMPLETE!';
    modalText.innerHTML = `
        <div class="modal-stats">
            <div class="victory-message">
                Congratulations! You've conquered all levels!
            </div>
            <div class="stat-row">
                <span class="stat-icon">💀</span>
                <span>Total Deaths: ${gameState.deaths}</span>
            </div>
            <div class="stat-row">
                <span class="stat-icon">🎯</span>
                <span>Levels Completed: ${levels.length}</span>
            </div>
        </div>
    `;
    
    modalButtons.innerHTML = `
        <button class="menu-btn" id="playAgainBtn">Play Again</button>
        <button class="menu-btn menu-btn-secondary" id="exitToMenuBtn">Main Menu</button>
    `;
    
    modal.classList.add('active');
    
    // Add event listeners
    document.getElementById('playAgainBtn').addEventListener('click', () => {
        modal.classList.remove('active');
        gameState.gamePaused = false;
        gameState.currentLevel = 0;
        gameState.deaths = 0;
        gameState.lives = gameState.maxLives;
        loadLevel(0);
    });
    
    document.getElementById('exitToMenuBtn').addEventListener('click', () => {
        modal.classList.remove('active');
        showHomepage();
        audioManager.stopBackgroundMusic();
        gameState.currentLevel = 0;
        gameState.deaths = 0;
        gameState.lives = gameState.maxLives;
        updateUI();
    });
}

// ============================================
// TOAST NOTIFICATIONS
// ============================================
function showToast(message, type = 'default') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = 'toast show';
    
    if (type === 'success') {
        toast.classList.add('success');
    } else if (type === 'warning') {
        toast.classList.add('warning');
    }
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 2500);
}

// ============================================
// MENU & UI MANAGEMENT
// ============================================
function showHomepage() {
    homepage.classList.remove('hidden');
    gameContainer.classList.remove('active');
    modal.classList.remove('active');
    gameState.gameStarted = false;
    gameState.gamePaused = false;
}

function startGame(difficulty = 'medium') {
    gameState.difficulty = difficulty;
    gameState.maxLives = DIFFICULTIES[difficulty].lives;
    homepage.classList.add('hidden');
    gameContainer.classList.add('active');
    gameState.gameStarted = true;
    gameState.gamePaused = false;
    gameState.lives = gameState.maxLives;
    gameState.deaths = 0;
    gameState.retries = 2;
    // Restore saved coins and resume from last saved level for this difficulty
    const saved = JSON.parse(localStorage.getItem('trapventure') || '{}');
    gameState.coins = saved.coins || 0;
    const resumeLevel = (saved.bestLevels && saved.bestLevels[difficulty]) || 0;
    gameState.currentLevel = resumeLevel;
    audioManager.startBackgroundMusic();
    updateUI();
    loadLevel(resumeLevel);
}

function pauseGame() {
    gameState.gamePaused = true;
    modal.classList.add('active');
    document.getElementById('modalTitle').textContent = 'PAUSED';
    document.getElementById('modalText').innerHTML = 
        'Desktop: Arrow Keys/WASD to move<br>Space/W/Up to jump | R to restart';
}

function resumeGame() {
    gameState.gamePaused = false;
    modal.classList.remove('active');
}

function showControls() {
    modal.classList.add('active');
    document.getElementById('modalTitle').textContent = 'CONTROLS';
    document.getElementById('modalText').innerHTML = 
        '<strong>Desktop:</strong><br>' +
        'Arrow Keys / WASD - Move<br>' +
        'Space / W / Up Arrow - Jump<br>' +
        'R - Restart Level<br><br>' +
        '<strong>Mobile:</strong><br>' +
        'Touch buttons to move and jump';
}

// Button event listeners
playBtn.addEventListener('click', () => {
    document.getElementById('difficultyScreen').classList.remove('hidden');
});

document.getElementById('easyBtn').addEventListener('click', () => {
    document.getElementById('difficultyScreen').classList.add('hidden');
    startGame('easy');
});
document.getElementById('mediumBtn').addEventListener('click', () => {
    document.getElementById('difficultyScreen').classList.add('hidden');
    startGame('medium');
});
document.getElementById('hardBtn').addEventListener('click', () => {
    document.getElementById('difficultyScreen').classList.add('hidden');
    startGame('hard');
});
document.getElementById('diffBackBtn').addEventListener('click', () => {
    document.getElementById('difficultyScreen').classList.add('hidden');
});

controlsBtn.addEventListener('click', showControls);
pauseBtn.addEventListener('click', pauseGame);
resumeBtn.addEventListener('click', resumeGame);
mainMenuBtn.addEventListener('click', () => {
    showHomepage();
    audioManager.stopBackgroundMusic();
    gameState.currentLevel = 0;
    gameState.deaths = 0;
    updateUI();
});
musicBtn.addEventListener('click', () => {
    const enabled = audioManager.toggleMusic();
    musicBtn.textContent = enabled ? '🔊' : '🔇';
});

// ============================================
// INPUT HANDLING
// ============================================

// Keyboard
window.addEventListener('keydown', (e) => {
    if (!gameState.gameStarted || gameState.gamePaused) {
        if (e.key === 'Escape' && gameState.gameStarted) {
            if (gameState.gamePaused) {
                resumeGame();
            } else {
                pauseGame();
            }
        }
        return;
    }
    
    gameState.keys[e.key] = true;
    
    if ((e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w') && gameState.player) {
        e.preventDefault();
        gameState.player.jump();
    }
    
    if (e.key === 'r' || e.key === 'R') {
        restartLevel();
    }
    
    if (e.key === 'Escape') {
        pauseGame();
    }
});

window.addEventListener('keyup', (e) => {
    gameState.keys[e.key] = false;
});

// Touch controls
const leftBtn = document.getElementById('leftBtn');
const rightBtn = document.getElementById('rightBtn');
const jumpBtn = document.getElementById('jumpBtn');
const restartBtn = document.getElementById('restartBtn');

function setupTouchButton(button, action) {
    button.addEventListener('touchstart', (e) => {
        e.preventDefault();
        action(true);
    });
    
    button.addEventListener('touchend', (e) => {
        e.preventDefault();
        action(false);
    });
    
    button.addEventListener('touchcancel', (e) => {
        e.preventDefault();
        action(false);
    });
}

setupTouchButton(leftBtn, (pressed) => {
    gameState.touchInput.left = pressed;
});

setupTouchButton(rightBtn, (pressed) => {
    gameState.touchInput.right = pressed;
});

setupTouchButton(jumpBtn, (pressed) => {
    if (pressed && gameState.player) {
        gameState.player.jump();
    }
});

restartBtn.addEventListener('click', () => {
    restartLevel();
});

// ============================================
// GAME LOOP
// ============================================
function update() {
    if (!gameState.gameStarted || gameState.gamePaused) return;
    
    // Update player
    if (gameState.player) {
        gameState.player.update();
    }
    
    // Update platforms
    gameState.platforms.forEach(platform => platform.update());
    
    // Update traps
    gameState.traps.forEach(trap => trap.update());
    
    // Update goal
    if (gameState.goal) {
        gameState.goal.update();
    }
    
    // Update checkpoints
    gameState.checkpoints.forEach(checkpoint => checkpoint.update());
    
    // Update collectibles
    gameState.collectibles.forEach(collectible => collectible.update());
    
    // Update particles
    gameState.particles = gameState.particles.filter(particle => {
        particle.update();
        return particle.life > 0;
    });
    
    // Camera shake decay
    if (gameState.cameraShake > 0) {
        gameState.cameraShake--;
    }
    
    // Screen flash decay
    if (gameState.screenFlash > 0) {
        gameState.screenFlash--;
    }
    
    // Parallax background
    gameState.backgroundOffset += 0.5;
    if (gameState.backgroundOffset > 100) gameState.backgroundOffset = 0;
}

function draw() {
    // Clear canvas with animated gradient background
    const time = Date.now() / 1000;
    const bgGradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    bgGradient.addColorStop(0, '#0a0a0f');
    bgGradient.addColorStop(0.3 + Math.sin(time * 0.5) * 0.1, '#16213e');
    bgGradient.addColorStop(0.7 + Math.cos(time * 0.3) * 0.1, '#0f3460');
    bgGradient.addColorStop(1, '#1a0a2e');
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Parallax layers
    ctx.save();
    ctx.globalAlpha = 0.1;
    ctx.strokeStyle = '#e94560';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
        const offset = (gameState.backgroundOffset + i * 20) % 100;
        ctx.beginPath();
        ctx.moveTo(0, canvas.height * 0.3 + offset + i * 30);
        for (let x = 0; x < canvas.width; x += 50) {
            ctx.lineTo(x, canvas.height * 0.3 + offset + i * 30 + Math.sin(x * 0.02 + time + i) * 20);
        }
        ctx.stroke();
    }
    ctx.restore();
    
    // Subtle grid pattern
    ctx.strokeStyle = 'rgba(233, 69, 96, 0.05)';
    ctx.lineWidth = 1;
    for (let x = 0; x < canvas.width; x += 50) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += 50) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }
    
    // Apply camera shake
    ctx.save();
    if (gameState.cameraShake > 0) {
        const shakeX = (Math.random() - 0.5) * gameState.cameraShake;
        const shakeY = (Math.random() - 0.5) * gameState.cameraShake;
        ctx.translate(shakeX, shakeY);
    }
    
    // Draw platforms
    gameState.platforms.forEach(platform => platform.draw());
    
    // Draw traps
    gameState.traps.forEach(trap => trap.draw());
    
    // Draw checkpoints
    gameState.checkpoints.forEach(checkpoint => checkpoint.draw());
    
    // Draw collectibles
    gameState.collectibles.forEach(collectible => collectible.draw());
    
    // Draw goal
    if (gameState.goal) {
        gameState.goal.draw();
    }
    
    // Draw player
    if (gameState.player) {
        gameState.player.draw();
    }
    
    // Draw particles
    gameState.particles.forEach(particle => particle.draw());
    
    ctx.restore();
    
    // Screen flash effect (on death)
    if (gameState.screenFlash > 0) {
        ctx.save();
        ctx.globalAlpha = gameState.screenFlash / 15;
        ctx.fillStyle = '#ff0044';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.restore();
    }
    
    // Draw instructions (desktop only)
    if (!('ontouchstart' in window) && gameState.gameStarted) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.font = '14px Rajdhani';
        ctx.textAlign = 'center';
        ctx.fillText('Arrow Keys / WASD to Move | Space to Jump | R to Restart | ESC to Pause', canvas.width / 2, canvas.height - 10);
    }
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

// ============================================
// CHARACTER CUSTOMIZATION / SKIN SHOP
// ============================================

// All skins definition
const SKINS = [
    // --- FREE ---
    { id: 'default',   label: 'Classic',   color: '#00ff88', shape: 'square',   price: 0,   emoji: null },
    { id: 'redbox',    label: 'Danger',    color: '#e94560', shape: 'square',   price: 0,   emoji: null },
    { id: 'blueball',  label: 'Orb',       color: '#6b9eff', shape: 'circle',   price: 0,   emoji: null },
    // --- PREMIUM ---
    { id: 'gold',      label: 'Gold',      color: '#ffd700', shape: 'square',   price: 10,  emoji: '✨' },
    { id: 'pink',      label: 'Bubblegum', color: '#ff6bff', shape: 'circle',   price: 15,  emoji: '🌸' },
    { id: 'fire',      label: 'Fire',      color: '#ff9f43', shape: 'triangle', price: 20,  emoji: '🔥' },
    { id: 'ice',       label: 'Ice',       color: '#00ffff', shape: 'circle',   price: 25,  emoji: '❄️' },
    { id: 'ghost',     label: 'Ghost',     color: '#ffffff', shape: 'circle',   price: 30,  emoji: '👻' },
    { id: 'shadow',    label: 'Shadow',    color: '#9b59b6', shape: 'square',   price: 40,  emoji: '🌑' },
    { id: 'blade',     label: 'Blade',     color: '#e74c3c', shape: 'triangle', price: 50,  emoji: '⚔️' },
];

// Owned skins (free ones start owned)
let ownedSkins = new Set(['default', 'redbox', 'blueball']);
let selectedSkinId = 'default';

// ============================================
// SAVE / LOAD PROGRESS (localStorage)
// ============================================
function saveProgress() {
    const existing = JSON.parse(localStorage.getItem('trapventure') || '{}');
    const bestLevels = existing.bestLevels || {};
    // update best level for current difficulty
    const diff = gameState.difficulty;
    if (diff && (bestLevels[diff] === undefined || gameState.currentLevel > bestLevels[diff])) {
        bestLevels[diff] = gameState.currentLevel;
    }
    const data = {
        coins: gameState.coins,
        ownedSkins: [...ownedSkins],
        selectedSkinId,
        playerColor: gameState.playerColor,
        playerShape: gameState.playerShape,
        bestLevels
    };
    localStorage.setItem('trapventure', JSON.stringify(data));
}

function loadProgress() {
    try {
        const raw = localStorage.getItem('trapventure');
        if (!raw) return;
        const data = JSON.parse(raw);
        if (data.coins != null)      gameState.coins = data.coins;
        if (data.ownedSkins)         ownedSkins = new Set(data.ownedSkins);
        if (data.selectedSkinId)     selectedSkinId = data.selectedSkinId;
        if (data.playerColor)        gameState.playerColor = data.playerColor;
        if (data.playerShape)        gameState.playerShape = data.playerShape;
        // store bestLevels on gameProgress so startGame can use it
        if (data.bestLevels)         gameProgress.bestLevels = data.bestLevels;
    } catch(e) {}
}

// Load on startup
loadProgress();

function drawSkinCanvas(canvas, skin) {
    const c = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    c.clearRect(0, 0, w, h);
    const s = 28, ox = (w - s) / 2, oy = (h - s) / 2;
    c.save();
    c.shadowColor = skin.color;
    c.shadowBlur = 10;
    c.fillStyle = skin.color;
    if (skin.shape === 'circle') {
        c.beginPath();
        c.arc(w / 2, h / 2, s / 2, 0, Math.PI * 2);
        c.fill();
    } else if (skin.shape === 'triangle') {
        c.beginPath();
        c.moveTo(w / 2, oy);
        c.lineTo(ox + s, oy + s);
        c.lineTo(ox, oy + s);
        c.closePath();
        c.fill();
    } else {
        c.fillRect(ox, oy, s, s);
    }
    // Eyes
    c.fillStyle = 'rgba(0,0,0,0.7)';
    c.fillRect(ox + 7, oy + 7, 4, 4);
    c.fillRect(ox + 17, oy + 7, 4, 4);
    c.restore();
}

function buildSkinShop() {
    const freeGrid  = document.getElementById('freeSkinGrid');
    const paidGrid  = document.getElementById('paidSkinGrid');
    freeGrid.innerHTML = '';
    paidGrid.innerHTML = '';

    SKINS.forEach(skin => {
        const owned   = ownedSkins.has(skin.id);
        const isFree  = skin.price === 0;
        const isSelected = skin.id === selectedSkinId;

        const card = document.createElement('div');
        card.className = 'skin-card' + (isSelected ? ' selected' : '') + (!owned ? ' locked' : '');
        card.dataset.id = skin.id;

        // Preview canvas
        const preview = document.createElement('div');
        preview.className = 'skin-preview';
        const cvs = document.createElement('canvas');
        cvs.className = 'skin-canvas';
        cvs.width = 44; cvs.height = 44;
        drawSkinCanvas(cvs, skin);
        preview.appendChild(cvs);

        // Lock icon for unowned paid skins
        if (!owned) {
            const lock = document.createElement('span');
            lock.className = 'lock-icon';
            lock.textContent = '🔒';
            preview.appendChild(lock);
        }

        // Emoji badge for premium
        if (skin.emoji && owned) {
            const badge = document.createElement('span');
            badge.style.cssText = 'position:absolute;top:2px;right:4px;font-size:12px;';
            badge.textContent = skin.emoji;
            preview.appendChild(badge);
        }

        card.appendChild(preview);

        // Label
        const label = document.createElement('div');
        label.className = 'skin-label';
        label.textContent = skin.label;
        card.appendChild(label);

        // Price / owned tag
        const priceEl = document.createElement('div');
        priceEl.className = 'skin-price' + (owned ? ' owned' : '');
        if (isFree) {
            priceEl.textContent = owned ? '✓ Free' : 'Free';
        } else {
            priceEl.innerHTML = owned ? '✓ Owned' : `🪙 ${skin.price}`;
        }
        card.appendChild(priceEl);

        card.addEventListener('click', () => {
            if (owned) {
                selectedSkinId = skin.id;
                gameState.playerColor = skin.color;
                gameState.playerShape = skin.shape;
                saveProgress();
                buildSkinShop();
            } else {
                // Try to buy
                if (gameState.coins >= skin.price) {
                    gameState.coins -= skin.price;
                    ownedSkins.add(skin.id);
                    selectedSkinId = skin.id;
                    gameState.playerColor = skin.color;
                    gameState.playerShape = skin.shape;
                    saveProgress();
                    updateUI();
                    buildSkinShop();
                    showToast(`${skin.emoji || '✨'} ${skin.label} unlocked!`, 'success');
                } else {
                    showToast(`Need ${skin.price - gameState.coins} more coins!`, 'warning');
                }
            }
        });

        (isFree ? freeGrid : paidGrid).appendChild(card);
    });

    // Update coin display in shop
    const shopCoins = document.getElementById('shopCoinCount');
    if (shopCoins) shopCoins.textContent = gameState.coins;
}

const customizeBtn  = document.getElementById('customizeBtn');
const customizeScreen = document.getElementById('customizeScreen');
const saveCosmeticBtn = document.getElementById('saveCosmeticBtn');

customizeBtn.addEventListener('click', () => {
    buildSkinShop();
    customizeScreen.classList.remove('hidden');
});

saveCosmeticBtn.addEventListener('click', () => {
    customizeScreen.classList.add('hidden');
});

// ============================================
// START GAME
// ============================================

// Ensure homepage is visible on load
showHomepage();

// Start the game loop
gameLoop();
