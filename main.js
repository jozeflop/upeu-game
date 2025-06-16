// main.js
const config = {
  type: Phaser.AUTO,
  scale: {
      mode: Phaser.Scale.RESIZE,
      parent: 'game-container',
      width: '100%',
      height: '100%'
  },
  dom: {
      createContainer: true
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 0 },
      debug: false,
    },
  },
  // --- MODIFICADO ---
  scene: [PreloadScene, StoryScene, TutorialScene, MainMenuScene, LevelSelectScene, BestiaryScene, Level1Scene, Level2Scene, Level3Scene, UIScene]
};

const game = new Phaser.Game(config);

game.registry.set('unlockedLevels', 1);
game.registry.set('musicMuted', false);
game.registry.set('sfxMuted', false);
game.registry.set('selectedCharacterKey', 'char1');
game.registry.set('difficulty', { name: 'Estudiante', spawnRate: 3000, speed: 80, damage: 10, accuracy: 0.5, attackRate: 2500 });