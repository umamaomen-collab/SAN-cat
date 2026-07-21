/**
 * ui.js
 * -----------------------------------------------------------------------
 * UIScene chạy song song với PlayScene, hiển thị HUD (level, số lần chết,
 * thanh tiến trình) và các overlay "Level Complete!" / "YOU WIN!".
 * -----------------------------------------------------------------------
 */
class UIScene extends Phaser.Scene {
  constructor() {
    super('UIScene');
  }

  create() {
    const { width, height } = this.scale;

    // ---- Góc trái: Level ----
    this.levelText = this.add.text(20, 16, 'Level 1', {
      fontSize: '22px', fontStyle: 'bold', color: '#ffffff'
    }).setScrollFactor(0);

    // ---- Góc phải: Số lần chết ----
    this.deathText = this.add.text(width - 20, 16, 'Deaths: 0', {
      fontSize: '22px', fontStyle: 'bold', color: '#ffffff'
    }).setOrigin(1, 0).setScrollFactor(0);

    // ---- Giữa: thanh tiến trình ----
    const barW = 260;
    this.progressBg = this.add.rectangle(width / 2, 26, barW, 14, 0x000000, 0.4)
      .setStrokeStyle(2, 0xffffff, 0.6).setScrollFactor(0);
    this.progressBar = this.add.rectangle(width / 2 - barW / 2, 26, 2, 10, 0x2ec4b6)
      .setOrigin(0, 0.5).setScrollFactor(0);
    this.progressBarWidth = barW - 4;

    this.overlay = null;
    this.events.emit('ui-ready');
  }

  setLevel(n) {
    this.levelText.setText(`Level ${n}`);
  }

  setDeaths(n) {
    this.deathText.setText(`Deaths: ${n}`);
  }

  setProgress(ratio) {
    ratio = Phaser.Math.Clamp(ratio, 0, 1);
    this.progressBar.width = Math.max(2, this.progressBarWidth * ratio);
  }

  showLevelComplete(onNext) {
    this._showOverlay('Level Complete!', 'Tiếp tục', onNext);
  }

  showWin(onRestart) {
    this._showOverlay('YOU WIN!', 'Play Again', onRestart);
  }

  _showOverlay(title, btnLabel, onClick) {
    const { width, height } = this.scale;
    if (this.overlay) this.overlay.destroy();

    this.overlay = this.add.container(0, 0).setScrollFactor(0);

    const bg = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.55);
    const panel = this.add.rectangle(width / 2, height / 2, 420, 220, 0x1a1a2e, 0.95)
      .setStrokeStyle(3, 0x2ec4b6);
    const titleText = this.add.text(width / 2, height / 2 - 50, title, {
      fontSize: '38px', fontStyle: 'bold', color: '#ffd23f'
    }).setOrigin(0.5);

    const btn = this.add.rectangle(width / 2, height / 2 + 40, 200, 54, 0x2ec4b6)
      .setInteractive({ useHandCursor: true });
    const btnText = this.add.text(width / 2, height / 2 + 40, btnLabel, {
      fontSize: '22px', fontStyle: 'bold', color: '#0b0b1a'
    }).setOrigin(0.5);

    btn.on('pointerover', () => btn.setFillStyle(0x3ddccb));
    btn.on('pointerout', () => btn.setFillStyle(0x2ec4b6));
    btn.on('pointerdown', () => {
      this.overlay.destroy();
      this.overlay = null;
      onClick();
    });

    this.overlay.add([bg, panel, titleText, btn, btnText]);
  }
}
