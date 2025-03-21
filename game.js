import { GAME_CONFIG } from './config.js';
import { Bird, MotherBird, FollowBird } from './birds.js';
import { GameObject, Egg, Obstacle, PowerUp } from './gameObjects.js';
import { UI } from './ui.js';

class ClusterflockGame {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        
        this.ui = new UI();
        
        this.gameActive = false;
        this.gameOver = false;
        this.score = 0;
        this.level = 1;
        this.lives = GAME_CONFIG.motherBirdLives;
        
        this.setupCanvas();
        this.setupEventListeners();
        
        this.motherBird = new MotherBird(
            this.canvas.width / 2,
            this.canvas.height / 2,
            GAME_CONFIG.motherBirdSize,
            GAME_CONFIG.motherBirdColor
        );
        
        this.followBirds = [];
        this.eggs = [];
        this.obstacles = [];
        this.powerUps = [];
        this.activePowerUps = {
            shield: { active: false, endTime: 0 },
            speed: { active: false, endTime: 0 },
            magnet: { active: false, endTime: 0 }
        };
        
        // Add initial birds
        for (let i = 0; i < GAME_CONFIG.initialBirdCount; i++) {
            this.addFollowBird();
        }
        
        // Start animation loop
        this.lastTimestamp = 0;
        this.lastEggSpawn = 0;
        this.lastObstacleSpawn = 0;
        this.lastPowerUpSpawn = 0;
        
