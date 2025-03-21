import { GAME_CONFIG } from './config.js';

export class TutorialSystem {
    constructor(game) {
        this.game = game;
        this.active = GAME_CONFIG.tutorialEnabled;
        this.currentStep = 0;
        this.steps = GAME_CONFIG.tutorialSteps;
        this.completed = false;
        
        // Check if tutorial has been completed before
        const tutorialCompleted = localStorage.getItem('motherbird_tutorial_completed');
        if (tutorialCompleted === 'true') {
            this.completed = true;
            this.active = false;
        }
        
        // Create tutorial overlay
        this.createTutorialElements();
    }
    
    createTutorialElements() {
        this.overlay = document.createElement('div');
        this.overlay.className = 'tutorial-overlay';
        
        this.messageBox = document.createElement('div');
        this.messageBox.className = 'tutorial-message';
        
        this.skipButton = document.createElement('button');
        this.skipButton.className = 'tutorial-skip-btn';
        this.skipButton.textContent = 'Skip Tutorial';
        this.skipButton.addEventListener('click', () => this.skipTutorial());
        
        this.overlay.appendChild(this.messageBox);
        this.overlay.appendChild(this.skipButton);
        
        document.querySelector('.game-container').appendChild(this.overlay);
        
        // Hide initially
        this.hideOverlay();
    }
    
    startTutorial() {
        if (this.completed) return;
        
        this.active = true;
        this.currentStep = 0;
        this.showCurrentStep();
    }
    
    showCurrentStep() {
        if (!this.active || this.currentStep >= this.steps.length) {
            this.completeTutorial();
            return;
        }
        
        const step = this.steps[this.currentStep];
        this.showOverlay();
        
        switch (step) {
            case 'move':
                this.messageBox.innerHTML = `
                    <h3>Welcome to Motherbird Clusterflock!</h3>
                    <p>Click and drag the pink mother bird to move your flock.</p>
                    <p>Try moving around now.</p>
                `;
                break;
                
            case 'collect':
                this.messageBox.innerHTML = `
                    <h3>Collect Eggs</h3>
                    <p>Guide your flock to white eggs to collect them.</p>
                    <p>Each egg hatches new birds to join your flock!</p>
                `;
                break;
                
            case 'avoid':
                this.messageBox.innerHTML = `
                    <h3>Avoid Obstacles</h3>
                    <p>Steer clear of the red spiky obstacles.</p>
                    <p>If your mother bird hits one, you'll lose a life!</p>
                `;
                break;
                
            case 'powerup':
                this.messageBox.innerHTML = `
                    <h3>Power-ups</h3>
                    <p>Collect blue power-ups for special abilities:</p>
                    <p>• Shield: Temporary invincibility</p>
                    <p>• Speed: Increased movement speed</p>
                    <p>• Magnet: Attract eggs from a distance</p>
                `;
                break;
        }
    }
    
    advanceStep() {
        if (!this.active) return;
        
        this.currentStep++;
        if (this.currentStep >= this.steps.length) {
            this.completeTutorial();
        } else {
            this.showCurrentStep();
        }
    }
    
    checkStepCompletion(type, data) {
        if (!this.active) return;
        
        const currentStep = this.steps[this.currentStep];
        
        switch (currentStep) {
            case 'move':
                if (type === 'move' && data.distance > 50) {
                    this.advanceStep();
                }
                break;
                
            case 'collect':
                if (type === 'egg_collected') {
                    this.advanceStep();
                }
                break;
                
            case 'avoid':
                if (type === 'obstacle_spawned' && data.count >= 3) {
                    this.advanceStep();
                }
                break;
                
            case 'powerup':
                if (type === 'powerup_collected') {
                    this.advanceStep();
                }
                break;
        }
    }
    
    completeTutorial() {
        this.active = false;
        this.completed = true;
        this.hideOverlay();
        
        // Save completion to localStorage
        localStorage.setItem('motherbird_tutorial_completed', 'true');
    }
    
    skipTutorial() {
        this.completeTutorial();
    }
    
    showOverlay() {
        this.overlay.style.display = 'flex';
    }
    
    hideOverlay() {
        this.overlay.style.display = 'none';
    }
}