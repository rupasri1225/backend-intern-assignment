# 🚀 Task Manager — Backend Developer Assignment

A production-ready full-stack task management app with JWT authentication, role-based access control, and a clean vanilla JS frontend.

---

## 🔗 Live Links

| | URL |
|---|---|
| **Frontend** | *(deploy to Vercel/Netlify — see below)* |
| **Backend API** | *(deploy to Render — see below)* |
| **Health Check** | `<backend-url>/health` |

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 20+ |
| Framework | Express 4 |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |
| Security | helmet, cors, express-rate-limit, mongo-sanitize |
| Validation | express-validator |
| Frontend | Vanilla HTML / CSS / JavaScript |

---

## 📁 Project Structure

```
├── backend/
│   ├── src/
│   │   ├── controllers/    # authController, taskController
│   │   ├── models/         # User, Task
│   │   ├── routes/         # authRoutes, taskRoutes
│   │   ├── middleware/     # auth (protect/authorize), errorHandler
│   │   ├── utils/          # asyncHandler, errorResponse
│   │   ├── validations/    # authValidation, taskValidation
│   │   ├── config/         # db.js
│   │   └── app.js
│   ├── tests/
│   ├── server.js
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── index.html          # Login (root page)
    ├── login.html
    ├── register.html
    ├── dashboard.html
    ├── config.js           # Set BACKEND_URL here for deployment
    ├── app.js
    └── style.css
```

---

## ▶️ Local Development

### Backend

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
npm run dev
```

API runs at `http://localhost:5000`

### Frontend

```bash
# Option A — open directly
open frontend/index.html

# Option B — static server (avoids CORS issues)
npx http-server frontend -p 3000
# Open http://localhost:3000
```

---

## 🌐 Deployment

### Backend → Render

1. Go to [render.com](https://render.com) → New Web Service
2. Connect your GitHub repo
3. Set **Root Directory**: `backend`
4. Set **Build Command**: `npm install`
5. Set **Start Command**: `npm start`
6. Add environment variables:
   ```
   NODE_ENV=production
   MONGO_URI=<your MongoDB Atlas URI>
   JWT_SECRET=<long random secret>
   JWT_EXPIRE=1d
   CLIENT_ORIGIN=<your Vercel/Netlify URL>
   ```
7. Deploy — copy the live URL (e.g. `https://task-manager-api.onrender.com`)

### Frontend → Vercel

1. Go to [vercel.com](https://vercel.com) → New Project
2. Connect your GitHub repo
3. Set **Root Directory**: `frontend`
4. Before deploying, edit `frontend/config.js`:
   ```js
   window.BACKEND_URL = 'https://task-manager-api.onrender.com';
   ```
5. Deploy — copy the live URL

### Frontend → Netlify (alternative)

1. Go to [netlify.com](https://netlify.com) → New Site from Git
2. Set **Base directory**: `frontend`
3. Set **Publish directory**: `frontend`
4. Edit `frontend/config.js` with your Render URL
5. Deploy

---

## 🔑 API Endpoints

Base: `/api/v1`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/health` | No | Health check |
| POST | `/auth/register` | No | Register user |
| POST | `/auth/login` | No | Login, returns JWT |
| GET | `/tasks` | user | Get your tasks |
| POST | `/tasks` | user | Create task |
| PUT | `/tasks/:id` | user | Update task |
| DELETE | `/tasks/:id` | user | Delete task |
| GET | `/tasks/admin` | admin | All tasks (paginated) |

---

## 🧪 Running Tests

```bash
cd backend
npm test
```

Uses Jest + Supertest with in-memory MongoDB — no real database needed.

---

## 🔐 Security Features

- Passwords hashed with bcrypt (10 rounds)
- JWT authentication with expiry
- Role-based access control (user / admin)
- HTTP security headers via helmet
- NoSQL injection sanitization
- Rate limiting on auth endpoints (10 req/15min)
- Request body size limit (10kb)

---

## 🧠 Scalability

- **Horizontal scaling** — stateless JWT, multiple instances behind a load balancer
- **Redis caching** — cache `GET /tasks` per user, invalidate on writes
- **Microservices** — split Auth Service and Task Service independently
- **Docker** — `docker compose up --build -d` runs everything locally

---

## 📌 Author

**Yarramsetti Rupa Sri**
