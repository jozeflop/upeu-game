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
    scene: [PreloadScene, StoryScene, TutorialScene, LevelSelectScene, Level1Scene, UIScene]
  };
  
const game = new Phaser.Game(config);

// Registro global para el progreso y el estado del sonido
game.registry.set('unlockedLevels', 1);
game.registry.set('musicMuted', false);
game.registry.set('sfxMuted', false);