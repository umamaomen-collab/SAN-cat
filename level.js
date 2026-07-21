/**
 * level.js
 * -----------------------------------------------------------------------
 * Định nghĩa dữ liệu cho 3 màn chơi và LevelManager để build ra thế giới
 * (platform, gai, thùng gỗ, hố, platform di chuyển, checkpoint, cổng đích).
 * Toàn bộ asset chướng ngại vật là placeholder vẽ bằng Phaser.Graphics.
 * -----------------------------------------------------------------------
 */

const GROUND_Y = 560;

// Mỗi màn: danh sách platform tĩnh {x,y,w,h}, spikes [{x,y}], crates [{x,y}],
// movingPlatforms [{x,y,w,h,rangeX,rangeY,speed}], checkpointX, goalX, worldWidth
const LEVELS = [
  // ---------------- LEVEL 1 : dễ ----------------
  {
    worldWidth: 3200,
    platforms: [
      { x: 0,    y: GROUND_Y, w: 900,  h: 80 },
      { x: 1050, y: GROUND_Y, w: 500,  h: 80 },
      { x: 1700, y: GROUND_Y, w: 300,  h: 80 },
      { x: 2150, y: GROUND_Y, w: 1050, h: 80 }
    ],
    spikes: [
      { x: 1150, y: GROUND_Y },
      { x: 1780, y: GROUND_Y },
      { x: 2400, y: GROUND_Y }
    ],
    crates: [
      { x: 500, y: GROUND_Y - 40 },
      { x: 2600, y: GROUND_Y - 40 }
    ],
    movingPlatforms: [],
    checkpointX: 1720,
    goalX: 3080,
    spawn: { x: 100, y: GROUND_Y - 100 }
  },

  // ---------------- LEVEL 2 : trung bình ----------------
  {
    worldWidth: 3800,
    platforms: [
      { x: 0,    y: GROUND_Y,       w: 500,  h: 80 },
      { x: 650,  y: GROUND_Y,       w: 300,  h: 80 },
      { x: 1100, y: GROUND_Y - 90,  w: 220,  h: 30 },
      { x: 1450, y: GROUND_Y,       w: 400,  h: 80 },
      { x: 2000, y: GROUND_Y,       w: 250,  h: 80 },
      { x: 2450, y: GROUND_Y - 100, w: 220,  h: 30 },
      { x: 2850, y: GROUND_Y,       w: 950,  h: 80 }
    ],
    spikes: [
      { x: 730,  y: GROUND_Y },
      { x: 1500, y: GROUND_Y },
      { x: 1650, y: GROUND_Y },
      { x: 2950, y: GROUND_Y }
    ],
    crates: [
      { x: 250, y: GROUND_Y - 40 },
      { x: 2100, y: GROUND_Y - 40 },
      { x: 2102, y: GROUND_Y - 110 }
    ],
    movingPlatforms: [
      { x: 950,  y: GROUND_Y - 20, w: 140, h: 24, rangeX: 0,   rangeY: 90, speed: 1200 },
      { x: 2650, y: GROUND_Y - 40, w: 160, h: 24, rangeX: 150, rangeY: 0,  speed: 1600 }
    ],
    checkpointX: 2050,
    goalX: 3700,
    spawn: { x: 100, y: GROUND_Y - 100 }
  },

  // ---------------- LEVEL 3 : khó ----------------
  {
    worldWidth: 4400,
    platforms: [
      { x: 0,    y: GROUND_Y,       w: 400, h: 80 },
      { x: 520,  y: GROUND_Y - 60,  w: 140, h: 24 },
      { x: 780,  y: GROUND_Y - 140, w: 140, h: 24 },
      { x: 1040, y: GROUND_Y - 60,  w: 140, h: 24 },
      { x: 1300, y: GROUND_Y,       w: 260, h: 80 },
      { x: 1750, y: GROUND_Y - 100, w: 130, h: 24 },
      { x: 2100, y: GROUND_Y - 160, w: 130, h: 24 },
      { x: 2450, y: GROUND_Y - 100, w: 130, h: 24 },
      { x: 2750, y: GROUND_Y,       w: 300, h: 80 },
      { x: 3250, y: GROUND_Y - 80,  w: 130, h: 24 },
      { x: 3600, y: GROUND_Y,       w: 800, h: 80 }
    ],
    spikes: [
      { x: 440,  y: GROUND_Y },
      { x: 1360, y: GROUND_Y },
      { x: 1480, y: GROUND_Y },
      { x: 2800, y: GROUND_Y },
      { x: 2950, y: GROUND_Y },
      { x: 3650, y: GROUND_Y }
    ],
    crates: [
      { x: 1550, y: GROUND_Y - 40 },
      { x: 3050, y: GROUND_Y - 40 }
    ],
    movingPlatforms: [
      { x: 1900, y: GROUND_Y - 220, w: 130, h: 24, rangeX: 0,   rangeY: 140, speed: 1400 },
      { x: 2300, y: GROUND_Y - 60,  w: 130, h: 24, rangeX: 0,   rangeY: 160, speed: 1300 },
      { x: 3400, y: GROUND_Y - 180, w: 130, h: 24, rangeX: 160, rangeY: 0,   speed: 1500 }
    ],
    checkpointX: 2760,
    goalX: 4300,
    spawn: { x: 100, y: GROUND_Y - 100 }
  }
];

