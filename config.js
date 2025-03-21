export const GAME_CONFIG = {
    // Game settings
    initialBirdCount: 1,
    maxBirds: 100,
    birdSpeed: 2.5,
    motherBirdSize: 25,
    followBirdSize: 15,
    
    // Game progression
    pointsPerEgg: 10,
    birdsPerEgg: 2,
    levelUpThreshold: 500,
    
    // Spawn rates
    eggSpawnRate: 2000, // milliseconds
    obstacleSpawnRate: 3000, // milliseconds
    
    // Colors
    motherBirdColor: '#ff3e9d',
    followBirdColor: '#0071ff',
    eggColor: '#f5f5f5',
    obstacleColor: '#d62828',
    
    // Power-ups
    powerUpSpawnRate: 10000, // milliseconds
    powerUpDuration: 8000, // milliseconds
    powerUpTypes: ['shield', 'speed', 'magnet'],
    powerUpColor: '#5ac8fa',
    
    // Game over conditions
    motherBirdLives: 3,
    obstacleCollisionPenalty: 1, // lives lost per collision
    
    // Tutorial settings
    tutorialEnabled: true,
    tutorialSteps: ['move', 'collect', 'avoid', 'powerup'],
    
    // Achievement settings
    achievements: [
        { id: 'first_egg', name: 'First Hatch', description: 'Collect your first egg', threshold: 1, type: 'eggs' },
        { id: 'bird_collector', name: 'Bird Collector', description: 'Build a flock of 20 birds', threshold: 20, type: 'birds' },
        { id: 'century_club', name: 'Century Club', description: 'Score 100 points', threshold: 100, type: 'score' },
        { id: 'survivor', name: 'Survivor', description: 'Reach level 3', threshold: 3, type: 'level' },
        { id: 'power_hungry', name: 'Power Hungry', description: 'Collect 5 power-ups', threshold: 5, type: 'powerups' }
    ]
};