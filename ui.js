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
        
        // Create achievement notification
        this.createAchievementNotification();
        
        // Create tutorial overlay styles
        this.createTutorialStyles();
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
    
    createAchievementNotification() {
        this.achievementElement = document.createElement('div');
        this.achievementElement.className = 'achievement-notification';
        this.achievementElement.style.display = 'none';
        document.body.appendChild(this.achievementElement);
    }
    
    createTutorialStyles() {
        // Add tutorial CSS styles
        const style = document.createElement('style');
        style.textContent = `
            .tutorial-overlay {
                position: absolute;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background-color: rgba(0, 0, 0, 0.7);
                display: flex;
                flex-direction: column;
                justify-content: center;
                align-items: center;
                z-index: 100;
                pointer-events: auto;
            }
            
            .tutorial-message {
                background-color: rgba(0, 0, 0, 0.8);
                border: 2px solid #0071ff;
                border-radius: 10px;
                padding: 20px;
                max-width: 80%;
                text-align: center;
                box-shadow: 0 0 20px rgba(0, 113, 255, 0.5);
            }
            
            .tutorial-message h3 {
                color: #ff3e9d;
                margin-bottom: 15px;
                font-size: 1.5rem;
            }
            
            .tutorial-message p {
                color: white;
                margin-bottom: 10px;
                font-size: 1.1rem;
            }
            
            .tutorial-skip-btn {
                margin-top: 20px;
                background: rgba(255, 62, 157, 0.3);
                border: 1px solid #ff3e9d;
                color: white;
                padding: 8px 15px;
                border-radius: 20px;
                cursor: pointer;
            }
            
            .tutorial-skip-btn:hover {
                background: rgba(255, 62, 157, 0.5);
            }
            
            .achievement-notification {
                position: fixed;
                top: 20px;
                right: 20px;
                background: linear-gradient(45deg, #ff3e9d, #0071ff);
                border-radius: 10px;
                padding: 15px;
                color: white;
                box-shadow: 0 0 15px rgba(0, 113, 255, 0.7);
                z-index: 1000;
                transition: transform 0.3s, opacity 0.3s;
                transform: translateX(120%);
                opacity: 0;
            }
            
            .achievement-notification.visible {
                transform: translateX(0);
                opacity: 1;
            }
            
            .achievement-notification h3 {
                margin: 0 0 5px 0;
                font-size: 1.2rem;
            }
            
            .achievement-notification p {
                margin: 0;
                font-size: 0.9rem;
                opacity: 0.9;
            }
        `;
        document.head.appendChild(style);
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
    
    showAchievement(achievement) {
        // Update the achievement notification content
        this.achievementElement.innerHTML = `
            <h3>Achievement Unlocked!</h3>
            <p><strong>${achievement.name}</strong></p>
            <p>${achievement.description}</p>
        `;
        
        // Show the notification
        this.achievementElement.style.display = 'block';
        setTimeout(() => {
            this.achievementElement.classList.add('visible');
        }, 50);
        
        // Hide after a delay
        setTimeout(() => {
            this.achievementElement.classList.remove('visible');
            setTimeout(() => {
                this.achievementElement.style.display = 'none';
            }, 300);
        }, 4000);
    }
}

export { UI };