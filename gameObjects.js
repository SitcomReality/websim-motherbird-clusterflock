import { GAME_CONFIG } from './config.js';

// Base GameObject class
class GameObject {
    constructor(x, y, size, color) {
        this.x = x;
        this.y = y;
        this.size = size;
        this.color = color;
        this.removed = false;
    }
    
    isOutOfBounds(canvas) {
        return (
            this.x < -this.size * 2 || 
            this.x > canvas.width + this.size * 2 ||
            this.y < -this.size * 2 || 
            this.y > canvas.height + this.size * 2
        );
    }
}

// Egg class
class Egg extends GameObject {
    constructor(x, y, size, color) {
        super(x, y, size, color);
        this.pulsePhase = 0;
    }
    
    update() {
        this.pulsePhase += 0.05;
    }
    
    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        
        // Egg glow
        const pulseSize = Math.sin(this.pulsePhase) * 5;
        ctx.beginPath();
        ctx.arc(0, 0, this.size + 10 + pulseSize, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.fill();
        
        // Egg
        ctx.beginPath();
        ctx.arc(0, 0, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        
        // Egg shine
        ctx.beginPath();
        ctx.arc(-this.size * 0.3, -this.size * 0.3, this.size * 0.4, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.fill();
        
        ctx.restore();
    }
}

// Obstacle class
class Obstacle extends GameObject {
    constructor(x, y, size, color, velocity) {
        super(x, y, size, color);
        this.velocity = velocity;
        this.rotation = 0;
        this.rotationSpeed = (Math.random() - 0.5) * 0.1;
    }
    
    update() {
        this.x += this.velocity.x;
        this.y += this.velocity.y;
        this.rotation += this.rotationSpeed;
    }
    
    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        
        // Draw a spiky obstacle
        ctx.beginPath();
        const spikes = 8;
        const innerRadius = this.size * 0.6;
        
        for (let i = 0; i < spikes * 2; i++) {
            const radius = i % 2 === 0 ? this.size : innerRadius;
            const angle = (i / (spikes * 2)) * Math.PI * 2;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        
        ctx.closePath();
        ctx.fillStyle = this.color;
        ctx.fill();
        
        ctx.restore();
    }
}

// PowerUp class
class PowerUp extends GameObject {
    constructor(x, y, size, color, type) {
        super(x, y, size, color);
        this.type = type;
        this.pulsePhase = 0;
    }
    
    update() {
        this.pulsePhase += 0.1;
    }
    
    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        
        // Pulsing outer ring
        const pulseSize = Math.sin(this.pulsePhase) * 5;
        ctx.beginPath();
        ctx.arc(0, 0, this.size + 10 + pulseSize, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(90, 200, 250, 0.3)';
        ctx.fill();
        
        // PowerUp circle
        ctx.beginPath();
        ctx.arc(0, 0, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        
        // Draw icon based on power-up type
        ctx.fillStyle = 'white';
        
        if (this.type === 'shield') {
            // Shield icon
            ctx.beginPath();
            ctx.arc(0, 0, this.size * 0.6, Math.PI, Math.PI * 2);
            ctx.lineTo(0, this.size * 0.7);
            ctx.closePath();
            ctx.fill();
        } else if (this.type === 'speed') {
            // Speed icon (lightning bolt)
            ctx.beginPath();
            ctx.moveTo(-this.size * 0.3, -this.size * 0.5);
            ctx.lineTo(this.size * 0.1, -this.size * 0.1);
            ctx.lineTo(-this.size * 0.1, this.size * 0.1);
            ctx.lineTo(this.size * 0.3, this.size * 0.5);
            ctx.lineTo(this.size * 0.1, this.size * 0.1);
            ctx.lineTo(this.size * 0.3, -this.size * 0.1);
            ctx.lineTo(0, -this.size * 0.5);
            ctx.closePath();
            ctx.fill();
        } else if (this.type === 'magnet') {
            // Magnet icon
            ctx.beginPath();
            ctx.moveTo(-this.size * 0.4, -this.size * 0.3);
            ctx.lineTo(-this.size * 0.4, this.size * 0.3);
            ctx.lineTo(-this.size * 0.1, this.size * 0.3);
            ctx.lineTo(-this.size * 0.1, -this.size * 0.3);
            ctx.closePath();
            ctx.fill();
            
            ctx.beginPath();
            ctx.moveTo(this.size * 0.4, -this.size * 0.3);
            ctx.lineTo(this.size * 0.4, this.size * 0.3);
            ctx.lineTo(this.size * 0.1, this.size * 0.3);
            ctx.lineTo(this.size * 0.1, -this.size * 0.3);
            ctx.closePath();
            ctx.fill();
        }
        
        ctx.restore();
    }
}

export { GameObject, Egg, Obstacle, PowerUp };