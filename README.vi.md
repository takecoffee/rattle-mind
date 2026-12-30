<p align="center">
  <img src="web/logo.svg" width="128" alt="Rattle Mind logo: colorful branches around an AI spark">
</p>

<h1 align="center">Rattle Mind</h1>

<p align="center">
  <a href="README.md">English</a> | <b>Tiếng Việt</b>
</p>

Ứng dụng mindmap, chạy trên máy của bạn. Phần lõi viết bằng [Rattle](https://github.com/anthropics/rattle).

## Chạy

```powershell
git clone https://github.com/takecoffee/rattle-mind.git
cd rattle-mind
powershell -ExecutionPolicy Bypass -File .\run.ps1
```

Lệnh này build khi mã nguồn thay đổi, chạy máy chủ trong WSL và mở <http://localhost:4870>. Nhấn Ctrl+C để dừng.
Giao diện mặc định là English. Đổi sang tiếng Việt bằng nút ngôn ngữ (có hình cờ) ở góc trên bên phải.
Bản đồ tự lưu vào `data/`. Bản đồ đã xóa nằm trong `data/trash/`.

## Tạo nhánh bằng AI

Chọn một chủ đề, bấm nút **AI** ở góc trên, rồi gõ yêu cầu. AI (mặc định là Claude) sinh các nhánh và thêm thẳng vào chủ đề đang chọn; Ctrl+Z để bỏ.
Chép `.env.example` thành `.env` rồi điền `AI_API_KEY`; nếu dùng dịch vụ khác có cùng chuẩn Anthropic Messages API thì điền thêm `AI_BASE_URL` và `AI_MODEL`. Mỗi yêu cầu gửi nội dung trang đang mở tới dịch vụ đó và có thể tính phí.

## Trang All Maps

Trang mở đầu: tạo map mới từ template của từng bố cục; tìm, đổi tên, gắn sao, xóa và mở lại các map. Nút hình ngôi nhà trong trình soạn thảo đưa bạn về đây.

## Phím tắt

| Phím | Việc |
|---|---|
| Tab / Enter / Shift+Enter | Thêm chủ đề con / cùng cấp phía sau / phía trước |
| Ctrl+Enter | Thêm chủ đề cha |
| Gõ chữ, F2, Space hoặc nhấp đúp | Sửa nội dung (Shift+Enter để xuống dòng) |
| Delete | Xóa |
| Phím mũi tên, Alt+↑/↓ | Di chuyển lựa chọn, đổi thứ tự |
| Ctrl+C / X / V / D | Chép / cắt / dán / nhân đôi (dán được cả văn bản thụt dòng) |
| Ctrl+L, Ctrl+Shift+B, F4 | Đường nối, khung bao, ghi chú |
| Ctrl+/ | Thu gọn hoặc mở nhánh |
| Ctrl+Z / Y | Hoàn tác / làm lại |
| Ctrl+lăn chuột, Ctrl+0 | Thu phóng, vừa màn hình |

Kéo chủ đề vào giữa chủ đề khác để làm con, vào mép trên hoặc dưới để xếp thứ tự, ra nền trống để thành chủ đề tự do.

## Mã nguồn

| Tệp | Nội dung |
|---|---|
| `src/main.rt` | Máy chủ HTTP |
| `src/model.rt`, `ops.rt` | Dữ liệu và mọi thao tác chỉnh sửa |
| `src/layout.rt`, `style.rt` | Bố cục, đường nối, bảng màu |
| `src/store.rt`, `json.rt`, `outline.rt` | Lưu tệp, hoàn tác, JSON, Markdown |
| `src/sample.rt` | Bản đồ mẫu |
| `web/lang.js` | Bản dịch tiếng Anh; `node --test tests/lang.test.mjs` báo chuỗi còn thiếu |
| `web/` | Phần trình duyệt: đo chữ, vẽ, nhận chuột và bàn phím |
| `tests/api.test.mjs` | Kiểm tra máy chủ: `node --test tests/api.test.mjs` |

## Bộ công cụ

`build.sh` tìm Rattle ở `/opt/rattle` trong WSL `Ubuntu-24.04` (đổi bằng biến `RATTLE_HOME`):

- `bin/rattle`: compiler, SHA-256 `f33002fbf311d44a0c1d4df229dbcbed5bdb06e401a992fb12f615fdc35747e0`, từ [bản dựng của Abreto](https://github.com/Abreto/rattle-prebuilt/releases/tag/build-3237c1496).
- `src/`: mã nguồn `anthropics/rattle`, commit `3237c1496bb7566637d2bacf51c67d8c984d4e56`.

## Giới hạn

Build dùng `--unproved`, nên Rattle không đảm bảo gì cho chương trình, kể cả an toàn bộ nhớ. Máy chủ chỉ nghe ở `127.0.0.1` và không có đăng nhập. Đừng mở nó ra Internet.