class LevelManager {
  constructor(scene) {
    this.scene = scene;
    this.currentIndex = 0;
    this.checkpoint = null;
  }

  get data() {
    return LEVELS[this.currentIndex];
  }

  get totalLevels() {
    return LEVELS.length;
  }

  build(levelIndex) {
    this.currentIndex = levelIndex;
    const data = this.data;
    const scene = this.scene;

    scene.physics.world.setBounds(0, 0, data.worldWidth, 720);
    scene.cameras.main.setBounds(0, 0, data.worldWidth, 720);

    // ---- Groups ----
    this.platforms = scene.physics.add.staticGroup();
    this.spikes = scene.physics.add.staticGroup();
    this.crates = scene.physics.add.group({ immovable: true, allowGravity: false });
    this.movingPlatforms = scene.physics.add.group({ immovable: true, allowGravity: false });

    // ---- Static platforms ----
    data.platforms.forEach(p => {
      const tex = this._platformTexture(p.w, p.h);
      const plat = this.platforms.create(p.x + p.w / 2, p.y + p.h / 2, tex);
      plat.refreshBody();
    });

    // ---- Spikes (chướng ngại vật gây chết) ----
    data.spikes.forEach(s => {
      const tex = this._spikeTexture();
      const spike = this.spikes.create(s.x + 20, s.y - 10, tex);
      spike.refreshBody();
    });

    // ---- Crates (thùng gỗ - vật cản có thể đứng lên) ----
    data.crates.forEach(c => {
      const tex = this._crateTexture();
      const crate = this.crates.create(c.x, c.y, tex);
      crate.body.setAllowGravity(false);
      crate.body.setImmovable(true);
      crate.refreshBody && crate.refreshBody();
    });

    // ---- Moving platforms (vật cản / platform di chuyển) ----
    this._movingDefs = [];
    data.movingPlatforms.forEach(m => {
      const tex = this._platformTexture(m.w, m.h, 0x9b7653);
      const mp = this.movingPlatforms.create(m.x + m.w / 2, m.y + m.h / 2, tex);
      mp.body.setAllowGravity(false);
      mp.body.setImmovable(true);
      this._movingDefs.push({
        obj: mp,
        startX: mp.x,
        startY: mp.y,
        rangeX: m.rangeX,
        rangeY: m.rangeY,
        speed: m.speed
      });
      if (m.rangeX > 0) {
        scene.tweens.add({
          targets: mp,
          x: mp.x + m.rangeX,
          duration: m.speed,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut'
        });
      }
      if (m.rangeY > 0) {
        scene.tweens.add({
          targets: mp,
          y: mp.y + m.rangeY,
          duration: m.speed,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut'
        });
      }
    });

    // ---- Checkpoint flag ----
    const cpTex = this._checkpointTexture();
    this.checkpointFlag = scene.physics.add.staticSprite(data.checkpointX, GROUND_Y - 40, cpTex);
    this.checkpointFlag.refreshBody();
    this.checkpointReached = false;
    this.checkpointPos = { x: data.spawn.x, y: data.spawn.y };

    // ---- Goal gate (cổng đích) ----
    const goalTex = this._goalTexture();
    this.goal = scene.physics.add.staticSprite(data.goalX, GROUND_Y - 70, goalTex);
    this.goal.refreshBody();

    // ---- Pits (hố) : vùng dưới worldbounds -> tính bằng y > 700 khi update ----
    return data;
  }

