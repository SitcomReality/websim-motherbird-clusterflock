import { GAME_CONFIG } from './config.js';

class ClusterflockGame {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.scoreElement = document.getElementById('score');
        this.birdCountElement = document.getElementById('bird-count');
        this.levelElement = document.getElementById('level');
        this.startButton = document.getElementById('start-btn');
        
        this.gameActive = false;
        this.score = 0;
        this.level = 1;
        
        this.setupCanvas();
        this.setupEventListeners();
        
        this.motherBird = {
            x: this.canvas.width / 2,
            y: this.canvas.height / 2,
            size: GAME_CONFIG.motherBirdSize,
            color: GAME_CONFIG.motherBirdColor,
            isDragging: false
        };
        
        this.followBirds = [];
        this.eggs = [];
        this.obstacles = [];
        
        // Add initial birds
        for (let i = 0; i < GAME_CONFIG.initialBirdCount; i++) {
            this.addFollowBird();
        }
        
        // Start animation loop
        this.lastTimestamp = 0;
        this.lastEggSpawn = 0;
        this.lastObstacleSpawn = 0;
        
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
        this.startButton.parentElement.style.display = 'none';
    }
    
    addFollowBird() {
        if (this.followBirds.length >= GAME_CONFIG.maxBirds) return;
        
        const angle = Math.random() * Math.PI * 2;
        const distance = 50 + Math.random() * 50;
        
        this.followBirds.push({
            x: this.motherBird.x + Math.cos(angle) * distance,
            y: this.motherBird.y + Math.sin(angle) * distance,
            size: GAME_CONFIG.followBirdSize,
            color: GAME_CONFIG.followBirdColor,
            offset: {
                distance: 30 + Math.random() * 50,
                angle: Math.random() * Math.PI * 2
            },
            velocity: { x: 0, y: 0 }
        });
        
        this.updateBirdCount();
    }
    
    spawnEgg() {
        const margin = 50;
        this.eggs.push({
            x: margin + Math.random() * (this.canvas.width - margin * 2),
            y: margin + Math.random() * (this.canvas.height - margin * 2),
            size: 15,
            color: GAME_CONFIG.eggColor,
            pulsePhase: 0
        });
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
        
        this.obstacles.push({
            x,
            y,
            size,
            color: GAME_CONFIG.obstacleColor,
            velocity: {
                x: Math.cos(angle) * speed,
                y: Math.sin(angle) * speed
            },
            rotation: 0,
            rotationSpeed: (Math.random() - 0.5) * 0.1
        });
    }
    
    updateBirdCount() {
        this.birdCountElement.textContent = this.followBirds.length + 1; // +1 for mother bird
    }
    
    checkCollisions() {
        // Check egg collisions with any bird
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
        
        // Check obstacle collisions
        this.obstacles = this.obstacles.filter(obstacle => {
            let destroyed = false;
            let collisionCount = 0;
            
            // Check follower birds collisions - need multiple birds to destroy
            for (const bird of this.followBirds) {
                const dx = bird.x - obstacle.x;
                const dy = bird.y - obstacle.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                
                if (dist < bird.size + obstacle.size) {
                    collisionCount++;
                    // Need at least 3 birds to destroy an obstacle
                    if (collisionCount >= 3) {
                        destroyed = true;
                        this.score += 50;
                        this.updateScore();
                        break;
                    }
                }
            }
            
            return !destroyed;
        });
    }
    
    collectEgg() {
        this.score += GAME_CONFIG.pointsPerEgg;
        this.updateScore();
        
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
        this.levelElement.textContent = this.level;
        
        // Visual feedback for level up could be added here
    }
    
    updateScore() {
        this.scoreElement.textContent = this.score;
    }
    
    update(deltaTime) {
        if (!this.gameActive) return;
        
        // Spawn eggs and obstacles based on time
        const currentTime = performance.now();
        
        if (currentTime - this.lastEggSpawn > GAME_CONFIG.eggSpawnRate / this.level) {
            this.spawnEgg();
            this.lastEggSpawn = currentTime;
        }
        
        if (currentTime - this.lastObstacleSpawn > GAME_CONFIG.obstacleSpawnRate / this.level) {
            this.spawnObstacle();
            this.lastObstacleSpawn = currentTime;
        }
        
        // Update follow birds positions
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
                bird.velocity.x = (dx / distance) * GAME_CONFIG.birdSpeed;
                bird.velocity.y = (dy / distance) * GAME_CONFIG.birdSpeed;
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
        
        // Update obstacle positions
        this.obstacles.forEach(obstacle => {
            obstacle.x += obstacle.velocity.x;
            obstacle.y += obstacle.velocity.y;
            obstacle.rotation += obstacle.rotationSpeed;
            
            // Remove obstacles that go off-screen
            if (obstacle.x < -obstacle.size * 2 || 
                obstacle.x > this.canvas.width + obstacle.size * 2 ||
                obstacle.y < -obstacle.size * 2 || 
                obstacle.y > this.canvas.height + obstacle.size * 2) {
                obstacle.removed = true;
            }
        });
        
        // Filter out removed obstacles
        this.obstacles = this.obstacles.filter(obstacle => !obstacle.removed);
        
        // Update egg pulse animation
        this.eggs.forEach(egg => {
            egg.pulsePhase += 0.05;
        });
        
        this.checkCollisions();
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
        
        // Draw follow birds
        this.followBirds.forEach(bird => {
            this.drawBird(bird.x, bird.y, bird.size, bird.color);
        });
        
        // Draw mother bird (on top)
        this.drawMotherBird(this.motherBird.x, this.motherBird.y, this.motherBird.size, this.motherBird.color);
    }
    
    drawBird(x, y, size, color) {
        this.ctx.save();
        this.ctx.translate(x, y);
        
        // Bird body
        this.ctx.beginPath();
        this.ctx.arc(0, 0, size, 0, Math.PI * 2);
        this.ctx.fillStyle = color;
        this.ctx.fill();
        
        // Bird eye
        this.ctx.beginPath();
        this.ctx.arc(size * 0.3, -size * 0.2, size * 0.15, 0, Math.PI * 2);
        this.ctx.fillStyle = 'white';
        this.ctx.fill();
        
        this.ctx.beginPath();
        this.ctx.arc(size * 0.4, -size * 0.2, size * 0.07, 0, Math.PI * 2);
        this.ctx.fillStyle = 'black';
        this.ctx.fill();
        
        // Bird beak
        this.ctx.beginPath();
        this.ctx.moveTo(size * 0.7, 0);
        this.ctx.lineTo(size * 1.2, -size * 0.1);
        this.ctx.lineTo(size * 1.2, size * 0.1);
        this.ctx.closePath();
        this.ctx.fillStyle = '#ffcc00';
        this.ctx.fill();
        
        this.ctx.restore();
    }
    
    drawMotherBird(x, y, size, color) {
        this.ctx.save();
        this.ctx.translate(x, y);
        
        // Glow effect
        this.ctx.beginPath();
        this.ctx.arc(0, 0, size * 1.5, 0, Math.PI * 2);
        this.ctx.fillStyle = 'rgba(255, 62, 157, 0.2)';
        this.ctx.fill();
        
        // Bird body
        this.ctx.beginPath();
        this.ctx.arc(0, 0, size, 0, Math.PI * 2);
        this.ctx.fillStyle = color;
        this.ctx.fill();
        
        // Bird eye
        this.ctx.beginPath();
        this.ctx.arc(size * 0.3, -size * 0.2, size * 0.15, 0, Math.PI * 2);
        this.ctx.fillStyle = 'white';
        this.ctx.fill();
        
        this.ctx.beginPath();
        this.ctx.arc(size * 0.4, -size * 0.2, size * 0.07, 0, Math.PI * 2);
        this.ctx.fillStyle = 'black';
        this.ctx.fill();
        
        // Bird crown
        for (let i = 0; i < 3; i++) {
            const angle = Math.PI / 4 - (i * Math.PI / 6);
            const length = size * 0.7;
            const width = size * 0.15;
            
            this.ctx.beginPath();
            this.ctx.moveTo(Math.cos(angle) * size * 0.3, Math.sin(angle) * size * 0.3 - size * 0.3);
            this.ctx.lineTo(Math.cos(angle) * (size * 0.3 + length), Math.sin(angle) * (size * 0.3 + length) - size * 0.3);
            this.ctx.lineWidth = width;
            this.ctx.lineCap = 'round';
            this.ctx.strokeStyle = '#ffcc00';
            this.ctx.stroke();
        }
        
        // Bird beak
        this.ctx.beginPath();
        this.ctx.moveTo(size * 0.7, 0);
        this.ctx.lineTo(size * 1.2, -size * 0.2);
        this.ctx.lineTo(size * 1.2, size * 0.2);
        this.ctx.closePath();
        this.ctx.fillStyle = '#ffcc00';
        this.ctx.fill();
        
        this.ctx.restore();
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

