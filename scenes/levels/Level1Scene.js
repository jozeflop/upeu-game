// scenes/levels/Level1Scene.js
class Level1Scene extends Phaser.Scene {
    constructor() {
        super({ key: 'Level1Scene' });
        this.level = 1;
    }

    create() {
        const { width, height } = this.scale;
        this.scene.launch('UIScene', { levelScene: this });

        this.cameras.main.setBackgroundColor('#1e1e1e');
        this.add.grid(width / 2, height / 2, width, height, 64, 64, 0xffffff, 0.05);

        // --- DISEÑO PROCEDURAL DE LA BIBLIOTECA "CRAI" ---
        this.walls = this.physics.add.staticGroup();
        // Paredes exteriores
        this.createWall(width / 2, 16, width, 32);
        this.createWall(width / 2, height - 16, width, 32);
        this.createWall(16, height / 2, 32, height);
        // La pared derecha tiene una salida
        this.createWall(width - 16, height * 0.25, 32, height * 0.5);
        this.createWall(width - 16, height * 0.75 + 64, 32, height * 0.5 - 64);

        // Estanterías
        for (let i = 0; i < 4; i++) {
            this.createWall(width * 0.25, 128 + i * 128, 256, 32);
            this.createWall(width * 0.75, 128 + i * 128, 256, 32);
        }
        // Mesas en el centro
        this.createWall(width * 0.5, height * 0.3, 128, 96);
        this.createWall(width * 0.5, height * 0.7, 128, 96);

        this.music = this.sound.add('ambient_music', { loop: true, volume: 0.4 });
        if (!this.game.registry.get('musicMuted')) {
            this.music.play();
        }

        // Zona de salida
        const exitZone = this.add.rectangle(width - 32, height / 2, 64, 128, 0x00ff00, 0.2).setStrokeStyle(2, 0x00ff00);
        this.physics.world.enable(exitZone);
        exitZone.body.setAllowGravity(false);
        this.add.text(exitZone.x, exitZone.y, 'SALIDA', {color: '#00ff00'}).setOrigin(0.5);

        // Jugador y Pistola
        const selectedChar = this.game.registry.get('selectedCharacter') || { key: 'char1' };
        this.player = this.physics.add.sprite(100, height / 2, selectedChar.key).setScale(0.25).setDepth(10);
        this.gun = this.add.sprite(this.player.x, this.player.y, 'gun').setScale(0.3).setOrigin(0.1, 0.5).setDepth(11);
        this.player.setCollideWorldBounds(true);
        this.physics.add.collider(this.player, this.walls);

        // Grupos y colisiones
        this.bullets = this.physics.add.group();
        this.enemies = this.physics.add.group();
        this.physics.add.collider(this.enemies, this.walls);
        this.physics.add.collider(this.enemies, this.enemies);
        this.physics.add.collider(this.bullets, this.walls, (bullet) => bullet.destroy());
        this.physics.add.overlap(this.bullets, this.enemies, this.bulletHitEnemy, null, this);
        this.physics.add.overlap(this.player, this.enemies, this.playerHitEnemy, null, this);
        this.physics.add.overlap(this.player, exitZone, this.reachExit, null, this);

        this.time.addEvent({ delay: 2500, callback: this.spawnEnemy, callbackScope: this, loop: true });

        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd = this.input.keyboard.addKeys('W,S,A,D');

        this.shotAutoSound = this.sound.add('gun_shot_auto', { loop: true, volume: 0.4 });
        this.isFiringAuto = false;
        this.input.on('pointerdown', () => {
            if (!this.game.registry.get('sfxMuted')) {
                this.sound.play('gun_shot_single', { volume: 0.5 });
            }
        });
    }

    createWall(x, y, width, height) {
        const wall = this.add.rectangle(x, y, width, height, 0x5d4037).setStrokeStyle(2, 0x8d6e63);
        this.walls.add(wall);
    }

    update(time) {
        if (!this.player.active) return;

        const speed = 300;
        this.player.setVelocity(0);
        if (this.cursors.left.isDown || this.wasd.A.isDown) this.player.setVelocityX(-speed);
        else if (this.cursors.right.isDown || this.wasd.D.isDown) this.player.setVelocityX(speed);
        if (this.cursors.up.isDown || this.wasd.W.isDown) this.player.setVelocityY(-speed);
        else if (this.cursors.down.isDown || this.wasd.S.isDown) this.player.setVelocityY(speed);

        const scaleFactor = 1 + (this.player.y / this.scale.height - 0.5) * 0.2;
        this.player.setScale(0.25 * scaleFactor);
        this.gun.setScale(0.3 * scaleFactor);
        this.player.setDepth(this.player.y);
        this.gun.setDepth(this.player.y + 1);

        const angle = Phaser.Math.Angle.Between(this.player.x, this.player.y, this.input.x, this.input.y);
        this.player.rotation = angle;
        this.gun.setPosition(this.player.x, this.player.y).setRotation(angle);

        if (this.input.activePointer.isDown) {
            if (time > (this.lastFired || 0)) {
                const bullet = this.bullets.create(this.gun.x, this.gun.y, 'bullet_real').setRotation(angle).setScale(0.5);
                this.physics.velocityFromRotation(angle, 1000, bullet.body.velocity);
                this.lastFired = time + 100;

                if (!this.isFiringAuto && !this.game.registry.get('sfxMuted')) {
                    this.shotAutoSound.play();
                    this.isFiringAuto = true;
                }
            }
        } else {
            if (this.isFiringAuto) {
                this.shotAutoSound.stop();
                this.isFiringAuto = false;
            }
        }
    }

    spawnEnemy() {
        const y = Phaser.Math.Between(50, this.scale.height - 50);
        const enemy = this.enemies.create(this.scale.width - 50, y, 'zombie').setScale(0.3);
        this.physics.moveToObject(enemy, this.player, 100);
    }

    bulletHitEnemy(bullet, enemy) {
        bullet.destroy();
        enemy.destroy();
        this.events.emit('addScore', 10);
    }

    playerHitEnemy(player, enemy) {
        this.cameras.main.shake(100, 0.02);
        this.events.emit('loseHealth', 20);
        enemy.destroy();
        if (this.registry.get('health') <= 0) {
            player.destroy();
            this.gun.destroy();
            this.music.stop();
            this.shotAutoSound.stop();
            this.events.emit('gameOver');
        }
    }

    reachExit() {
        const currentUnlocked = this.game.registry.get('unlockedLevels');
        if (this.level >= currentUnlocked) {
            this.game.registry.set('unlockedLevels', this.level + 1);
        }
        
        this.music.stop();
        this.shotAutoSound.stop();
        this.scene.stop();
        this.scene.get('UIScene').scene.stop();
        this.scene.start('LevelSelectScene');
    }
}