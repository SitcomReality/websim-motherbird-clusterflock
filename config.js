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
    obstacleCollisionPenalty: 1 // lives lost per collision
};