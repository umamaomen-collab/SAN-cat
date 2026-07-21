/**
 * main.js
 * -----------------------------------------------------------------------
 * Cấu hình Phaser.Game + BootScene (preload) + PlayScene (gameplay chính).
 * -----------------------------------------------------------------------
 */

// ============================ BOOT SCENE ============================
class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload() {
    // Sprite nhân vật - BẮT BUỘC dùng đúng file ảnh gốc, không thay đổi.
    this.load.image('san', 'assets/san.jpg');

    // Âm thanh (đặt sẵn chỗ để dễ thay bằng file thật).
    // Nếu file không tồn tại, game vẫn chạy bình thường (catch lỗi ở playSfx).
    this.load.audio('jump', ['assets/jump.wav']);
    this.load.audio('dead', ['assets/dead.wav']);
    this.load.audio('win', ['assets/win.wav']);
    this.load.audio('bgm', ['assets/bgm.mp3']);

    this.load.on('loaderror', () => { /* bỏ qua asset âm thanh còn thiếu */ });
  }

  create() {
    this.scene.start('PlayScene');
    this.scene.launch('UIScene');
  }
}

// ============================ PLAY SCENE ============================
class PlayScene extends Phaser.Scene {
  constructor() {
    super('PlayScene');
  }

  init() {
    this.currentLevelIndex = 0;
    this.deaths = 0;
    this.pointerJumpFlag = false;
  }

  create() {
    this.cameras.main.setBackgroundColor('#87ceeb');

    this.levelManager = new LevelManager(this);
    this._buildLevel(this.currentLevelIndex);

    // ---- Input ----
    this.cursors = this.input.keyboard.createCursorKeys();
    this.cursors.jumpKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.input.on('pointerdown', () => { this.pointerJumpFlag = true; });

    // ---- UI scene reference ----
    this.uiScene = this.scene.get('UIScene');
    this._syncHud();

    // ---- BGM (an toàn nếu thiếu file) ----
    this.playBgm();
  }

  // -----------------------------------------------------------------
  _buildLevel(index) {
    const data = this.levelManager.build(index);

    // Xoá player cũ nếu có (khi sang level mới)
    if (this.player) this.player.destroy();

    this.player = new Player(this, data.spawn.x, data.spawn.y);
    this.levelManager.resetCheckpoint(data.spawn);

    this.cameras.main.startFollow(this.player, true, 0.08, 0.08);
    this.cameras.main.setDeadzone(80, 100);

    // ---- Colliders ----
    this.physics.add.collider(this.player, this.levelManager.platforms);
    this.physics.add.collider(this.player, this.levelManager.crates);
    this.physics.add.collider(this.player, this.levelManager.movingPlatforms);

    this.physics.add.overlap(this.player, this.levelManager.spikes, () => this._killPlayer());
    this.physics.add.overlap(this.player, this.levelManager.checkpointFlag, () => this._onCheckpoint());
    this.physics.add.overlap(this.player, this.levelManager.goal, () => this._onGoal());

    // Lưu vị trí trước đó của moving platforms để "mang" player theo
    this._prevMovingPos = this.levelManager._movingDefs.map(m => ({ x: m.obj.x, y: m.obj.y }));

    this.worldWidth = data.worldWidth;
    this._syncHud();
  }

  // -----------------------------------------------------------------
  update() {
    if (!this.player) return;

    const pointerJump = () => {
      if (this.pointerJumpFlag) {
        this.pointerJumpFlag = false;
        return true;
      }
      return false;
    };

    this.player.update(this.cursors, pointerJump);

    // ---- Mang player theo platform di chuyển ----
    this.levelManager._movingDefs.forEach((m, i) => {
      const prev = this._prevMovingPos[i];
      const dx = m.obj.x - prev.x;
      const dy = m.obj.y - prev.y;
      const standingOn = this.physics.world.overlap(this.player, m.obj) &&
        this.player.body.bottom <= m.obj.body.top + 10 &&
        this.player.body.blocked.down;
      if (standingOn && (dx !== 0 || dy !== 0)) {
        this.player.x += dx;
        this.player.y += dy;
      }
      prev.x = m.obj.x;
      prev.y = m.obj.y;
    });

    // ---- Rơi xuống hố ----
    if (this.player.y > 700 && !this.player.isDead) {
      this._killPlayer();
    }

    // ---- Cập nhật thanh tiến trình ----
    const data = this.levelManager.data;
    const ratio = Phaser.Math.Clamp(this.player.x / data.goalX, 0, 1);
    this.uiScene.setProgress(ratio);
  }

