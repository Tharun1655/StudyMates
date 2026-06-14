# 📚 StudyMates — Study Group Finder

A full-stack web application where students find peers and form study groups based on shared courses and interests. Think of it as **Discord-meets-Meetup** for students.

![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=node.js&logoColor=white)
![React](https://img.shields.io/badge/React-18+-61DAFB?logo=react&logoColor=black)
![MongoDB](https://img.shields.io/badge/MongoDB-7+-47A248?logo=mongodb&logoColor=white)
![Socket.io](https://img.shields.io/badge/Socket.io-4+-010101?logo=socket.io&logoColor=white)

---

## ✨ Features

- **🔍 Group Discovery** — Search and filter study groups by course, language, tags, and availability
- **💬 Real-time Chat** — Socket.io-powered group messaging with instant delivery
- **📅 Study Sessions** — Schedule sessions with Google Calendar integration
- **🔔 Notifications** — In-app real-time notifications + email alerts
- **👤 User Profiles** — Showcase your major, courses, availability, and bio
- **🔐 Secure Auth** — JWT-based authentication with bcrypt password hashing
- **🌙 Premium Dark UI** — Glassmorphism design with smooth micro-animations

---

## 🏗️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 (Vite), React Router v6, Tailwind CSS v4 |
| Backend | Node.js, Express.js |
| Database | MongoDB with Mongoose ODM |
| Real-time | Socket.io |
| Auth | JWT + bcrypt |
| Calendar | Google Calendar API (OAuth2) |
| Email | Nodemailer |

---

## 📁 Project Structure

```
StudyMates/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── context/        # React context providers
│   │   ├── hooks/          # Custom hooks
│   │   ├── pages/          # Page components
│   │   ├── services/       # API service layer
│   │   ├── App.jsx         # Root component with routing
│   │   ├── main.jsx        # Entry point
│   │   └── index.css       # Global styles + Tailwind
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── server/                 # Node.js backend
│   ├── config/             # Database configuration
│   ├── middleware/          # Express middleware
│   ├── models/             # Mongoose schemas
│   ├── routes/             # API route handlers
│   ├── socket/             # Socket.io event handlers
│   ├── server.js           # Main entry point
│   └── package.json
│
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18 or higher
- **MongoDB** (local install or [MongoDB Atlas](https://www.mongodb.com/atlas) free tier)
- **npm** v9+
- **Google Cloud Console** project (for Calendar API — optional)

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd StudyMates
```

### 2. Configure Environment Variables

#### Backend (`/server/.env`)

Copy the example file and fill in your values:

```bash
cd server
cp .env.example .env
```

```env
# Server
PORT=5000
NODE_ENV=development

# MongoDB
MONGODB_URI=mongodb://localhost:27017/studymates
# Or use MongoDB Atlas: mongodb+srv://<user>:<pass>@cluster.xxxxx.mongodb.net/studymates

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this

# Google Calendar API (Optional)
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_REDIRECT_URI=http://localhost:5000/api/calendar/callback

# Email (Nodemailer) — use Gmail App Password or SMTP service
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# Frontend URL (for CORS)
CLIENT_URL=http://localhost:5173
```

#### Frontend (`/client/.env`)

```bash
cd client
cp .env.example .env
```

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

### 3. Install Dependencies

```bash
# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

### 4. Run Development Servers

Open **two terminals**:

```bash
# Terminal 1 — Backend
cd server
npm run dev

# Terminal 2 — Frontend
cd client
npm run dev
```

The frontend will be available at `http://localhost:5173` and the backend at `http://localhost:5000`.

---

## 📡 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get current user (protected) |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| PUT | `/api/users/profile` | Update own profile |
| GET | `/api/users/profile/:id` | Get user's public profile |

### Groups
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/groups` | Create a group |
| GET | `/api/groups` | List groups (with filters) |
| GET | `/api/groups/:id` | Get group details |
| POST | `/api/groups/:id/join` | Join a group |
| POST | `/api/groups/:id/leave` | Leave a group |
| DELETE | `/api/groups/:id` | Delete group (creator only) |

### Messages
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/messages/:groupId` | Get messages (paginated) |
| POST | `/api/messages/:groupId` | Send a message |

### Sessions
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/sessions` | Create a session |
| GET | `/api/sessions/:groupId` | List group sessions |
| DELETE | `/api/sessions/:id` | Delete session (creator only) |

### Notifications
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/notifications` | Get user notifications |
| PUT | `/api/notifications/:id/read` | Mark as read |

### Google Calendar
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/calendar/auth` | Start OAuth flow |
| GET | `/api/calendar/callback` | OAuth callback |
| POST | `/api/calendar/event` | Create calendar event |

---

## 🔌 Socket.io Events

| Event | Direction | Description |
|-------|-----------|-------------|
| `joinRoom` | Client → Server | Join a group's chat room |
| `leaveRoom` | Client → Server | Leave a group's chat room |
| `sendMessage` | Client → Server | Send message to group |
| `receiveMessage` | Server → Client | Receive new message |
| `notification` | Server → Client | Receive real-time notification |

---

## 🌐 Deployment

### Frontend → Vercel

1. Push your code to GitHub
2. Import the project in [Vercel](https://vercel.com)
3. Set **Root Directory** to `client`
4. Set **Build Command** to `npm run build`
5. Set **Output Directory** to `dist`
6. Add environment variables (`VITE_API_URL`, `VITE_SOCKET_URL`)

### Backend → Railway or Render

1. Create a new project on [Railway](https://railway.app) or [Render](https://render.com)
2. Set **Root Directory** to `server`
3. Set **Start Command** to `node server.js`
4. Add all environment variables from `.env.example`

### Database → MongoDB Atlas

1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a database user and whitelist your IP (or `0.0.0.0/0` for all)
3. Get the connection string and set it as `MONGODB_URI`

---

## 🛡️ Security Notes

- Passwords are hashed with **bcrypt** (12 salt rounds)
- JWTs expire after 7 days
- CORS is configured to only allow the frontend origin
- Input validation on all POST/PUT endpoints via **express-validator**
- Helmet.js for security headers

---

## 📝 License

This project is open source and available under the [MIT License](LICENSE).
