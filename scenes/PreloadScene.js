// scenes/PreloadScene.js
class PreloadScene extends Phaser.Scene {
    constructor() {
        super({ key: 'PreloadScene' });
    }

    preload() {
        const { width, height } = this.scale;

        const progressBar = this.add.graphics();
        const progressBox = this.add.graphics();
        progressBox.fillStyle(0x222222, 0.8);
        progressBox.fillRect(width / 2 - 160, height / 2 - 30, 320, 50);

        this.load.on('progress', (value) => {
            progressBar.clear();
            progressBar.fillStyle(0x00bfff, 1);
            progressBar.fillRect(width / 2 - 150, height / 2 - 20, 300 * value, 30);
        });

        this.load.on('complete', () => {
            progressBar.destroy();
            progressBox.destroy();
            this.scene.start('StoryScene');
        });

        // Cargando imágenes
        this.load.image('upeu_map', 'assets/images/upeu_map.jpg');
        this.load.image('player', 'assets/images/player.png');
        this.load.image('gun', 'assets/images/gun.png');
        this.load.image('zombie', 'assets/images/zombie.png');
        this.load.image('library_bg', 'assets/images/library_bg.png');
        this.load.image('lock', 'assets/images/lock.png');
        this.load.image('music_on', 'assets/images/music_on.png');
        this.load.image('music_off', 'assets/images/music_off.png');
        this.load.image('sfx_on', 'assets/images/sfx_on.png');
        this.load.image('sfx_off', 'assets/images/sfx_off.png');
        this.load.image('wall', 'https://i.imgur.com/X8A5uV7.png'); // Textura para las paredes

        // Cargando audio con los nuevos nombres
        this.load.audio('gun_shot_single', 'assets/audio/gun_shot_single.mp3');
        this.load.audio('gun_shot_auto', 'assets/audio/gun_shot_auto.mp3');
        this.load.audio('typewriter', 'assets/audio/typewriter.mp3');
        this.load.audio('ambient_music', 'assets/audio/ambient_music.mp3');
    }
}