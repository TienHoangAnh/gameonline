# GameHub - Web Game Portal

Mini web game portal cho phép chơi nhiều game HTML5 trực tiếp trên trình duyệt, với backend Node.js/Express, MongoDB và demo realtime bằng Socket.IO.

## 1. Tech stack

- **Frontend**: HTML5, CSS3 (dark gaming theme), Vanilla JavaScript, Canvas API
- **Backend**: Node.js, Express.js
- **Database**: MongoDB (Mongoose)
- **Realtime**: Socket.IO (online Tic Tac Toe demo – server side ready)

## 2. Cấu trúc project

```text
project-root
├─ server
│  ├─ app.js
│  ├─ controllers
│  │  ├─ auth.controller.js
│  │  ├─ game.controller.js
│  │  └─ score.controller.js
│  ├─ middleware
│  │  └─ auth.middleware.js
│  ├─ models
│  │  ├─ User.js
│  │  ├─ Score.js
│  │  └─ Game.js
│  ├─ realtime
│  │  └─ tictactoe.socket.js
│  └─ routes
│     ├─ auth.routes.js
│     ├─ game.routes.js
│     ├─ score.routes.js
│     └─ leaderboard.routes.js
├─ client
│  ├─ index.html
│  ├─ login.html
│  ├─ register.html
│  ├─ css
│  │  └─ style.css
│  ├─ js
│  │  ├─ api.js
│  │  ├─ auth.js
│  │  └─ ui.js
│  └─ games
│     ├─ snake
│     │  ├─ snake.html
│     │  └─ snake.js
│     ├─ flappybird
│     │  ├─ flappy.html
│     │  └─ flappy.js
│     └─ tictactoe
│        ├─ tictactoe.html
│        └─ tictactoe.js
├─ package.json
├─ .env
├─ .gitignore
└─ README.md
```

## 3. Cài đặt

```bash
cd d:\TienCodeGameWeb\Game1
npm install
```

Tạo file `.env` (đã có sẵn bản mẫu):

```env
NODE_ENV=development
PORT=4000
MONGO_URI=mongodb://localhost:27017/web_game_portal
JWT_SECRET=change_this_secret_in_production
```

Đảm bảo MongoDB đang chạy (local hoặc connection string cloud).

## 4. Chạy project local

```bash
npm run dev
```

Backend sẽ chạy tại `http://localhost:4000` và phục vụ luôn static frontend từ thư mục `client`.

Mở trình duyệt:

- Trang chủ: `http://localhost:4000/`
- Login: `http://localhost:4000/login.html`
- Register: `http://localhost:4000/register.html`

## 5. API chính

- **Auth**
  - `POST /api/auth/register`
  - `POST /api/auth/login`
- **Games**
  - `GET /api/games`
- **Scores**
  - `POST /api/scores` (yêu cầu JWT, body: `{ gameId, score }`)
  - `GET /api/scores/:gameId`
- **Leaderboard**
  - `GET /api/leaderboard/:gameId`

## 6. Demo games

- **Snake**: `client/games/snake/snake.html`
- **Flappy Bird**: `client/games/flappybird/flappy.html`
- **Tic Tac Toe**: `client/games/tictactoe/tictactoe.html`

Mỗi game:

- Sử dụng Canvas hoặc DOM đơn giản
- Có score hiển thị
- Có nút restart
- Snake & Flappy: tích hợp leaderboard (nếu user đã login)

## 7. Deploy nhanh

### 7.1. Deploy backend + frontend chung trên Render

1. Push code lên GitHub.
2. Vào Render, tạo **Web Service** mới:
   - Repository: repo vừa push.
   - Environment: Node.
   - Build command: `npm install`
   - Start command: `node server/app.js`
3. Thiết lập biến môi trường:
   - `NODE_ENV=production`
   - `PORT=10000` (hoặc để Render tự set, Express dùng `process.env.PORT`)
   - `MONGO_URI=...` (connection string Mongo Atlas)
   - `JWT_SECRET=your_prod_secret`

Frontend được serve trực tiếp từ Express (`client` folder).

### 7.2. Deploy tách: Backend Render, Frontend Vercel (tùy chọn)

- **Backend**: deploy như phần 7.1 (chỉ dùng cho API + Socket.IO).
- **Frontend**:
  - Tạo project Vercel với root là `client`.
  - Build command: none (static).
  - Rewrites proxy các request `/api/*` về backend Render (cấu hình trong `vercel.json` nếu cần).

## 8. Mở rộng

- Thêm nhiều game mới vào `client/games/<slug>` và tạo route game tương ứng.
- Tích hợp đầy đủ Online Tic Tac Toe:
  - Dùng Socket.IO client (`/socket.io/socket.io.js`) và các event đã định nghĩa trong `server/realtime/tictactoe.socket.js`.
- Thêm trang profile user, avatar, total score (có thể aggregate từ collection `Score`).

