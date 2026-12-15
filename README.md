# Interactive Christmas ❄️

<img width="1152" height="648" alt="Interactive Christmas" src="https://github.com/user-attachments/assets/e03fcfcc-b3ae-4d4d-ad54-63edcf168cdc" />

Trải nghiệm đồ họa tương tác 3D trên nền WebGL 2 với **100.000 hạt tuyết** mô phỏng thời gian thực trên GPU, kết hợp **300 bông tuyết rơi nền**, nhận diện cử chỉ tay qua **Webcam (MediaPipe)**, chuột/cảm ứng, phím tắt và trình phát nhạc đĩa than xoay tròn.

- **Tác giả gốc:** [@2lazzzy](https://github.com/2lazzzy)
- **Điều chỉnh & mở rộng:** [@Dr.Gifter](https://github.com/DrGifter)
---

## Tính năng nổi bật

- **100.000 hạt tuyết tương tác GPU:** Vẽ dải tuyết, tạo vòng xoáy hoặc tụ hạt thành 6 hình khối Giáng sinh (*Người tuyết, Cây thông, Tuần lộc, Hộp quà, Bông tuyết, Ông già Noel cưỡi xe trượt tuyết & chữ "Merry Christmas"*).
- **Tuyết rơi nền (`FallingSnow`):** 300 bông tuyết rơi đa lớp phía sau không gian tương tác chính.
- **Nhận diện cử chỉ bàn tay cục bộ:** Dùng mô hình `MediaPipe Hand Landmarker` ([hand_landmarker.task](public/hand_landmarker.task)) chạy hoàn toàn trên trình duyệt, không gửi khung hình ra ngoài.
- **Modal hướng dẫn (`GuideModal`):** Hiển thị ngay khi truy cập, trình bày trực quan các thao tác và phím tắt.
- **Trình phát nhạc đĩa xoay (`MusicModal`):** Tự động nạp các bài hát `.mp3` kèm ảnh bìa trong `src/asset/sound/` (`Dáng Xink Có Anh`, `Hoà Nhịp Giáng Sinh`), phát nhạc ngay khi đóng modal hướng dẫn.

---

## Điều khiển & Phím tắt

### Bàn phím
| Phím | Chức năng |
| --- | --- |
| `0` | Tạo hình **Ông già Noel** & chữ *Merry Christmas* |
| `1` – `5` | Chọn hình: `1` Người tuyết, `2` Cây thông, `3` Tuần lộc, `4` Hộp quà, `5` Bông tuyết |
| `6` | Lặp lại liên tục các hình từ `0` → `5` (5 giây/hình) cho đến khi tương tác chuột, phím số hoặc Webcam |
| `Esc` | Thả hình về trạng thái tự do (hoặc đóng modal đang mở) |
| `C` / `X` | Bật / Tắt chế độ **Webcam** (kèm thông báo 2 giây ở mép dưới) |
| `I` | Bật / Tắt **Modal hướng dẫn** |
| `O` | Bật / Tắt **Modal danh sách nhạc** |
| `M` | Phát / Tạm dừng nhạc nền |

### Webcam (sau khi bật bằng phím `C` hoặc nút camera trên màn hình nhỏ)
- **Trỏ tay (1–3 ngón):** Dẫn dải tuyết đi theo đầu ngón tay.
- **Xòe bàn tay (4–5 ngón):** Bung vòng xoáy tuyết.
- **Giữ 1–5 ngón trong 0.5 giây:** Xếp hình tương ứng (`1`–`5`).
- **Nắm đấm:** Gọi ngay Ông già Noel & dòng chữ *Merry Christmas*.

### Chuột / Cảm ứng
- **Kéo:** Vẽ dải tuyết theo con trỏ.
- **Nhấn giữ tại chỗ:** Tạo hình Ông già Noel.
- **Chạm rồi thả nhanh:** Mở vòng xoáy tuyết.

---

## Kiến trúc kỹ thuật

- **Giao diện & 3D:** React 19, TypeScript, Vite 7, Three.js, `@react-three/fiber` ([src/main.tsx](src/main.tsx), [src/Swarm.tsx](src/Swarm.tsx)).
- **Mô phỏng GPGPU:** Ping-pong `WebGLRenderTarget` (`HalfFloatType`) với [src/simulation.ts](src/simulation.ts) và các shader GLSL3 ([src/field.glsl](src/field.glsl), [src/ice.vert.glsl](src/ice.vert.glsl), [src/ice.frag.glsl](src/ice.frag.glsl)).
- **Hand Tracking:** [src/hand.ts](src/hand.ts) nạp động `@mediapipe/tasks-vision` khi người dùng bật Webcam.
- **Âm nhạc:** [src/tracks.ts](src/tracks.ts) quét tự động `src/asset/sound/*.mp3` và ảnh bìa tương ứng; [src/CarolMusic.tsx](src/CarolMusic.tsx) & [src/MusicModal.tsx](src/MusicModal.tsx) điều khiển phát, tua, chuyển bài.

---

## Hướng dẫn chạy chương trình

### Yêu cầu môi trường
- **Node.js** (khuyến nghị `>= 22.6` để chạy `npm test` với `--experimental-strip-types`) và **npm**.
- Trình duyệt hiện đại có hỗ trợ **WebGL 2** (Chrome, Edge, Firefox, Safari…).
- *(Tùy chọn)* Webcam để sử dụng tính năng điều khiển bằng cử chỉ tay.

### Các bước cài đặt & chạy cục bộ

1. **Clone repository và di chuyển vào thư mục dự án:**
   ```sh
   git clone https://github.com/DrGifter/Gift_InteractXmas.git
   cd Gift_InteractXmas
   ```
   >Nếu đã có Folder Code rồi thì chỉ cần thực hiện từ bước 2

2. **Cài đặt thư viện phụ thuộc:**
   ```sh
   npm install
   ```

3. **Khởi chạy máy chủ phát triển (Dev Server):**
   ```sh
   npm run dev
   ```
   > Vite sẽ tự động copy bộ WASM của MediaPipe sang `public/vision/wasm` (nếu chưa có) và mở ứng dụng tại địa chỉ: **[http://127.0.0.1:8138/](http://127.0.0.1:8138/)**.

### Các lệnh khác

- **Chạy kiểm thử (Unit Tests):**
  ```sh
  npm test
  ```
- **Kiểm tra TypeScript & Build bản Production:**
  ```sh
  npm run build
  ```
  Kết quả build được xuất ra thư mục `dist/`.
- **Xem trước bản Production sau khi build:**
  ```sh
  npm run preview
  ```

### Thêm bài hát mới
Đặt cặp file **cùng tên** gồm `.mp3` và ảnh bìa (`.jpg`, `.png` hoặc `.webp`) vào thư mục `src/asset/sound/`, danh sách phát sẽ tự động nhận diện.

---
>Nếu cảm thấy thích thú, bạn có thể ủng hộ mình thông qua tài khoản này, để mình có thêm động lực tạo ra nhiều thứ hay hơn

<div align="center">
  <img width="500" height="500" alt="stk" src="https://github.com/user-attachments/assets/3c1ef5a5-1457-4422-b764-360e87249c35" />
</div>