  updateMovingPlatformsDelta(prevPositions) {
    // Đẩy player theo platform khi đứng trên platform di chuyển
  }

  resetCheckpoint(spawn) {
    this.checkpointPos = { x: spawn.x, y: spawn.y };
    this.checkpointReached = false;
  }

  // -----------------------------------------------------------------
  // Placeholder textures (vẽ bằng Graphics, KHÔNG liên quan tới nhân vật)
  // -----------------------------------------------------------------
  _platformTexture(w, h, color = 0x5a3d2b) {
    const key = `plat_${w}_${h}_${color}`;
    if (this.scene.textures.exists(key)) return key;
    const g = this.scene.add.graphics();
    g.fillStyle(color, 1);
    g.fillRect(0, 0, w, h);
    g.fillStyle(0x7a5a3f, 1);
    g.fillRect(0, 0, w, 8);
    g.generateTexture(key, w, h);
    g.destroy();
    return key;
  }

  _spikeTexture() {
    const key = 'spike_tex';
    if (this.scene.textures.exists(key)) return key;
    const g = this.scene.add.graphics();
    g.fillStyle(0xcc2222, 1);
    for (let i = 0; i < 3; i++) {
      g.fillTriangle(i * 14, 20, i * 14 + 7, 0, i * 14 + 14, 20);
    }
    g.generateTexture(key, 42, 20);
    g.destroy();
    return key;
  }

  _crateTexture() {
    const key = 'crate_tex';
    if (this.scene.textures.exists(key)) return key;
    const g = this.scene.add.graphics();
    g.fillStyle(0x8b5a2b, 1);
    g.fillRect(0, 0, 48, 48);
    g.lineStyle(3, 0x5a3d1b, 1);
    g.strokeRect(2, 2, 44, 44);
    g.lineBetween(0, 0, 48, 48);
    g.lineBetween(48, 0, 0, 48);
    g.generateTexture(key, 48, 48);
    g.destroy();
    return key;
  }

  _checkpointTexture() {
    const key = 'checkpoint_tex';
    if (this.scene.textures.exists(key)) return key;
    const g = this.scene.add.graphics();
    g.fillStyle(0x888888, 1);
    g.fillRect(6, 0, 4, 80);
    g.fillStyle(0xffd23f, 1);
    g.fillTriangle(10, 0, 10, 24, 46, 12);
    g.generateTexture(key, 50, 80);
    g.destroy();
    return key;
  }

  _goalTexture() {
    const key = 'goal_tex';
    if (this.scene.textures.exists(key)) return key;
    const g = this.scene.add.graphics();
    g.fillStyle(0x2ec4b6, 1);
    g.fillRect(0, 0, 20, 140);
    g.fillRect(80, 0, 20, 140);
    g.fillRect(0, 0, 100, 20);
    g.fillStyle(0xffffff, 0.5);
    g.fillRect(20, 20, 60, 120);
    g.generateTexture(key, 100, 140);
    g.destroy();
    return key;
  }
}
