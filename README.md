# San's Adventure — 2D Platformer (Phaser 3)

## Cách chạy
1. Mở `index.html` trực tiếp bằng trình duyệt, **hoặc**
2. Dùng Live Server (VS Code extension) để chạy `index.html` (khuyến nghị, tránh lỗi CORS khi load ảnh/âm thanh trên một số trình duyệt).

## Cấu trúc project
```
san-game/
├── index.html      # Entry point, load Phaser + các script
├── style.css        # Style canvas
├── main.js           # BootScene, PlayScene, Phaser.Game config
├── player.js         # Class Player (sprite San, physics, tween animation)
├── level.js           # Dữ liệu 3 màn + LevelManager (build world, placeholder assets)
├── ui.js               # UIScene: HUD, overlay Level Complete / You Win
└── assets/
    ├── san.jpg        # ẢNH NHÂN VẬT GỐC — không được thay đổi
    ├── jump.wav       # (chưa có — tự thêm)
    ├── dead.wav       # (chưa có — tự thêm)
    ├── win.wav        # (chưa có — tự thêm)
    └── bgm.mp3         # (chưa có — tự thêm)
```

## Ghi chú quan trọng
- Nhân vật **San** dùng đúng file `assets/san.jpg` bạn cung cấp làm texture. Không có bước vẽ lại, không AI-generate, không đổi sprite.
- Vì chỉ có 1 ảnh tĩnh (không phải spritesheet), toàn bộ animation (idle / run / jump) được làm bằng **tween** (scale, rotation, vị trí) trên chính ảnh gốc — hình ảnh không hề bị chỉnh sửa.
- 4 file âm thanh (`jump.wav`, `dead.wav`, `win.wav`, `bgm.mp3`) chưa có sẵn — code đã có sẵn chỗ gọi (`assets/jump.wav`...) và tự bỏ qua an toàn nếu file chưa tồn tại, nên game chạy bình thường không lỗi. Bạn chỉ cần thả file âm thanh đúng tên vào thư mục `assets/` là chạy được ngay, không cần sửa code.
- Toàn bộ platform/gai/thùng gỗ/cổng/checkpoint là asset placeholder vẽ bằng `Phaser.Graphics` (không liên quan tới nhân vật), dễ dàng thay bằng ảnh riêng sau này bằng cách sửa các hàm `_xxxTexture()` trong `level.js`.

## Điều khiển
- `←` `→`: di chuyển
- `Space` hoặc **click chuột trái**: nhảy

## Gameplay
- 3 màn, mỗi màn có checkpoint (chạm vào sẽ lưu vị trí respawn).
- Va gai hoặc rơi hố → respawn tại checkpoint gần nhất, +1 vào bộ đếm "Deaths".
- Chạm cổng cuối màn → "Level Complete!" → qua màn tiếp theo.
- Hết màn 3 → "YOU WIN!" → nút "Play Again" để chơi lại từ đầu.
