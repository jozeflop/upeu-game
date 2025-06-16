// scenes/levels/Level1Scene.js
class Level1Scene extends Phaser.Scene {
    constructor() {
        super({ key: 'Level1Scene' });
        this.level = 1;
    }

    create() {
        this.isGameOver = false;

        if (this.sound.context.state === 'suspended') {
            this.sound.context.resume();
        }

        const { width, height } = this.scale;
        this.scene.launch('UIScene', { levelScene: this });

        this.difficulty = this.game.registry.get('difficulty') || { name: 'Estudiante', spawnRate: 3000, speed: 80, damage: 10, accuracy: 0.5, attackRate: 2500 };
        
        let objectiveCount = 10;
        if (this.difficulty.name === 'Docente') objectiveCount = 20;
        if (this.difficulty.name === 'Ingeniero') objectiveCount = 15;
        this.enemiesToDefeat = objectiveCount;
        this.enemiesDefeated = 0;

        this.objectiveText = this.add.text(width / 2, 60, `Objetivo: Elimina a ${this.enemiesToDefeat} zombies`, { fontSize: '24px', color: '#ff5722', fontFamily: '"Courier New", monospace' }).setOrigin(0.5);
        this.remainingText = this.add.text(width / 2, 90, `Zombies restantes: ${this.enemiesToDefeat}`, { fontSize: '20px', color: '#ffffff', fontFamily: '"Courier New", monospace' }).setOrigin(0.5);

        this.cameras.main.setBackgroundColor('#1e1e1e');
        this.add.grid(width / 2, height / 2, width, height, 64, 64, 0xffffff, 0.05);

        this.walls = this.physics.add.staticGroup();
        this.createWall(width / 2, 16, width, 32);
        this.createWall(width / 2, height - 16, width, 32);
        this.createWall(16, height / 2, 32, height);
        this.createWall(width - 16, height * 0.25, 32, height * 0.5);
        this.createWall(width - 16, height * 0.75 + 64, 32, height * 0.5 - 64);
        for (let i = 0; i < 4; i++) {
            this.createWall(width * 0.25, 128 + i * 128, 256, 32);
            this.createWall(width * 0.75, 128 + i * 128, 256, 32);
        }
        this.createWall(width * 0.5, height * 0.3, 128, 96);
        this.createWall(width * 0.5, height * 0.7, 128, 96);

        this.music = this.sound.add('ambient_music', { loop: true, volume: 0.4 });
        if (!this.game.registry.get('musicMuted')) {
            this.music.play();
        }

        this.exitZone = this.add.rectangle(width - 32, height / 2, 64, 128, 0xff0000, 0.2).setStrokeStyle(2, 0xff0000);
        this.physics.world.enable(this.exitZone);
        this.exitZone.body.enable = false;
        this.exitText = this.add.text(this.exitZone.x, this.exitZone.y + 50, 'BLOQUEADO', {color: '#ff0000'}).setOrigin(0.5);

        const selectedCharKey = this.game.registry.get('selectedCharacterKey') || 'char1';
        this.player = this.physics.add.sprite(100, height / 2, selectedCharKey).setScale(0.3).setDepth(10);
        
        const selectedWeaponKey = this.game.registry.get('selectedWeaponKey') || 'gun';
        
        this.gun = this.add.sprite(this.player.x, this.player.y, selectedWeaponKey)
            .setOrigin(0.1, 0.5)
            .setDepth(11);

        // --- SOLUCIÓN RAÍZ: Escalar el arma a un tamaño fijo y consistente ---
        // Se establece un ancho deseado (ej. 80 píxeles) y se calcula la escala para mantener la proporción.
        const desiredWidth = 80;
        this.gun.setScale(desiredWidth / this.gun.width);
        
        this.player.setCollideWorldBounds(true);
        this.physics.add.collider(this.player, this.walls);

        this.bullets = this.physics.add.group({ runChildUpdate: true });
        this.enemies = this.physics.add.group();
        this.enemyProjectiles = this.physics.add.group();

        this.physics.add.collider(this.enemies, this.walls);
        this.physics.add.collider(this.enemies, this.enemies);
        this.physics.add.collider(this.bullets, this.walls, (bullet) => this.destroyBullet(bullet));
        this.physics.add.overlap(this.bullets, this.enemies, this.bulletHitEnemy, null, this);
        this.physics.add.overlap(this.player, this.enemies, this.playerHitEnemy, null, this);
        this.physics.add.overlap(this.player, this.enemyProjectiles, this.playerHitByProjectile, null, this);
        this.physics.add.overlap(this.bullets, this.enemyProjectiles, this.bulletHitProjectile, null, this);

        this.spawnTimer = this.time.addEvent({ delay: this.difficulty.spawnRate, callback: this.spawnEnemyFromRandomEdge, callbackScope: this, loop: true });
        this.enemyAttackTimer = this.time.addEvent({ delay: this.difficulty.attackRate, callback: this.enemyAttack, callbackScope: this, loop: true });

        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd = this.input.keyboard.addKeys('W,S,A,D');

        this.shotAutoSound = this.sound.add('gun_shot_auto', { loop: true, volume: 0.4 });
        this.isFiringAuto = false;
        this.canFire = false;
        this.time.delayedCall(500, () => { this.canFire = true; });
        this.input.on('pointerdown', () => { if (this.canFire && !this.game.registry.get('sfxMuted')) this.sound.play('gun_shot_single', { volume: 0.5 }); });
    }

