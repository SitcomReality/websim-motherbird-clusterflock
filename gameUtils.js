// New utility file for game functions
import { GAME_CONFIG } from './config.js';
import { Egg, Obstacle, PowerUp } from './gameObjects.js';

export class GameUtils {
    static spawnEgg(canvas) {
        const margin = 50;
        return new Egg(
            margin + Math.random() * (canvas.width - margin * 2),
            margin + Math.random() * (canvas.height - margin * 2),
            15,
            GAME_CONFIG.eggColor,
            0
        );
    }
    
    static spawnObstacle(canvas) {
        const size = 30 + Math.random() * 40;
        const margin = size;
        let x, y;
        
        // Choose a side to spawn from
        const side = Math.floor(Math.random() * 4);
        
        switch (side) {
            case 0: // Top
                x = Math.random() * canvas.width;
                y = -size;
                break;
            case 1: // Right
                x = canvas.width + size;
                y = Math.random() * canvas.height;
                break;
            case 2: // Bottom
                x = Math.random() * canvas.width;
                y = canvas.height + size;
                break;
            case 3: // Left
                x = -size;
                y = Math.random() * canvas.height;
                break;
        }
        
        // Create velocity towards the center with some randomness
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        
        const angle = Math.atan2(centerY - y, centerX - x);
        const speed = 1 + Math.random();
        
        return new Obstacle(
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
        );
    }
    
    static spawnPowerUp(canvas) {
        const margin = 50;
        const type = GAME_CONFIG.powerUpTypes[Math.floor(Math.random() * GAME_CONFIG.powerUpTypes.length)];
        
        return new PowerUp(
            margin + Math.random() * (canvas.width - margin * 2),
            margin + Math.random() * (canvas.height - margin * 2),
            20,
            GAME_CONFIG.powerUpColor,
            type
        );
    }
}

