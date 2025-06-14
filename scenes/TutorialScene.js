// scenes/TutorialScene.js
class TutorialScene extends Phaser.Scene {
    constructor() {
        super({ key: 'TutorialScene' });
    }

    create() {
        const { width, height } = this.scale;
        this.cameras.main.setBackgroundColor('#333333'); // Un fondo gris oscuro

        // --- NUEVO DISEÑO DE LA SALA ---
        // Creamos un grupo de paredes estáticas
        this.walls = this.physics.add.staticGroup();
        // Paredes superior e inferior
        this.walls.create(width / 2, 10, 'wall').setScale(width / 64, 1).refreshBody();
        this.walls.create(width / 2, height - 10, 'wall').setScale(width / 64, 1).refreshBody();
        // Paredes laterales
        this.walls.create(10, height / 2, 'wall').setScale(1, height / 64).refreshBody();
        // Obstáculos internos
        this.walls.create(width * 0.3, height * 0.3, 'wall').setScale(4, 1).refreshBody();
        this.walls.create(width * 0.3, height * 0.7, 'wall').setScale(4, 1).refreshBody();
        this.walls.create(width * 0.6, height * 0.5, 'wall').setScale(1, 5).refreshBody();

        // Instrucciones en un área designada
        this.add.rectangle(width / 2, 60, 700, 80, 0x000000, 0.5);
        this.add.text(width / 2, 40, 'Usa [W,A,S,D] o [FLECHAS] para moverte. [RATÓN] para apuntar. [CLIC] para disparar.', { fontSize: '20px', color: '#ffffff' }).setOrigin(0.5);
        this.add.text(width / 2, 75, 'Ve a la zona de SALIDA para empezar.', { fontSize: '20px', color: '#00ff00' }).setOrigin(0.5);

        // Jugador y Pistola
        this.player = this.physics.add.sprite(150, height / 2, 'player').setScale(0.3).setCollideWorldBounds(true);
        // --- ARMA MUCHO MÁS GRANDE Y VISIBLE ---
        this.gun = this.add.sprite(this.player.x, this.player.y, 'gun').setScale(0.25).setOrigin(0.1, 0.5);
        this.player.setCollideWorldBounds(true);
        this.physics.add.collider(this.player, this.walls);

        // --- ZOMBIES MÁS GRANDES ---
        this.targets = this.physics.add.staticGroup();
        const target1 = this.targets.create(width - 150, height / 2 - 150, 'zombie').setScale(0.25).refreshBody();
        const target2 = this.targets.create(width - 150, height / 2 + 150, 'zombie').setScale(0.25).refreshBody();
        target1.setData('hit', false);
        target2.setData('hit', false);

        // Salida
        const exitZone = this.add.zone(width - 50, 50, 100, 100);
        this.physics.world.enable(exitZone);
        this.add.text(exitZone.x, exitZone.y, 'SALIDA', { align: 'center', color: '#00ff00', fontSize: '24px' }).setOrigin(0.5);
        this.physics.add.overlap(this.player, exitZone, () => this.scene.start('LevelSelectScene'), null, this);

        // Lógica de sonido y disparo
        this.bullets = this.physics.add.group();
        this.physics.add.collider(this.bullets, this.walls, (bullet) => bullet.destroy());
        this.physics.add.overlap(this.bullets, this.targets, (bullet, target) => {
            bullet.destroy();
            if (!target.getData('hit')) {
                target.setAlpha(0.5);
                target.setData('hit', true);
            }
        }, null, this);

        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd = this.input.keyboard.addKeys('W,S,A,D');

        // --- NUEVA LÓGICA DE SONIDO DE DISPARO ---
        this.shotAutoSound = this.sound.add('gun_shot_auto', { loop: true, volume: 0.4 });
        this.isFiringAuto = false;
    }

    update(time) {
        const speed = 300;
        this.player.setVelocity(0);
        if (this.cursors.left.isDown || this.wasd.A.isDown) this.player.setVelocityX(-speed);
        else if (this.cursors.right.isDown || this.wasd.D.isDown) this.player.setVelocityX(speed);
        if (this.cursors.up.isDown || this.wasd.W.isDown) this.player.setVelocityY(-speed);
        else if (this.cursors.down.isDown || this.wasd.S.isDown) this.player.setVelocityY(speed);

        const angle = Phaser.Math.Angle.Between(this.player.x, this.player.y, this.input.x, this.input.y);
        this.player.rotation = angle;
        this.gun.setPosition(this.player.x, this.player.y).setRotation(angle);

        if (this.input.activePointer.isDown) {
            if (time > (this.lastFired || 0)) {
                const bullet = this.bullets.create(this.gun.x, this.gun.y, 'bullet');
                this.physics.velocityFromRotation(angle, 800, bullet.body.velocity);
                this.lastFired = time + 100; // Cadencia de disparo para ráfaga

                // Lógica de sonido de ráfaga
                if (!this.isFiringAuto && !this.game.registry.get('sfxMuted')) {
                    this.shotAutoSound.play();
                    this.isFiringAuto = true;
                }
            }
        } else {
            // Si se suelta el clic
            if (this.isFiringAuto) {
                this.shotAutoSound.stop();
                this.isFiringAuto = false;
            }
        }
        
        // Lógica para el sonido de un solo clic (se activa al presionar)
        this.input.off('pointerdown').on('pointerdown', () => {
            if (!this.game.registry.get('sfxMuted')) {
                this.sound.play('gun_shot_single', { volume: 0.5 });
            }
        });
    }
}