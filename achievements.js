import { GAME_CONFIG } from './config.js';

export class AchievementSystem {
    constructor(ui) {
        this.ui = ui;
        this.achievements = JSON.parse(JSON.stringify(GAME_CONFIG.achievements));
        this.stats = {
            eggs: 0,
            birds: 0,
            score: 0,
            level: 1,
            powerups: 0
        };
        
        // Load unlocked achievements from localStorage if available
        this.loadProgress();
    }
    
    loadProgress() {
        const savedProgress = localStorage.getItem('motherbird_achievements');
        if (savedProgress) {
            try {
                const parsed = JSON.parse(savedProgress);
                
                // Set unlocked status from saved data
                this.achievements.forEach(achievement => {
                    const saved = parsed.find(a => a.id === achievement.id);
                    if (saved && saved.unlocked) {
                        achievement.unlocked = true;
                    }
                });
                
                // Restore stats if they were saved
                if (parsed.stats) {
                    this.stats = parsed.stats;
                }
            } catch (e) {
                console.error('Failed to load achievements:', e);
            }
        }
    }
    
    saveProgress() {
        localStorage.setItem('motherbird_achievements', JSON.stringify({
            achievements: this.achievements,
            stats: this.stats
        }));
    }
    
    updateStat(type, value) {
        this.stats[type] = value;
        this.checkAchievements(type);
    }
    
    incrementStat(type) {
        this.stats[type]++;
        this.checkAchievements(type);
    }
    
    checkAchievements(type) {
        let unlockedAny = false;
        
        this.achievements.forEach(achievement => {
            if (!achievement.unlocked && achievement.type === type && this.stats[type] >= achievement.threshold) {
                achievement.unlocked = true;
                unlockedAny = true;
                
                // Display the achievement notification
                this.ui.showAchievement(achievement);
            }
        });
        
        if (unlockedAny) {
            this.saveProgress();
        }
    }
    
    getUnlockedCount() {
        return this.achievements.filter(a => a.unlocked).length;
    }
    
    getTotalCount() {
        return this.achievements.length;
    }
    
    resetProgress() {
        this.achievements.forEach(achievement => {
            achievement.unlocked = false;
        });
        
        this.stats = {
            eggs: 0,
            birds: 0,
            score: 0,
            level: 1,
            powerups: 0
        };
        
        this.saveProgress();
    }
}