    updateObjective() {
        const remaining = this.enemiesToDefeat - this.enemiesDefeated;
        if (remaining > 0) {
            this.remainingText.setText(`Zombies restantes: ${remaining}`);
        } else {
            this.objectiveText.setText('¡Salida Desbloqueada!').setColor('#00ff00');
            this.remainingText.setVisible(false);
            this.unlockExit();
        }
    }
    
    createWall(x, y, width, height) {
        const wall = this.add.rectangle(x, y, width, height, 0x5d4037).setStrokeStyle(2, 0x8d6e63);
        this.walls.add(wall);
    }

    update(time) {
        if (this.isGameOver) return;
        const speed = 300;
        this.player.setVelocity(0);
        if (this.cursors.left.isDown || this.wasd.A.isDown) this.player.setVelocityX(-speed);
        else if (this.cursors.right.isDown || this.wasd.D.isDown) this.player.setVelocityX(speed);
        if (this.cursors.up.isDown || this.wasd.W.isDown) this.player.setVelocityY(-speed);
        else if (this.cursors.down.isDown || this.wasd.S.isDown) this.player.setVelocityY(speed);
        
        // --- CORRECCIÓN: Se elimina el re-escalado del arma en el update ---
        // La escala del jugador sigue cambiando para el efecto de perspectiva.
        const basePlayerScale = 0.25;
        const perspectiveScale = 1 + (this.player.y / this.scale.height - 0.5) * 0.2;
        this.player.setScale(basePlayerScale * perspectiveScale);

        this.player.setDepth(this.player.y);
        this.gun.setDepth(this.player.y + 1);
        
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
                this.physics.moveToObject(enemy, this.player, this.difficulty.speed);
            }
        });
    }

      // --- MÉTODO fireBullet() MODIFICADO ---
      fireBullet(angle) {
        const selectedWeaponKey = this.game.registry.get('selectedWeaponKey') || 'gun';
        let bullet, trail;

        if (selectedWeaponKey === 'mini-uzi') {
            // Lógica de disparo para la Uzi
            bullet = this.bullets.get(this.gun.x, this.gun.y, 'uzi_bullet_procedural');
            if (bullet) {
                bullet.setActive(true).setVisible(true).setRotation(angle).setScale(1);
                this.physics.velocityFromRotation(angle, 1400, bullet.body.velocity); // Más rápida
                trail = this.add.particles(0, 0, 'uzi_bullet_procedural', {
                    speed: 20,
                    scale: { start: 1, end: 0 },
                    blendMode: 'ADD',
                    lifespan: 150 // Estela más corta
                });
            }
        } else {
            // Lógica de disparo para el AK-47 (y cualquier otra arma por defecto)
            bullet = this.bullets.get(this.gun.x, this.gun.y, 'bullet_procedural');
            if (bullet) {
                bullet.setActive(true).setVisible(true).setRotation(angle).setScale(1);
                this.physics.velocityFromRotation(angle, 1200, bullet.body.velocity);
                trail = this.add.particles(0, 0, 'bullet_procedural', {
                    speed: 10,
                    scale: { start: 0.8, end: 0 },
                    blendMode: 'ADD',
                    lifespan: 200
                });
            }
        }

        if (bullet && trail) {
            trail.startFollow(bullet);
            bullet.setData('trail', trail);
        }
    }

    spawnEnemy(x, y) {
        const enemy = this.enemies.create(x, y, 'zombie').setScale(0.3).setCollideWorldBounds(true);
        this.physics.add.collider(enemy, this.walls);
        const aura = this.add.ellipse(x, y, 80, 80, 0xff0000, 0.3);
        this.tweens.add({ targets: aura, scaleX: 1.2, scaleY: 1.2, alpha: 0.1, duration: 1000, ease: 'Sine.easeInOut', yoyo: true, repeat: -1 });
        enemy.setData('aura', aura);
        return enemy;
    }

    spawnEnemyFromRandomEdge() {
        const edge = Phaser.Math.Between(0, 3);
        let x, y;
        switch (edge) {
            case 0: x = -20; y = Phaser.Math.Between(0, this.scale.height); break;
            case 1: x = this.scale.width + 20; y = Phaser.Math.Between(0, this.scale.height); break;
            case 2: x = Phaser.Math.Between(0, this.scale.width); y = -20; break;
            case 3: x = this.scale.width + 20; y = this.scale.height + 20; break;
        }
        this.spawnEnemy(x, y);
    }

    enemyAttack() {
        if (this.isGameOver) return;
        this.enemies.getChildren().forEach(enemy => {
            if (enemy.active) {
                const angle = Phaser.Math.Angle.Between(enemy.x, enemy.y, this.player.x, this.player.y);
                const spread = (1 - this.difficulty.accuracy) * (Math.PI / 4);
                const finalAngle = angle + Phaser.Math.FloatBetween(-spread, spread);
                const projectile = this.enemyProjectiles.create(enemy.x, enemy.y, 'toxic_ball').setScale(0.4);
                this.physics.velocityFromRotation(finalAngle, 300, projectile.body.velocity);
            }
        });
    }

    destroyBullet(bullet) {
        bullet.getData('trail')?.destroy();
        bullet.destroy();
    }

    destroyEnemy(enemy) {
        enemy.getData('aura')?.destroy();
        enemy.destroy();
    }

    bulletHitEnemy(bullet, enemy) {
        this.destroyBullet(bullet);
        this.destroyEnemy(enemy);
        this.enemiesDefeated++;
        this.updateObjective();
        this.events.emit('addScore', 10);
    }

    playerHitEnemy(player, enemy) {
        if (this.isGameOver) return;
        this.cameras.main.shake(100, 0.02);
        this.events.emit('loseHealth', this.difficulty.damage);
        this.destroyEnemy(enemy);
        if (this.registry.get('health') <= 0) {
            this.gameOver();
        }
    }

    playerHitByProjectile(player, projectile) {
        if (this.isGameOver) return;
        this.cameras.main.shake(100, 0.02);
        this.events.emit('loseHealth', this.difficulty.damage);
        projectile.destroy();
        if (this.registry.get('health') <= 0) {
            this.gameOver();
        }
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

    unlockExit() {
        if (this.spawnTimer) this.spawnTimer.remove();
        if (this.enemyAttackTimer) this.enemyAttackTimer.remove();
        this.exitZone.body.enable = true;
        this.exitZone.setFillStyle(0x00ff00, 0.2).setStrokeStyle(2, 0x00ff00);
        this.exitText.setText('SALIDA').setColor('#00ff00');
        if (!this.game.registry.get('sfxMuted')) this.sound.play('success');
        this.physics.add.overlap(this.player, this.exitZone, this.reachExit, null, this);
    }

    gameOver() {
        if (this.isGameOver) return;
        this.isGameOver = true;
        this.music?.stop();
        this.shotAutoSound?.stop();
        this.spawnTimer?.remove();
        this.enemyAttackTimer?.remove();
        if (this.player.active) this.player.destroy();
        if (this.gun.active) this.gun.destroy();
        this.enemies.getChildren().forEach(enemy => this.destroyEnemy(enemy));
        this.enemyProjectiles.clear(true, true);
        this.bullets.clear(true, true);
        this.events.emit('gameOver');
    }

    reachExit() {
        const currentUnlocked = this.game.registry.get('unlockedLevels');
        if (this.level >= currentUnlocked) {
            this.game.registry.set('unlockedLevels', this.level + 1);
        }
        this.music?.stop();
        this.shotAutoSound?.stop();
        this.scene.stop();
        this.scene.get('UIScene').scene.stop();
        this.scene.start('LevelSelectScene');
    }
}