        this.animate(0);
    }
    
    setupCanvas() {
        // Set canvas to match container size
        const resizeCanvas = () => {
            const container = this.canvas.parentElement;
            this.canvas.width = container.clientWidth;
            this.canvas.height = container.clientHeight;
        };
        
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);
    }
    
    setupEventListeners() {
        this.startButton = document.getElementById('start-btn');
        this.startButton.addEventListener('click', () => this.startGame());
        
        this.canvas.addEventListener('mousedown', (e) => {
            if (!this.gameActive) return;
            
            const rect = this.canvas.getBoundingClientRect();
            const mouseX = e.clientX - rect.left;
            const mouseY = e.clientY - rect.top;
            
            // Check if clicked on mother bird
            const dx = mouseX - this.motherBird.x;
            const dy = mouseY - this.motherBird.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < this.motherBird.size) {
                this.motherBird.isDragging = true;
            }
        });
        
        this.canvas.addEventListener('mousemove', (e) => {
            if (!this.gameActive || !this.motherBird.isDragging) return;
            
            const rect = this.canvas.getBoundingClientRect();
            this.motherBird.x = e.clientX - rect.left;
            this.motherBird.y = e.clientY - rect.top;
        });
        
        this.canvas.addEventListener('mouseup', () => {
            this.motherBird.isDragging = false;
        });
        
        this.canvas.addEventListener('mouseleave', () => {
            this.motherBird.isDragging = false;
        });
    }
    
    startGame() {
        this.gameActive = true;
        this.gameOver = false;
        this.ui.hideStartScreen();
        this.lives = GAME_CONFIG.motherBirdLives;
        this.ui.updateLives(this.lives);
    }
    
    update(deltaTime) {
        if (!this.gameActive) return;
        if (this.gameOver) return;
        
        const currentTime = performance.now();
        
        // Update power-ups status
        this.updatePowerUps(currentTime);
        
        // Spawn game objects based on time
        if (currentTime - this.lastEggSpawn > GAME_CONFIG.eggSpawnRate / this.level) {
            this.spawnEgg();
            this.lastEggSpawn = currentTime;
        }
        
        if (currentTime - this.lastObstacleSpawn > GAME_CONFIG.obstacleSpawnRate / this.level) {
            this.spawnObstacle();
            this.lastObstacleSpawn = currentTime;
        }
        
        if (currentTime - this.lastPowerUpSpawn > GAME_CONFIG.powerUpSpawnRate) {
            this.spawnPowerUp();
            this.lastPowerUpSpawn = currentTime;
        }
        
        // Update bird positions with possible speed boost
        const speedMultiplier = this.activePowerUps.speed.active ? 1.8 : 1;
        
        // Update follow birds
        this.followBirds.forEach((bird, index) => {
            // Calculate target position with offset based on bird index
            const offsetAngle = bird.offset.angle + (index * 0.3);
            const targetX = this.motherBird.x + Math.cos(offsetAngle) * bird.offset.distance;
            const targetY = this.motherBird.y + Math.sin(offsetAngle) * bird.offset.distance;
            
            // Calculate direction vector
            const dx = targetX - bird.x;
            const dy = targetY - bird.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            // Update velocity with easing
            if (distance > 1) {
                bird.velocity.x = (dx / distance) * GAME_CONFIG.birdSpeed * speedMultiplier;
                bird.velocity.y = (dy / distance) * GAME_CONFIG.birdSpeed * speedMultiplier;
            } else {
                bird.velocity.x *= 0.9;
                bird.velocity.y *= 0.9;
            }
            
            // Apply velocity
            bird.x += bird.velocity.x;
            bird.y += bird.velocity.y;
            
            // Slowly rotate the offset angle to create flowing movement
            bird.offset.angle += 0.01;
        });
        
        // Update game objects
        this.eggs.forEach(egg => egg.update());
        this.obstacles.forEach(obstacle => obstacle.update());
        this.powerUps.forEach(powerUp => powerUp.update());
        
        // Filter out-of-bounds objects
        this.obstacles = this.obstacles.filter(obstacle => !obstacle.isOutOfBounds(this.canvas));
        this.powerUps = this.powerUps.filter(powerUp => !powerUp.isOutOfBounds(this.canvas));
        
        this.checkCollisions();
    }
    
    checkCollisions() {
        // Check egg collisions
        this.eggs = this.eggs.filter((egg, index) => {
            // Check mother bird collision
            const dxMother = this.motherBird.x - egg.x;
            const dyMother = this.motherBird.y - egg.y;
            const distMother = Math.sqrt(dxMother * dxMother + dyMother * dyMother);
            
            if (distMother < this.motherBird.size + egg.size) {
                this.collectEgg();
                return false;
            }
            
            // Check follow birds collision
            for (const bird of this.followBirds) {
                const dx = bird.x - egg.x;
                const dy = bird.y - egg.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                
                if (dist < bird.size + egg.size) {
                    this.collectEgg();
                    return false;
                }
            }
            
            return true;
        });
        
        // Check obstacle collisions with mother bird
        if (!this.activePowerUps.shield.active) {
            for (const obstacle of this.obstacles) {
                const dxMother = this.motherBird.x - obstacle.x;
                const dyMother = this.motherBird.y - obstacle.y;
                const distMother = Math.sqrt(dxMother * dxMother + dyMother * dyMother);
                
                if (distMother < this.motherBird.size + obstacle.size) {
                    this.loseLife();
                    obstacle.removed = true;
                    break;
                }
            }
        }
        
        // Check for power-up collisions
        this.powerUps = this.powerUps.filter(powerUp => {
            // Check mother bird collision
            const dxMother = this.motherBird.x - powerUp.x;
            const dyMother = this.motherBird.y - powerUp.y;
            const distMother = Math.sqrt(dxMother * dxMother + dyMother * dyMother);
            
            if (distMother < this.motherBird.size + powerUp.size) {
                this.activatePowerUp(powerUp.type);
                return false;
            }
            
            // Check follow birds collision
            for (const bird of this.followBirds) {
                const dx = bird.x - powerUp.x;
                const dy = bird.y - powerUp.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                
                if (dist < bird.size + powerUp.size) {
                    this.activatePowerUp(powerUp.type);
                    return false;
                }
            }
            
            return true;
        });
        
        // Remove obstacles that were hit
        this.obstacles = this.obstacles.filter(obstacle => !obstacle.removed);
    }
    
    loseLife() {
        this.lives -= GAME_CONFIG.obstacleCollisionPenalty;
        this.ui.updateLives(this.lives);
        
        if (this.lives <= 0) {
            this.endGame();
        } else {
            // Visual feedback for losing a life
            this.ui.flashScreen();
        }
    }
    
    endGame() {
        this.gameOver = true;
        this.ui.showGameOver(this.score);
    }
    
    spawnPowerUp() {
        const margin = 50;
        const type = GAME_CONFIG.powerUpTypes[Math.floor(Math.random() * GAME_CONFIG.powerUpTypes.length)];
        
        this.powerUps.push(new PowerUp(
            margin + Math.random() * (this.canvas.width - margin * 2),
            margin + Math.random() * (this.canvas.height - margin * 2),
            20,
            GAME_CONFIG.powerUpColor,
            type
        ));
    }
    
    activatePowerUp(type) {
        const currentTime = performance.now();
        const endTime = currentTime + GAME_CONFIG.powerUpDuration;
        
        this.activePowerUps[type] = { active: true, endTime };
        this.ui.showPowerUpIndicator(type);
    }
    
    updatePowerUps(currentTime) {
        for (const [type, powerUp] of Object.entries(this.activePowerUps)) {
            if (powerUp.active && currentTime > powerUp.endTime) {
                powerUp.active = false;
                this.ui.hidePowerUpIndicator(type);
            }
        }
    }
    
    collectEgg() {
        this.score += GAME_CONFIG.pointsPerEgg;
        this.ui.updateScore(this.score);
        
        // Add new birds
        for (let i = 0; i < GAME_CONFIG.birdsPerEgg; i++) {
            this.addFollowBird();
        }
        
        // Check for level up
        if (this.score >= this.level * GAME_CONFIG.levelUpThreshold) {
            this.levelUp();
        }
    }
    
    levelUp() {
        this.level++;
        this.ui.updateLevel(this.level);
    }
    
    addFollowBird() {
        if (this.followBirds.length >= GAME_CONFIG.maxBirds) return;
        
        const angle = Math.random() * Math.PI * 2;
        const distance = 50 + Math.random() * 50;
        
        this.followBirds.push(new FollowBird(
            this.motherBird.x + Math.cos(angle) * distance,
            this.motherBird.y + Math.sin(angle) * distance,
            GAME_CONFIG.followBirdSize,
            GAME_CONFIG.followBirdColor,
            {
                distance: 30 + Math.random() * 50,
                angle: Math.random() * Math.PI * 2
            },
            { x: 0, y: 0 }
        ));
        
        this.ui.updateBirdCount(this.followBirds.length + 1);
    }
    
    spawnEgg() {
        const margin = 50;
        this.eggs.push(new Egg(
            margin + Math.random() * (this.canvas.width - margin * 2),
            margin + Math.random() * (this.canvas.height - margin * 2),
            15,
            GAME_CONFIG.eggColor,
            0
        ));
    }
    
    spawnObstacle() {
        const size = 30 + Math.random() * 40;
        const margin = size;
        let x, y;
        
        // Choose a side to spawn from
        const side = Math.floor(Math.random() * 4);
        
        switch (side) {
            case 0: // Top
                x = Math.random() * this.canvas.width;
                y = -size;
                break;
            case 1: // Right
                x = this.canvas.width + size;
                y = Math.random() * this.canvas.height;
                break;
            case 2: // Bottom
                x = Math.random() * this.canvas.width;
                y = this.canvas.height + size;
                break;
            case 3: // Left
                x = -size;
                y = Math.random() * this.canvas.height;
                break;
        }
        
        // Create velocity towards the center with some randomness
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;
        
        const angle = Math.atan2(centerY - y, centerX - x);
        const speed = 1 + Math.random();
        
        this.obstacles.push(new Obstacle(
            x,
            y,
            size,
            GAME_CONFIG.obstacleColor,
            {
                x: Math.cos(angle) * speed,
                y: Math.sin(angle) * speed
            },
            0,
            (Math.random() - 0.5) * 0.1
        ));
    }
    
    draw() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw background grid pattern
        this.drawGrid();
        
        // Draw eggs
        this.eggs.forEach(egg => {
            this.ctx.save();
            this.ctx.translate(egg.x, egg.y);
            
            // Egg glow
            const pulseSize = Math.sin(egg.pulsePhase) * 5;
            this.ctx.beginPath();
            this.ctx.arc(0, 0, egg.size + 10 + pulseSize, 0, Math.PI * 2);
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
            this.ctx.fill();
            
            // Egg
            this.ctx.beginPath();
            this.ctx.arc(0, 0, egg.size, 0, Math.PI * 2);
            this.ctx.fillStyle = egg.color;
            this.ctx.fill();
            
            // Egg shine
            this.ctx.beginPath();
            this.ctx.arc(-egg.size * 0.3, -egg.size * 0.3, egg.size * 0.4, 0, Math.PI * 2);
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
            this.ctx.fill();
            
            this.ctx.restore();
        });
        
        // Draw obstacles
        this.obstacles.forEach(obstacle => {
            this.ctx.save();
            this.ctx.translate(obstacle.x, obstacle.y);
            this.ctx.rotate(obstacle.rotation);
            
            // Draw a spiky obstacle
            this.ctx.beginPath();
            const spikes = 8;
            const innerRadius = obstacle.size * 0.6;
            
            for (let i = 0; i < spikes * 2; i++) {
                const radius = i % 2 === 0 ? obstacle.size : innerRadius;
                const angle = (i / (spikes * 2)) * Math.PI * 2;
                const x = Math.cos(angle) * radius;
                const y = Math.sin(angle) * radius;
                
                if (i === 0) {
                    this.ctx.moveTo(x, y);
                } else {
                    this.ctx.lineTo(x, y);
                }
            }
            
            this.ctx.closePath();
            this.ctx.fillStyle = obstacle.color;
            this.ctx.fill();
            
            this.ctx.restore();
        });
        
        // Draw power-ups
        this.powerUps.forEach(powerUp => powerUp.draw(this.ctx));
        
        // Draw follow birds
        this.followBirds.forEach(bird => {
            this.ctx.save();
            this.ctx.translate(bird.x, bird.y);
            
            // Bird body
            this.ctx.beginPath();
            this.ctx.arc(0, 0, bird.size, 0, Math.PI * 2);
            this.ctx.fillStyle = bird.color;
            this.ctx.fill();
            
            // Bird eye
            this.ctx.beginPath();
            this.ctx.arc(bird.size * 0.3, -bird.size * 0.2, bird.size * 0.15, 0, Math.PI * 2);
            this.ctx.fillStyle = 'white';
            this.ctx.fill();
            
            this.ctx.beginPath();
            this.ctx.arc(bird.size * 0.4, -bird.size * 0.2, bird.size * 0.07, 0, Math.PI * 2);
            this.ctx.fillStyle = 'black';
            this.ctx.fill();
            
            // Bird beak
            this.ctx.beginPath();
            this.ctx.moveTo(bird.size * 0.7, 0);
            this.ctx.lineTo(bird.size * 1.2, -bird.size * 0.1);
            this.ctx.lineTo(bird.size * 1.2, bird.size * 0.1);
            this.ctx.closePath();
            this.ctx.fillStyle = '#ffcc00';
            this.ctx.fill();
            
            this.ctx.restore();
        });
        
        // Draw mother bird (on top)
        this.ctx.save();
        this.ctx.translate(this.motherBird.x, this.motherBird.y);
        
        // Glow effect
        this.ctx.beginPath();
        this.ctx.arc(0, 0, this.motherBird.size * 1.5, 0, Math.PI * 2);
        this.ctx.fillStyle = 'rgba(255, 62, 157, 0.2)';
        this.ctx.fill();
        
        // Bird body
        this.ctx.beginPath();
        this.ctx.arc(0, 0, this.motherBird.size, 0, Math.PI * 2);
        this.ctx.fillStyle = this.motherBird.color;
        this.ctx.fill();
        
        // Bird eye
        this.ctx.beginPath();
        this.ctx.arc(this.motherBird.size * 0.3, -this.motherBird.size * 0.2, this.motherBird.size * 0.15, 0, Math.PI * 2);
        this.ctx.fillStyle = 'white';
        this.ctx.fill();
        
        this.ctx.beginPath();
        this.ctx.arc(this.motherBird.size * 0.4, -this.motherBird.size * 0.2, this.motherBird.size * 0.07, 0, Math.PI * 2);
        this.ctx.fillStyle = 'black';
        this.ctx.fill();
        
        // Bird crown
        for (let i = 0; i < 3; i++) {
            const angle = Math.PI / 4 - (i * Math.PI / 6);
            const length = this.motherBird.size * 0.7;
            const width = this.motherBird.size * 0.15;
            
            this.ctx.beginPath();
            this.ctx.moveTo(Math.cos(angle) * this.motherBird.size * 0.3, Math.sin(angle) * this.motherBird.size * 0.3 - this.motherBird.size * 0.3);
            this.ctx.lineTo(Math.cos(angle) * (this.motherBird.size * 0.3 + length), Math.sin(angle) * (this.motherBird.size * 0.3 + length) - this.motherBird.size * 0.3);
            this.ctx.lineWidth = width;
            this.ctx.lineCap = 'round';
            this.ctx.strokeStyle = '#ffcc00';
            this.ctx.stroke();
        }
        
        // Bird beak
        this.ctx.beginPath();
        this.ctx.moveTo(this.motherBird.size * 0.7, 0);
        this.ctx.lineTo(this.motherBird.size * 1.2, -this.motherBird.size * 0.2);
        this.ctx.lineTo(this.motherBird.size * 1.2, this.motherBird.size * 0.2);
        this.ctx.closePath();
        this.ctx.fillStyle = '#ffcc00';
        this.ctx.fill();
        
        this.ctx.restore();
        
        // Draw shield effect if active
        if (this.activePowerUps.shield.active) {
            this.ctx.save();
            this.ctx.beginPath();
            this.ctx.arc(this.motherBird.x, this.motherBird.y, this.motherBird.size * 2, 0, Math.PI * 2);
            this.ctx.strokeStyle = 'rgba(90, 200, 250, 0.7)';
            this.ctx.lineWidth = 3;
            this.ctx.stroke();
            this.ctx.restore();
        }
    }
    
    drawGrid() {
        const gridSize = 50;
        this.ctx.strokeStyle = 'rgba(50, 50, 80, 0.15)';
        this.ctx.lineWidth = 1;
        
        // Draw vertical lines
        for (let x = 0; x <= this.canvas.width; x += gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvas.height);
            this.ctx.stroke();
        }
        
        // Draw horizontal lines
        for (let y = 0; y <= this.canvas.height; y += gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.canvas.width, y);
            this.ctx.stroke();
        }
    }
    
    animate(timestamp) {
        // Calculate delta time
        if (!this.lastTimestamp) this.lastTimestamp = timestamp;
        const deltaTime = timestamp - this.lastTimestamp;
        this.lastTimestamp = timestamp;
        
        this.update(deltaTime);
        this.draw();
        
        requestAnimationFrame(this.animate.bind(this));
    }
}

// Start the game
document.addEventListener('DOMContentLoaded', () => {
    new ClusterflockGame();
});