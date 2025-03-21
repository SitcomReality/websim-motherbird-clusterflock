class UI {
    constructor() {
        this.scoreElement = document.getElementById('score');
        this.birdCountElement = document.getElementById('bird-count');
        this.levelElement = document.getElementById('level');
        this.startButton = document.getElementById('start-btn');
        this.controlsDiv = document.querySelector('.controls');
        
        // Create lives display
        this.createLivesDisplay();
        
        // Create power-up indicators
        this.createPowerUpIndicators();
    }
    
    createLivesDisplay() {
        this.livesContainer = document.createElement('div');
        this.livesContainer.className = 'stat';
        this.livesContainer.innerHTML = 'Lives: <span id="lives">3</span>';
        
        // Add to stats container
        document.querySelector('.stats').appendChild(this.livesContainer);
        this.livesElement = document.getElementById('lives');
    }
    
    createPowerUpIndicators() {
        // Create power-up indicators container
        this.powerUpContainer = document.createElement('div');
        this.powerUpContainer.className = 'power-up-indicators';
        document.querySelector('.ui-overlay').appendChild(this.powerUpContainer);
        
        // Style for power-up indicators
        const style = document.createElement('style');
        style.textContent = `
            .power-up-indicators {
                position: absolute;
                right: 20px;
                top: 50%;
                transform: translateY(-50%);
                display: flex;
                flex-direction: column;
                gap: 10px;
            }
            
            .power-up-indicator {
                width: 40px;
                height: 40px;
                border-radius: 50%;
                background: rgba(90, 200, 250, 0.8);
                display: flex;
                justify-content: center;
                align-items: center;
                font-weight: bold;
                color: white;
                opacity: 0;
                transition: opacity 0.3s;
            }
            
            .flash-screen {
                position: absolute;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background-color: rgba(255, 0, 0, 0.3);
                pointer-events: none;
                opacity: 0;
                transition: opacity 0.2s;
            }
            
            .game-over {
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background-color: rgba(0, 0, 0, 0.8);
                padding: 30px;
                border-radius: 15px;
                text-align: center;
                display: none;
            }
            
            .game-over h2 {
                font-size: 3rem;
                color: #ff3e9d;
                margin-bottom: 20px;
            }
            
            .game-over p {
                font-size: 1.5rem;
                margin-bottom: 20px;
            }
            
            .game-over button {
                background: linear-gradient(45deg, #ff3e9d, #0071ff);
                border: none;
                padding: 15px 40px;
                font-family: 'Orbitron', sans-serif;
                font-size: 1.2rem;
                font-weight: bold;
                color: white;
                border-radius: 30px;
                cursor: pointer;
                margin-top: 10px;
            }
        `;
        document.head.appendChild(style);
        
        // Create flash screen for damage indication
        this.flashScreenElement = document.createElement('div');
        this.flashScreenElement.className = 'flash-screen';
        document.querySelector('.game-container').appendChild(this.flashScreenElement);
        
        // Create game over screen
        this.gameOverScreen = document.createElement('div');
        this.gameOverScreen.className = 'game-over';
        this.gameOverScreen.innerHTML = `
            <h2>GAME OVER</h2>
            <p>Final Score: <span id="final-score">0</span></p>
            <button id="restart-btn">PLAY AGAIN</button>
        `;
        document.querySelector('.game-container').appendChild(this.gameOverScreen);
        
        // Create power-up indicators
        this.powerUpIndicators = {};
        
        ['shield', 'speed', 'magnet'].forEach(type => {
            const indicator = document.createElement('div');
            indicator.className = 'power-up-indicator';
            indicator.id = `${type}-indicator`;
            
            // Add icon or text based on type
            let iconText = '';
            switch(type) {
                case 'shield': iconText = ''; break;
                case 'speed': iconText = ''; break;
                case 'magnet': iconText = ''; break;
            }
            
            indicator.textContent = iconText;
            this.powerUpContainer.appendChild(indicator);
            this.powerUpIndicators[type] = indicator;
        });
    }
    
    updateScore(score) {
        this.scoreElement.textContent = score;
    }
    
    updateBirdCount(count) {
        this.birdCountElement.textContent = count;
    }
    
    updateLevel(level) {
        this.levelElement.textContent = level;
    }
    
    updateLives(lives) {
        this.livesElement.textContent = lives;
    }
    
    hideStartScreen() {
        this.controlsDiv.style.display = 'none';
    }
    
    showPowerUpIndicator(type) {
        this.powerUpIndicators[type].style.opacity = 1;
    }
    
    hidePowerUpIndicator(type) {
        this.powerUpIndicators[type].style.opacity = 0;
    }
    
    flashScreen() {
        this.flashScreenElement.style.opacity = 0.7;
        setTimeout(() => {
            this.flashScreenElement.style.opacity = 0;
        }, 200);
    }
    
    showGameOver(finalScore) {
        document.getElementById('final-score').textContent = finalScore;
        this.gameOverScreen.style.display = 'block';
        
        document.getElementById('restart-btn').addEventListener('click', () => {
            location.reload();
        });
    }
}

export { UI };