// ============================================
// TRAPVENTURE ENHANCED - New Classes & Features
// Add these to your existing game.js
// ============================================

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
        audioManager.playCheckpoint();
        showToast('✓ Checkpoint Activated!', 'success');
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
// COLLECTIBLE CLASS (Coins/Stars)
// ============================================
class Collectible {
    constructor(x, y, type = 'coin') {
        this.x = x;
        this.y = y;
        this.width = 20;
        this.height = 20;
        this.type = type; // 'coin' or 'star'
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
        gameProgress.totalCoins += this.value;
        createParticleBurst(this.x + this.width / 2, this.y + this.height / 2, '#ffd700', 10);
        audioManager.playCoinCollect();
        updateUI();
    }
    
    draw() {
        if (this.collected) return;
        
        ctx.save();
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2 + this.floatOffset);
        ctx.rotate(this.rotation);
        
        if (this.type === 'coin') {
            // Draw coin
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
            // Draw star
            ctx.shadowColor = '#00ffff';
            ctx.shadowBlur = 15;
            ctx.fillStyle = '#00ffff';
            this.drawStar(0, 0, 5, 10, 5);
        }
        
        ctx.restore();
    }
    
    drawStar(cx, cy, spikes, outerRadius, innerRadius) {
        let rot = Math.PI / 2 * 3;
        let x = cx;
        let y = cy;
        const step = Math.PI / spikes;
        
        ctx.beginPath();
        ctx.moveTo(cx, cy - outerRadius);
        for (let i = 0; i < spikes; i++) {
            x = cx + Math.cos(rot) * outerRadius;
            y = cy + Math.sin(rot) * outerRadius;
            ctx.lineTo(x, y);
            rot += step;
            
            x = cx + Math.cos(rot) * innerRadius;
            y = cy + Math.sin(rot) * innerRadius;
            ctx.lineTo(x, y);
            rot += step;
        }
        ctx.lineTo(cx, cy - outerRadius);
        ctx.closePath();
        ctx.fill();
    }
}

// ============================================
// MOVING PLATFORM CLASS
// ============================================
class MovingPlatform extends Platform {
    constructor(x, y, width, height, moveType = 'horizontal', range = 100, speed = 2) {
        super(x, y, width, height, 'normal');
        this.originalX = x;
        this.originalY = y;
        this.moveType = moveType; // 'horizontal', 'vertical', 'circular'
        this.range = range;
        this.speed = speed;
        this.direction = 1;
        this.angle = 0;
    }
    
    update() {
        if (this.moveType === 'horizontal') {
            this.x += this.speed * this.direction;
            if (Math.abs(this.x - this.originalX) > this.range) {
                this.direction *= -1;
            }
        } else if (this.moveType === 'vertical') {
            this.y += this.speed * this.direction;
            if (Math.abs(this.y - this.originalY) > this.range) {
                this.direction *= -1;
            }
        } else if (this.moveType === 'circular') {
            this.angle += 0.02;
            this.x = this.originalX + Math.cos(this.angle) * this.range;
            this.y = this.originalY + Math.sin(this.angle) * this.range;
        }
        
        // Move player with platform if standing on it
        if (gameState.player && gameState.player.onGround) {
            const wasOnPlatform = gameState.player.checkCollision(this);
            if (wasOnPlatform) {
                if (this.moveType === 'horizontal') {
                    gameState.player.x += this.speed * this.direction;
                } else if (this.moveType === 'vertical') {
                    gameState.player.y += this.speed * this.direction;
                }
            }
        }
    }
    
    draw() {
        // Draw with motion indicator
        ctx.save();
        ctx.shadowColor = '#6b9eff';
        ctx.shadowBlur = 10;
        
        const gradient = ctx.createLinearGradient(this.x, this.y, this.x, this.y + this.height);
        gradient.addColorStop(0, '#6b9eff');
        gradient.addColorStop(1, '#4a7fd9');
        ctx.fillStyle = gradient;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x, this.y, this.width, this.height);
        ctx.restore();
    }
}

// Add these new levels to your levels array
const newLevels = [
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
            { x: 620, y: 230, width: 40, height: 20, type: 'moving' }
        ],
        checkpoints: [
            { x: 380, y: 240 }
        ],
        collectibles: [
            { x: 100, y: 360, type: 'coin' },
            { x: 250, y: 310, type: 'coin' },
            { x: 650, y: 210, type: 'star' }
        ],
        goal: { x: 730, y: 190, type: 'normal' }
    },
    
    // Level 7: Moving Platforms
    {
        player: { x: 50, y: 350 },
        platforms: [
            { x: 0, y: 420, width: 150, height: 20, type: 'normal' },
            { x: 700, y: 250, width: 100, height: 20, type: 'normal' }
        ],
        movingPlatforms: [
            { x: 200, y: 370, width: 100, height: 15, moveType: 'horizontal', range: 150, speed: 2 },
            { x: 450, y: 320, width: 100, height: 15, moveType: 'vertical', range: 100, speed: 1.5 }
        ],
        traps: [
            { x: 300, y: 400, width: 100, height: 20, type: 'static' },
            { x: 500, y: 350, width: 40, height: 20, type: 'moving' }
        ],
        collectibles: [
            { x: 250, y: 330, type: 'coin' },
            { x: 500, y: 280, type: 'coin' },
            { x: 730, y: 210, type: 'star' }
        ],
        checkpoints: [
            { x: 430, y: 260 }
        ],
        goal: { x: 730, y: 190, type: 'normal' }
    },
    
    // Level 8: Coin Collection Challenge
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
    }
];

// Enhanced audio manager methods
AudioManager.prototype.playCheckpoint = function() {
    if (!this.sfxEnabled) return;
    this.init();
    const notes = [440, 554.37, 659.25]; // A, C#, E
    notes.forEach((freq, i) => {
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.2, this.audioContext.currentTime + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + i * 0.08 + 0.2);
        osc.start(this.audioContext.currentTime + i * 0.08);
        osc.stop(this.audioContext.currentTime + i * 0.08 + 0.2);
    });
};

AudioManager.prototype.playCoinCollect = function() {
    if (!this.sfxEnabled) return;
    this.init();
    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.frequency.setValueAtTime(800, this.audioContext.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1200, this.audioContext.currentTime + 0.1);
    gain.gain.setValueAtTime(0.3, this.audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1);
    osc.start();
    osc.stop(this.audioContext.currentTime + 0.1);
};
