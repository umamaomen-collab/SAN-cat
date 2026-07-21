/**
 * Player.js
 * -----------------------------------------------------------------------
 * Nhân vật San.
 * QUAN TRỌNG: Sprite của nhân vật LUÔN LUÔN là file ảnh gốc (assets/san.jpg).
 * Class này KHÔNG được thay đổi ảnh gốc - mọi "animation" chỉ là tween
 * (scale / rotation / position), không swap frame, không đổi texture.
 * -----------------------------------------------------------------------
 */
class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'san');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    // ---- Kích thước nhân vật (~110~130px chiều cao) ----
    const targetHeight = 120;
    const scale = targetHeight / this.height;
    this.setScale(scale);

    // Hitbox nhỏ hơn ảnh một chút để va chạm mượt hơn (ảnh có nền/đuôi thừa)
    this.body.setSize(this.width * 0.55, this.height * 0.8);
    this.body.setOffset(this.width * 0.22, this.height * 0.15);

    this.setCollideWorldBounds(false);
    this.setDragX(900);
    this.setMaxVelocity(260, 700);

    this.scene = scene;
    this.isDead = false;
    this.facing = 1;
    this.onGroundLastFrame = false;

    this.baseScaleX = scale;
    this.baseScaleY = scale;

    this.moveSpeed = 220;
    this.jumpVelocity = -880; // apex ~= 220px voi gravity 1750 (v^2 = 2*g*h)

    this._startIdleTween();
  }

  // -----------------------------------------------------------------
  // Tween animations (KHÔNG đổi ảnh gốc)
  // -----------------------------------------------------------------
  _killBodyTweens() {
    this.scene.tweens.killTweensOf(this);
  }

  _startIdleTween() {
    this._killBodyTweens();
    this.setRotation(0);
    this.idleTween = this.scene.tweens.add({
      targets: this,
      scaleY: this.baseScaleY * 1.04,
      scaleX: this.baseScaleX * 0.98,
      duration: 550,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
    this.swayTween = this.scene.tweens.add({
      targets: this,
      angle: this.facing >= 0 ? 2 : -2,
      duration: 700,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
  }

  _startRunTween() {
    this._killBodyTweens();
    this.angle = this.facing >= 0 ? -4 : 4;
    this.runTween = this.scene.tweens.add({
      targets: this,
      scaleY: this.baseScaleY * 0.92,
      scaleX: this.baseScaleX * 1.05,
      duration: 140,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
  }

  _startJumpTween() {
    this._killBodyTweens();
    this.setScale(this.baseScaleX, this.baseScaleY);
    this.jumpTween = this.scene.tweens.add({
      targets: this,
      angle: this.facing >= 0 ? -8 : 8,
      duration: 180,
      ease: 'Sine.easeOut'
    });
    // Đuôi rung nhẹ -> mô phỏng bằng rung scaleX nhỏ
    this.tailTween = this.scene.tweens.add({
      targets: this,
      scaleX: this.baseScaleX * 1.03,
      duration: 90,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
  }

  // -----------------------------------------------------------------
  update(cursors, pointerJump) {
    if (this.isDead) return;

    const onGround = this.body.blocked.down || this.body.touching.down;

    // ---- Di chuyển ngang ----
    let moving = false;
    if (cursors.left.isDown) {
      this.setVelocityX(-this.moveSpeed);
      this.facing = -1;
      this.setFlipX(true);
      moving = true;
    } else if (cursors.right.isDown) {
      this.setVelocityX(this.moveSpeed);
      this.facing = 1;
      this.setFlipX(false);
      moving = true;
    }

    // ---- Nhảy ----
    const wantsJump = Phaser.Input.Keyboard.JustDown(cursors.jumpKey) || pointerJump();
    if (wantsJump && onGround) {
      this.setVelocityY(this.jumpVelocity);
      this.scene.sound && this.scene.playSfx && this.scene.playSfx('jump');
      this.scene.spawnParticles && this.scene.spawnParticles(this.x, this.y + this.height * this.baseScaleY * 0.4, 'jump');
    }

    // ---- Chuyển animation theo trạng thái ----
    if (!onGround) {
      if (this.animState !== 'jump') {
        this.animState = 'jump';
        this._startJumpTween();
      }
    } else {
      if (!this.onGroundLastFrame) {
        // vừa chạm đất
        this.scene.spawnParticles && this.scene.spawnParticles(this.x, this.y + this.height * this.baseScaleY * 0.45, 'land');
        this.setScale(this.baseScaleX, this.baseScaleY);
      }
      if (moving) {
        if (this.animState !== 'run') {
          this.animState = 'run';
          this._startRunTween();
        }
      } else {
        if (this.animState !== 'idle') {
          this.animState = 'idle';
          this._startIdleTween();
        }
      }
    }

    this.onGroundLastFrame = onGround;
  }

  die() {
    if (this.isDead) return;
    this.isDead = true;
    this._killBodyTweens();
    this.setVelocity(0, 0);
    this.scene.cameras.main.shake(200, 0.01);
    this.scene.playSfx && this.scene.playSfx('dead');
  }

  respawn(x, y) {
    this.isDead = false;
    this.setPosition(x, y);
    this.setVelocity(0, 0);
    this.setScale(this.baseScaleX, this.baseScaleY);
    this.setAngle(0);
    this.animState = 'idle';
    this._startIdleTween();
  }
}