  // -----------------------------------------------------------------
  _killPlayer() {
    if (this.player.isDead) return;
    this.player.die();
    this.deaths++;
    this._syncHud();

    this.time.delayedCall(500, () => {
      const cp = this.levelManager.checkpointPos;
      this.player.respawn(cp.x, cp.y);
    });
  }

  _onCheckpoint() {
    const data = this.levelManager.data;
    this.levelManager.checkpointPos = { x: data.checkpointX, y: GROUND_Y - 100 };
  }

  _onGoal() {
    if (this._goalReached) return;
    this._goalReached = true;

    this.spawnParticles(this.player.x, this.player.y, 'goal');
    this.player.setVelocity(0, 0);
    this.player.body.moves = false;

    const isLastLevel = this.currentLevelIndex >= this.levelManager.totalLevels - 1;

    if (isLastLevel) {
      this.playSfx('win');
      this.uiScene.showWin(() => this._restartGame());
    } else {
      this.uiScene.showLevelComplete(() => this._nextLevel());
    }
  }

  _nextLevel() {
    this._goalReached = false;
    this.currentLevelIndex++;
    this._buildLevel(this.currentLevelIndex);
  }

  _restartGame() {
    this._goalReached = false;
    this.currentLevelIndex = 0;
    this.deaths = 0;
    this._buildLevel(0);
  }

  _syncHud() {
    if (!this.uiScene) return;
    this.uiScene.setLevel(this.currentLevelIndex + 1);
    this.uiScene.setDeaths(this.deaths);
  }

  // -----------------------------------------------------------------
  // Âm thanh & particle (an toàn nếu thiếu asset)
  // -----------------------------------------------------------------
  playSfx(key) {
    try {
      if (this.sound.get(key) || this.cache.audio.exists(key)) {
        this.sound.play(key, { volume: 0.6 });
      }
    } catch (e) { /* thiếu file âm thanh -> bỏ qua */ }
  }

  playBgm() {
    try {
      if (this.cache.audio.exists('bgm') && !this.sound.get('bgm')) {
        this.sound.play('bgm', { loop: true, volume: 0.3 });
      }
    } catch (e) { /* thiếu file bgm -> bỏ qua */ }
  }

  spawnParticles(x, y, type) {
    const colors = { jump: 0xffffff, land: 0xd9c39a, goal: 0xffd23f };
    const color = colors[type] || 0xffffff;
    for (let i = 0; i < 8; i++) {
      const p = this.add.circle(x, y, Phaser.Math.Between(2, 4), color, 0.9);
      const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const dist = Phaser.Math.Between(20, 50);
      this.tweens.add({
        targets: p,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist - 10,
        alpha: 0,
        duration: 400,
        ease: 'Cubic.easeOut',
        onComplete: () => p.destroy()
      });
    }
  }
}

// ============================ GAME CONFIG ============================
const config = {
  type: Phaser.AUTO,
  width: 960,
  height: 600,
  parent: 'game-container',
  backgroundColor: '#87ceeb',
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 1750 }, // gravity vừa phải, jump ~220px với jumpVelocity -620
      debug: false
    }
  },
  fps: {
    target: 60,
    forceSetTimeOut: false
  },
  scene: [BootScene, PlayScene, UIScene]
};

window.addEventListener('load', () => {
  new Phaser.Game(config);
});
