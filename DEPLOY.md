# Deploy Game Portal để bạn bè chơi chung

Dự án dùng **Node.js + Express**, **MongoDB** (Atlas), **Socket.IO**. Dưới đây là 2 cách deploy miễn phí phù hợp.

---

## Chuẩn bị

### 1. MongoDB Atlas (bạn đã có)

- Giữ nguyên database hiện tại hoặc tạo project mới trên [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
- Lấy **connection string** (dạng `mongodb+srv://user:pass@cluster.xxx.mongodb.net/dbname`).
- Trong Atlas: **Network Access** → Add IP **0.0.0.0/0** (cho phép mọi IP, cần thiết khi deploy).

### 2. Mã nguồn trên GitHub

- Đẩy project lên GitHub (đã có `.gitignore` để không đẩy `.env` và `node_modules`).
- **Không commit file `.env`** — mật khẩu và secret chỉ cấu hình trên nền tảng deploy.

---

## Cách 1: Railway (gợi ý — đơn giản, hỗ trợ Socket.IO)

1. Vào [railway.app](https://railway.app), đăng nhập (GitHub).
2. **New Project** → **Deploy from GitHub repo** → chọn repo của bạn.
3. Railway tự nhận Node.js, dùng lệnh **Start**: `npm start` (đã có trong `package.json`).
4. **Variables** (biến môi trường):
   - `MONGO_URI` = connection string MongoDB Atlas của bạn.
   - `JWT_SECRET` = chuỗi bí mật mạnh (ví dụ: sinh random 32 ký tự).
   - `NODE_ENV` = `production` (tùy chọn).
   - `PORT` Railway tự gán, không cần tạo.
5. **Settings** → **Networking** → **Generate Domain** → bạn sẽ có link dạng `xxx.up.railway.app`.
6. Chia sẻ link này cho bạn bè để vào chơi.

**Lưu ý:** Railway free tier có giới hạn usage/tháng; hết hạn có thể sleep, vào lại sẽ wake.

---

## Cách 2: Render

1. Vào [render.com](https://render.com), đăng nhập (GitHub).
2. **New** → **Web Service** → kết nối repo GitHub và chọn repo.
3. Cấu hình:
   - **Runtime**: Node.
   - **Build Command**: `npm install` (hoặc để trống, Render tự chạy `npm install`).
   - **Start Command**: `npm start`.
4. **Environment** (biến môi trường):
   - `MONGO_URI` = connection string MongoDB.
   - `JWT_SECRET` = chuỗi bí mật mạnh.
   - `NODE_ENV` = `production` (tùy chọn).
5. **Create Web Service** → Render gán URL dạng `xxx.onrender.com`.
6. Gửi link cho bạn bè.

**Lưu ý:** Free tier có thể sleep sau ~15 phút không có ai vào; lần đầu vào có thể chờ vài giây để wake.

---

## Bảo mật khi deploy

- **JWT_SECRET**: Đặt chuỗi dài, random (ví dụ dùng [random string generator](https://randomkeygen.com/) ít nhất 32 ký tự). Không dùng `dev_secret` trên production.
- **MongoDB**: Nên dùng user có quyền đọc/ghi đúng database, không dùng tài khoản admin toàn quyền.
- **.env**: Chỉ tồn tại trên máy bạn và trên biến môi trường của Railway/Render, không đẩy lên GitHub.

---

## Kiểm tra sau khi deploy

1. Mở URL (Railway hoặc Render) trên trình duyệt → thấy trang chủ game.
2. Thử **Đăng ký / Đăng nhập** → không lỗi.
3. Chơi thử vài game, xem **Leaderboard** và **Tài khoản** (nếu có).
4. Nếu có game dùng Socket.IO (ví dụ Online Tic Tac Toe), thử chơi 2 tab/2 thiết bị.

Nếu có lỗi: xem **Logs** trên Railway/Render (tab Logs hoặc Dashboard) để đọc lỗi MongoDB hoặc server.

---

## Tóm tắt

| Bước | Việc cần làm |
|------|----------------|
| 1 | MongoDB Atlas: bật Network Access 0.0.0.0/0, có connection string |
| 2 | Đẩy code lên GitHub (không có file .env) |
| 3 | Tạo Web Service trên Railway hoặc Render, kết nối repo |
| 4 | Thêm biến: MONGO_URI, JWT_SECRET (và NODE_ENV nếu muốn) |
| 5 | Lấy URL và gửi cho bạn bè |

Chúc bạn deploy thành công và vui với bạn bè.
