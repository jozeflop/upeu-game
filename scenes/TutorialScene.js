// scenes/TutorialScene.js
class TutorialScene extends Phaser.Scene {
    constructor() {
        super({ key: 'TutorialScene' });
    }

    create() {
        if (this.sound.context.state === 'suspended') {
            this.sound.context.resume();
        }

        const { width, height } = this.scale;
        this.cameras.main.setBackgroundColor('#1e1e1e');
        this.add.grid(width / 2, height / 2, width, height, 32, 32, 0xffffff, 0.05);

        this.hasShownToxicWarning = false;

        this.add.text(width / 2, 60, 'CAMPO DE ENTRENAMIENTO', { fontSize: '28px', color: '#00bfff', fontFamily: '"Courier New", monospace' }).setOrigin(0.5);
        this.add.text(width / 2, 100, 'Usa [W,A,S,D] para moverte. Apunta con el [RATÓN] y dispara con [CLIC].', { fontSize: '20px', color: '#ffffff' }).setOrigin(0.5);

        this.walls = this.physics.add.staticGroup();
        this.createWall(width / 2, 16, width, 32);
        this.createWall(width / 2, height - 16, width, 32);
        this.createWall(16, height / 2, 32, height);
        this.createWall(width - 16, height / 2, 32, height);
        this.createWall(width / 2, height * 0.3, 200, 64);
        this.createWall(width / 2, height * 0.7, 200, 64);

        this.enemiesToDefeat = 2;
        this.enemiesDefeated = 0;
        this.objectiveText = this.add.text(width / 2, height - 40, `Objetivo: Derrota a los zombies de práctica (${this.enemiesToDefeat})`, { fontSize: '20px', color: '#ff5722' }).setOrigin(0.5);

        this.player = this.physics.add.sprite(150, height / 2, 'char1').setScale(0.25).setDepth(10);
        this.gun = this.add.sprite(this.player.x, this.player.y, 'gun').setOrigin(0.1, 0.5).setDepth(11);
        this.player.setCollideWorldBounds(true);
        this.physics.add.collider(this.player, this.walls);

        this.enemies = this.physics.add.group();
        this.spawnEnemy(width - 150, height * 0.25);
        this.spawnEnemy(width - 150, height * 0.75);
        
        this.enemyProjectiles = this.physics.add.group();
        this.enemyAttackTimer = this.time.addEvent({ delay: 2000, callback: this.enemyAttack, callbackScope: this, loop: true });

        this.exitZone = this.add.rectangle(width - 48, height / 2, 64, 128, 0xff0000, 0.2).setStrokeStyle(2, 0xff0000);
        this.physics.world.enable(this.exitZone);
        this.exitZone.body.enable = false;
        this.exitText = this.add.text(this.exitZone.x, this.exitZone.y, 'BLOQUEADO', { align: 'center', color: '#ff0000', fontSize: '14px' }).setOrigin(0.5);

        this.bullets = this.physics.add.group();
        this.physics.add.collider(this.bullets, this.walls, (bullet) => this.destroyBullet(bullet));
        this.physics.add.overlap(this.bullets, this.enemies, this.bulletHitEnemy, null, this);
        this.physics.add.overlap(this.player, this.enemyProjectiles, this.playerHitByProjectile, null, this);
        this.physics.add.overlap(this.bullets, this.enemyProjectiles, this.bulletHitProjectile, null, this);

        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd = this.input.keyboard.addKeys('W,S,A,D');

        this.shotAutoSound = this.sound.add('gun_shot_auto', { loop: true, volume: 0.4 });
        this.isFiringAuto = false;
        this.canFire = false;
        this.time.delayedCall(500, () => { this.canFire = true; });
        this.input.on('pointerdown', () => { if (this.canFire && !this.game.registry.get('sfxMuted')) this.sound.play('gun_shot_single', { volume: 0.5 }); });
    }

