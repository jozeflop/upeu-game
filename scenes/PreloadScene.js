// scenes/PreloadScene.js
class PreloadScene extends Phaser.Scene {
    constructor() {
        super({ key: 'PreloadScene' });
    }

    preload() {
        // ... (código de la barra de progreso sin cambios) ...

        // Cargando imágenes
        this.load.image('upeu_map', 'assets/images/upeu_map.jpg');
        this.load.image('gun', 'assets/images/gun.png');
        this.load.image('zombie', 'assets/images/zombie.png');
        this.load.image('lock', 'assets/images/lock.png');
        this.load.image('music_on', 'assets/images/music_on.png');
        this.load.image('music_off', 'assets/images/music_off.png');
        this.load.image('sfx_on', 'assets/images/sfx_on.png');
        this.load.image('sfx_off', 'assets/images/sfx_off.png');
        this.load.image('toxic_ball', 'assets/images/toxic_ball.png');
        this.load.image('char1', 'assets/images/char1.png');
        this.load.image('char2', 'assets/images/char2.png');
        this.load.image('char3', 'assets/images/char3.png');
        this.load.image('char4', 'assets/images/char4.png');

        // Cargando audio
        this.load.audio('gun_shot_single', 'assets/audio/gun_shot_single.mp3');
        this.load.audio('gun_shot_auto', 'assets/audio/gun_shot_auto.mp3');
        this.load.audio('typewriter', 'assets/audio/typewriter.mp3');
        this.load.audio('ambient_music', 'assets/audio/ambient_music.mp3');
        this.load.audio('success', 'assets/audio/success.mp3'); // --- NUEVO SONIDO ---
    }
    
    create() {
        const bulletGraphics = this.make.graphics({ x: 0, y: 0 }, false);
        bulletGraphics.fillStyle(0xffff00);
        bulletGraphics.fillEllipse(10, 2, 20, 4);
        bulletGraphics.generateTexture('bullet_procedural', 20, 4);
        bulletGraphics.destroy();
        this.scene.start('StoryScene');
    }
}