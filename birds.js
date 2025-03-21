import { GAME_CONFIG } from './config.js';

// Base Bird class
class Bird {
    constructor(x, y, size, color) {
        this.x = x;
        this.y = y;
        this.size = size;
        this.color = color;
    }
    
    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        
        // Bird body
        ctx.beginPath();
        ctx.arc(0, 0, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        
        // Bird eye
        ctx.beginPath();
        ctx.arc(this.size * 0.3, -this.size * 0.2, this.size * 0.15, 0, Math.PI * 2);
        ctx.fillStyle = 'white';
        ctx.fill();
        
        ctx.beginPath();
        ctx.arc(this.size * 0.4, -this.size * 0.2, this.size * 0.07, 0, Math.PI * 2);
        ctx.fillStyle = 'black';
        ctx.fill();
        
        // Bird beak
        ctx.beginPath();
        ctx.moveTo(this.size * 0.7, 0);
        ctx.lineTo(this.size * 1.2, -this.size * 0.1);
        ctx.lineTo(this.size * 1.2, this.size * 0.1);
        ctx.closePath();
        ctx.fillStyle = '#ffcc00';
        ctx.fill();
        
        ctx.restore();
    }
}

// Mother Bird class
class MotherBird extends Bird {
    constructor(x, y, size, color) {
        super(x, y, size, color);
        this.isDragging = false;
    }
    
    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        
        // Glow effect
        ctx.beginPath();
        ctx.arc(0, 0, this.size * 1.5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 62, 157, 0.2)';
        ctx.fill();
        
        // Bird body
        ctx.beginPath();
        ctx.arc(0, 0, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        
        // Bird eye
        ctx.beginPath();
        ctx.arc(this.size * 0.3, -this.size * 0.2, this.size * 0.15, 0, Math.PI * 2);
        ctx.fillStyle = 'white';
        ctx.fill();
        
        ctx.beginPath();
        ctx.arc(this.size * 0.4, -this.size * 0.2, this.size * 0.07, 0, Math.PI * 2);
        ctx.fillStyle = 'black';
        ctx.fill();
        
        // Bird crown
        for (let i = 0; i < 3; i++) {
            const angle = Math.PI / 4 - (i * Math.PI / 6);
            const length = this.size * 0.7;
            const width = this.size * 0.15;
            
            ctx.beginPath();
            ctx.moveTo(Math.cos(angle) * this.size * 0.3, Math.sin(angle) * this.size * 0.3 - this.size * 0.3);
            ctx.lineTo(Math.cos(angle) * (this.size * 0.3 + length), Math.sin(angle) * (this.size * 0.3 + length) - this.size * 0.3);
            ctx.lineWidth = width;
            ctx.lineCap = 'round';
            ctx.strokeStyle = '#ffcc00';
            ctx.stroke();
        }
        
        // Bird beak
        ctx.beginPath();
        ctx.moveTo(this.size * 0.7, 0);
        ctx.lineTo(this.size * 1.2, -this.size * 0.2);
        ctx.lineTo(this.size * 1.2, this.size * 0.2);
        ctx.closePath();
        ctx.fillStyle = '#ffcc00';
        ctx.fill();
        
        ctx.restore();
    }
}

// Follow Bird class
class FollowBird extends Bird {
    constructor(x, y, size, color) {
        super(x, y, size, color);
        this.velocity = { x: 0, y: 0 };
        this.offset = {
            distance: 30 + Math.random() * 50,
            angle: Math.random() * Math.PI * 2
        };
    }
    
    update(motherBird, index, speedMultiplier = 1) {
        // Calculate target position with offset based on bird index
        const offsetAngle = this.offset.angle + (index * 0.3);
        const targetX = motherBird.x + Math.cos(offsetAngle) * this.offset.distance;
        const targetY = motherBird.y + Math.sin(offsetAngle) * this.offset.distance;
        
        // Calculate direction vector
        const dx = targetX - this.x;
        const dy = targetY - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        // Update velocity with easing
        if (distance > 1) {
            this.velocity.x = (dx / distance) * GAME_CONFIG.birdSpeed * speedMultiplier;
            this.velocity.y = (dy / distance) * GAME_CONFIG.birdSpeed * speedMultiplier;
        } else {
            this.velocity.x *= 0.9;
            this.velocity.y *= 0.9;
        }
        
        // Apply velocity
        this.x += this.velocity.x;
        this.y += this.velocity.y;
        
        // Slowly rotate the offset angle to create flowing movement
        this.offset.angle += 0.01;
    }
}

export { Bird, MotherBird, FollowBird };