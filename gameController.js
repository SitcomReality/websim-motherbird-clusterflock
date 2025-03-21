import { ClusterflockGame } from './game.js';
import { TutorialSystem } from './tutorial.js';
import { AchievementSystem } from './achievements.js';
import { GAME_CONFIG } from './config.js';

export class GameController {
    constructor() {
        this.achievements = null;
        this.tutorial = null;
        this.game = new ClusterflockGame(this);
        this.tutorial = new TutorialSystem(this);
        this.achievements = new AchievementSystem(this.game.ui);
        
        // Start tutorial if enabled
        if (GAME_CONFIG.tutorialEnabled && !this.tutorial.completed) {
            this.tutorial.startTutorial();
        }
    }
    
    notify(type, data) {
        // Process tutorial events
        if (this.tutorial) {
            this.tutorial.checkStepCompletion(type, data);
        }
        
        // Process achievement events
        if (this.achievements) {
            switch (type) {
                case 'egg_collected':
                    this.achievements.incrementStat('eggs');
                    break;
                    
                case 'score_updated':
                    this.achievements.updateStat('score', data.score);
                    break;
                    
                case 'birds_updated':
                    this.achievements.updateStat('birds', data.count);
                    break;
                    
                case 'level_up':
                    this.achievements.updateStat('level', data.level);
                    break;
                    
                case 'powerup_collected':
                    this.achievements.incrementStat('powerups');
                    break;
            }
        }
    }
}