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
            this.createGlobalTextures();
            this.scene.start('StoryScene');
        });

        // Cargando imágenes
        this.load.image('gun', 'assets/images/gun.png');
        this.load.image('mini-uzi', 'assets/images/mini-uzi.png');
        // ... (resto de tus imágenes)
        this.load.image('upeu_map', 'assets/images/upeu_map.jpg');
        this.load.image('zombie', 'assets/images/zombie.png');
        this.load.image('lock', 'assets/images/lock.png');
        this.load.image('lock-game', 'assets/images/lock-game.png');
        this.load.image('music_on', 'assets/images/music_on.png');
        this.load.image('music_off', 'assets/images/music_off.png');
        this.load.image('sfx_on', 'assets/images/sfx_on.png');
        this.load.image('sfx_off', 'assets/images/sfx_off.png');
        this.load.image('toxic_ball', 'assets/images/toxic_ball.png');
        this.load.image('char1', 'assets/images/char1.png');
        this.load.image('char2', 'assets/images/char2.png');
        this.load.image('char3', 'assets/images/char3.png');
        this.load.image('char4', 'assets/images/char4.png');
        this.load.image('pause_button', 'assets/images/pause_button.png');
        this.load.image('zombie-nivel2', 'assets/images/zombie-nivel2.png');
        this.load.image('rayo', 'assets/images/rayo.png');
        this.load.image('zombie-nivel3', 'assets/images/zombie-nivel3.png');
        this.load.image('mouse-nivel3', 'assets/images/mouse-nivel3.png');
        this.load.spritesheet('zombie-menu', 'assets/images/zombie-menu.png', { frameWidth: 32, frameHeight: 32 });

        // Cargando audio
        this.load.audio('gun_shot_single', 'assets/audio/gun_shot_single.mp3');
        this.load.audio('gun_shot_auto', 'assets/audio/gun_shot_auto.mp3');
        this.load.audio('typewriter', 'assets/audio/typewriter.mp3');
        this.load.audio('ambient_music', 'assets/audio/ambient_music.mp3');
        this.load.audio('success', 'assets/audio/success.mp3');
        this.load.audio('menu_music', 'assets/audio/menu_music.mp3');
        this.load.audio('sound-zombie', 'assets/audio/sound-zombie.mp3');
    }
    
    createGlobalTextures() {
        // Bala del AK-47 (existente)
        if (!this.textures.exists('bullet_procedural')) {
            const bulletGraphics = this.make.graphics({ x: 0, y: 0 }, false);
            bulletGraphics.fillStyle(0xffff00);
            bulletGraphics.fillEllipse(10, 2, 20, 4);
            bulletGraphics.generateTexture('bullet_procedural', 20, 4);
            bulletGraphics.destroy();
        }

        // --- NUEVO: Bala de la Mini Uzi ---
        if (!this.textures.exists('uzi_bullet_procedural')) {
            const uziBulletGraphics = this.make.graphics({ x: 0, y: 0 }, false);
            // Más pequeña y de color blanco/azulado para diferenciarla
            uziBulletGraphics.fillStyle(0xffffff);
            uziBulletGraphics.fillEllipse(4, 1, 8, 2); // Mucho más pequeña
            uziBulletGraphics.generateTexture('uzi_bullet_procedural', 8, 2);
            uziBulletGraphics.destroy();
        }

        if (!this.textures.exists('bgNoise')) {
            const { width, height } = this.scale;
            const bgTexture = this.textures.createCanvas('bgNoise', width, height);
            if (bgTexture) {
                const context = bgTexture.getContext();
                const imageData = context.createImageData(width, height);
                for (let i = 0; i < imageData.data.length; i += 4) {
                    const val = Math.random() * 50;
                    imageData.data[i] = val; imageData.data[i + 1] = val; imageData.data[i + 2] = val; imageData.data[i + 3] = 255;
                }
                context.putImageData(imageData, 0, 0);
                bgTexture.refresh();
            }
        }
    }
    
    create() {}
}