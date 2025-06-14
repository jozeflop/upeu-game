// scenes/levels/Level1Scene.js
class Level1Scene extends Phaser.Scene {
    constructor() {
        super({ key: 'Level1Scene' });
        this.level = 1;
    }

    create() {
        const { width, height } = this.scale;
        this.scene.launch('UIScene', { levelScene: this });

        this.add.image(width / 2, height / 2, 'library_bg').setDisplaySize(width, height);

        this.music = this.sound.add('ambient_music', { loop: true, volume: 0.4 });
        if (!this.game.registry.get('musicMuted')) {
            this.music.play();
        }

        this.exitZone = this.add.zone(width - 50, height / 2, 100, 200);
        this.physics.world.enable(this.exitZone);
        this.exitZone.body.setAllowGravity(false);
        this.exitZone.body.moves = false;
        this.add.rectangle(this.exitZone.x, this.exitZone.y, 100, 200).setStrokeStyle(2, 0x00ff00);
        this.add.text(this.exitZone.x, this.exitZone.y, 'SALIDA', {color: '#00ff00'}).setOrigin(0.5);

        this.player = this.physics.add.sprite(100, height / 2, 'player').setScale(0.3);
        this.gun = this.add.sprite(this.player.x, this.player.y, 'gun').setScale(0.25).setOrigin(0.1, 0.5);
        this.player.setCollideWorldBounds(true);

        this.bullets = this.physics.add.group({ runChildUpdate: true });
        this.enemies = this.physics.add.group();

        this.cursors = this.input.keyboard.createCursorKeys();

        this.physics.add.overlap(this.bullets, this.enemies, this.bulletHitEnemy, null, this);
        this.physics.add.overlap(this.player, this.enemies, this.playerHitEnemy, null, this);
        this.physics.add.overlap(this.player, this.exitZone, this.reachExit, null, this);

        this.time.addEvent({ delay: 2000, callback: this.spawnEnemy, callbackScope: this, loop: true });

        // Lógica de sonido de disparo
        this.shotAutoSound = this.sound.add('gun_shot_auto', { loop: true, volume: 0.4 });
        this.isFiringAuto = false;
        this.input.on('pointerdown', () => {
            if (!this.game.registry.get('sfxMuted')) {
                this.sound.play('gun_shot_single', { volume: 0.5 });
            }
        });
    }

    update(time) {
        if (!this.player.active) return;

        const speed = 300;
        this.player.setVelocity(0);
        if (this.cursors.left.isDown) this.player.setVelocityX(-speed);
        else if (this.cursors.right.isDown) this.player.setVelocityX(speed);
        if (this.cursors.up.isDown) this.player.setVelocityY(-speed);
        else if (this.cursors.down.isDown) this.player.setVelocityY(speed);

        const angle = Phaser.Math.Angle.Between(this.player.x, this.player.y, this.input.x, this.input.y);
        this.player.rotation = angle;
        this.gun.setPosition(this.player.x, this.player.y).setRotation(angle);

        if (this.input.activePointer.isDown) {
            if (time > (this.lastFired || 0)) {
                const bullet = this.bullets.create(this.gun.x, this.gun.y, 'bullet');
                this.physics.velocityFromRotation(angle, 800, bullet.body.velocity);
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
        const enemy = this.enemies.create(this.scale.width - 50, y, 'zombie').setScale(0.25);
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