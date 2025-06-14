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
        this.cameras.main.setBackgroundColor('#1e1e1e'); // Fondo de editor de código oscuro

        // --- NUEVO DISEÑO PROCEDURAL ---
        // Fondo de rejilla sutil
        this.add.grid(width / 2, height / 2, width, height, 32, 32, 0xffffff, 0.05);

        // Paredes
        this.walls = this.physics.add.staticGroup();
        this.createWall(width / 2, 16, width, 32); // Superior
        this.createWall(width / 2, height - 16, width, 32); // Inferior
        this.createWall(16, height / 2, 32, height); // Izquierda
        this.createWall(width - 16, height / 2, 32, height); // Derecha

        // Obstáculos internos
        this.createWall(width * 0.3, height * 0.5, 300, 32);
        this.createWall(width * 0.7, height * 0.25, 32, 200);
        this.createWall(width * 0.7, height * 0.75, 32, 200);

        // Instrucciones
        this.add.text(width / 2, 60, 'SIMULACIÓN DE COMBATE', { fontSize: '32px', color: '#00ff00', fontFamily: '"Courier New", monospace' }).setOrigin(0.5);

        // Jugador y Pistola
        this.player = this.physics.add.sprite(150, height / 2, 'char1').setScale(0.25).setDepth(10);
        this.gun = this.add.sprite(this.player.x, this.player.y, 'gun').setScale(0.3).setOrigin(0.1, 0.5).setDepth(11);
        this.player.setCollideWorldBounds(true);
        this.physics.add.collider(this.player, this.walls);

        // Zombies
        this.enemies = this.physics.add.group();
        this.zombie1 = this.enemies.create(width - 150, height * 0.25, 'zombie').setScale(0.25).setCollideWorldBounds(true);
        this.zombie2 = this.enemies.create(width - 150, height * 0.75, 'zombie').setScale(0.25).setCollideWorldBounds(true);
        this.physics.add.collider(this.enemies, this.walls);
        this.physics.add.collider(this.enemies, this.enemies);
        
        this.enemyProjectiles = this.physics.add.group();
        this.time.addEvent({ delay: 2500, callback: () => { this.enemies.getChildren().forEach(enemy => { if (enemy.active) this.enemyShoot(enemy); }); }, loop: true });

        // Salida
        const exitZone = this.add.rectangle(width - 48, height / 2, 64, 128, 0x00ff00, 0.2).setStrokeStyle(2, 0x00ff00);
        this.physics.world.enable(exitZone);
        exitZone.body.setAllowGravity(false);
        this.add.text(exitZone.x, exitZone.y, 'ELEGIR\nPERSONAJE', { align: 'center', color: '#00ff00', fontSize: '14px' }).setOrigin(0.5);
        this.physics.add.overlap(this.player, exitZone, () => this.scene.start('CharacterSelectScene'), null, this);

        // Lógica de disparo y colisiones
        this.bullets = this.physics.add.group();
        this.physics.add.collider(this.bullets, this.walls, (bullet) => bullet.destroy());
        this.physics.add.overlap(this.bullets, this.enemies, (bullet, enemy) => {
            bullet.destroy();
            enemy.destroy();
        }, null, this);
        this.physics.add.overlap(this.player, this.enemyProjectiles, (player, projectile) => {
            projectile.destroy();
            this.cameras.main.shake(50, 0.01);
        }, null, this);

        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd = this.input.keyboard.addKeys('W,S,A,D');

        this.shotAutoSound = this.sound.add('gun_shot_auto', { loop: true, volume: 0.4 });
        this.isFiringAuto = false;
    }

    // Función para crear paredes fácilmente
    createWall(x, y, width, height) {
        const wall = this.add.rectangle(x, y, width, height, 0x0d0d0d).setStrokeStyle(2, 0x00ff00);
        this.walls.add(wall);
    }

    enemyShoot(enemy) {
        if (!enemy || !enemy.active) return;
        const projectile = this.enemyProjectiles.create(enemy.x, enemy.y, 'toxic_ball').setScale(0.4);
        this.physics.moveToObject(projectile, this.player, 250);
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
                // --- BALA CON TAMAÑO CORREGIDO ---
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
        
        this.input.off('pointerdown').on('pointerdown', () => {
            if (!this.game.registry.get('sfxMuted')) {
                this.sound.play('gun_shot_single', { volume: 0.5 });
            }
        });

        // IA de Zombies mejorada
        this.enemies.getChildren().forEach(enemy => {
            if (enemy.active) {
                enemy.rotation = Phaser.Math.Angle.Between(enemy.x, enemy.y, this.player.x, this.player.y);
                const distance = Phaser.Math.Distance.Between(enemy.x, enemy.y, this.player.x, this.player.y);
                // Si el jugador está lejos, se acerca. Si está cerca, mantiene la distancia.
                if (distance > 300) {
                    this.physics.moveToObject(enemy, this.player, 80);
                } else {
                    enemy.body.setVelocity(0);
                }
            }
        });
    }
}