    createWall(x, y, width, height) {
        const wall = this.add.rectangle(x, y, width, height, 0x0d0d0d).setStrokeStyle(2, 0x00ff00);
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

        // --- LÓGICA DE ESCALA ADAPTATIVA ---
        const basePlayerScale = 0.25;
        const gunScaleRatio = 1.1; // El arma será un 10% más grande que el personaje

        const perspectiveScale = 1 + (this.player.y / this.scale.height - 0.5) * 0.2;
        const currentPlayerScale = basePlayerScale * perspectiveScale;
        
        this.player.setScale(currentPlayerScale);
        this.gun.setScale(currentPlayerScale * gunScaleRatio); // Escala del arma relativa al jugador
        
        this.player.setDepth(this.player.y);
        this.gun.setDepth(this.player.y + 1);
        // ------------------------------------

        const angle = Phaser.Math.Angle.Between(this.player.x, this.player.y, this.input.x, this.input.y);
        this.gun.setPosition(this.player.x, this.player.y).setRotation(angle);

        if (this.input.x < this.player.x) {
            this.player.setFlipX(true);
            this.gun.setFlipY(true);
        } else {
            this.player.setFlipX(false);
            this.gun.setFlipY(false);
        }

        if (this.canFire && this.input.activePointer.isDown) {
            if (time > (this.lastFired || 0)) {
                this.fireBullet(angle);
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

        this.enemies.getChildren().forEach(enemy => {
            if (enemy.active) {
                enemy.getData('aura').setPosition(enemy.x, enemy.y);
                this.physics.moveToObject(enemy, this.player, 80);
            }
        });
    }

    spawnEnemy(x, y) {
        const enemy = this.enemies.create(x, y, 'zombie').setScale(0.3).setCollideWorldBounds(true);
        this.physics.add.collider(enemy, this.walls);
        const aura = this.add.ellipse(x, y, 80, 80, 0xff0000, 0.3);
        this.tweens.add({ targets: aura, scaleX: 1.2, scaleY: 1.2, alpha: 0.1, duration: 1000, ease: 'Sine.easeInOut', yoyo: true, repeat: -1 });
        enemy.setData('aura', aura);
        return enemy;
    }

    enemyAttack() {
        this.enemies.getChildren().forEach(enemy => {
            if (enemy.active) {
                const angle = Phaser.Math.Angle.Between(enemy.x, enemy.y, this.player.x, this.player.y);
                const projectile = this.enemyProjectiles.create(enemy.x, enemy.y, 'toxic_ball').setScale(0.4);
                this.physics.velocityFromRotation(angle, 250, projectile.body.velocity);

                if (!this.hasShownToxicWarning) {
                    this.hasShownToxicWarning = true;
                    this.time.delayedCall(2000, this.showToxicBallPanel, [], this);
                }
            }
        });
    }

    showToxicBallPanel() {
        if (!this.scene.isActive()) return;
        this.physics.pause();
        this.shotAutoSound.stop();
        this.isFiringAuto = false;
        const { width, height } = this.scale;
        const panel = this.add.container(width / 2, height / 2).setDepth(100);
        const background = this.add.rectangle(0, 0, 500, 300, 0x000000, 0.9).setStrokeStyle(2, 0xff0000);
        const title = this.add.text(0, -120, '¡ADVERTENCIA!', { fontSize: '32px', color: '#ff0000' }).setOrigin(0.5);
        const infoText = this.add.text(0, -30, 'Las bolas tóxicas te hacen daño.\n\n¡Pero son frágiles! Puedes destruirlas con tus propios disparos.\n\nTen cuidado, su explosión es impredecible.', { fontSize: '20px', align: 'center', wordWrap: { width: 450 } }).setOrigin(0.5);
        const continueButton = this.add.text(0, 110, 'Entendido', { fontSize: '24px', backgroundColor: '#ff0000', padding: { x: 10, y: 5 } }).setOrigin(0.5).setInteractive({ useHandCursor: true });
        panel.add([background, title, infoText, continueButton]);
        continueButton.on('pointerdown', () => {
            panel.destroy();
            this.physics.resume();
        });
    }

    bulletHitEnemy(bullet, enemy) {
        this.destroyBullet(bullet);
        this.destroyEnemy(enemy);
        this.enemiesDefeated++;
        this.updateObjective();
    }

    updateObjective() {
        const remaining = this.enemiesToDefeat - this.enemiesDefeated;
        this.objectiveText.setText(`Zombies restantes: ${remaining}`);
        if (remaining <= 0) {
            this.objectiveText.setText('¡Entrenamiento completado! Ve a la salida.');
            this.objectiveText.setColor('#00ff00');
            this.unlockExit();
        }
    }

    unlockExit() {
        // --- DETENER ATAQUES DE ZOMBIES ---
        if (this.enemyAttackTimer) {
            this.enemyAttackTimer.remove();
        }
        this.exitZone.body.enable = true;
        this.exitZone.setFillStyle(0x00ff00, 0.2).setStrokeStyle(2, 0x00ff00);
        this.exitText.setText('ELEGIR\nPERSONAJE').setColor('#00ff00');
        if (!this.game.registry.get('sfxMuted')) this.sound.play('success');
        this.physics.add.overlap(this.player, this.exitZone, () => this.scene.start('CharacterSelectScene'), null, this);
    }

    fireBullet(angle) {
        const bullet = this.bullets.get(this.gun.x, this.gun.y, 'bullet_procedural');
        if (bullet) {
            bullet.setActive(true).setVisible(true).setRotation(angle).setScale(1);
            this.physics.velocityFromRotation(angle, 1200, bullet.body.velocity);
            const trail = this.add.particles(0, 0, 'bullet_procedural', { speed: 10, scale: { start: 0.8, end: 0 }, blendMode: 'ADD', lifespan: 200 });
            trail.startFollow(bullet);
            bullet.setData('trail', trail);
        }
    }

    destroyBullet(bullet) {
        bullet.getData('trail')?.destroy();
        bullet.destroy();
    }

    destroyEnemy(enemy) {
        enemy.getData('aura')?.destroy();
        enemy.destroy();
    }

    playerHitByProjectile(player, projectile) {
        projectile.destroy();
        this.cameras.main.shake(50, 0.01);
    }

    bulletHitProjectile(bullet, projectile) {
        const explosionX = projectile.x;
        const explosionY = projectile.y;
        this.destroyBullet(bullet);
        projectile.destroy();
        const particles = this.add.particles(explosionX, explosionY, 'toxic_ball', { speed: 100, scale: { start: 0.5, end: 0 }, blendMode: 'ADD', lifespan: 300, gravityY: 200, emitting: false });
        particles.emitParticle(10);
        this.time.delayedCall(300, () => particles.destroy());
    }
}