# StreamPulse — Full-Stack Video Streaming Platform

[![Live Demo](https://img.shields.io/badge/Live%20Demo-streampulse--ruddy.vercel.app-9147FF?style=for-the-badge&logo=vercel&logoColor=white)](https://streampulse-ruddy.vercel.app/)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas%20%2F%20Mongoose-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

**Live Application:** 👉 **[https://streampulse-ruddy.vercel.app/](https://streampulse-ruddy.vercel.app/)**

StreamPulse is a full-stack, Twitch-inspired video streaming web application written in **pure modern JavaScript (ES6+)** with a Node.js/Express backend, MongoDB Atlas persistence, and a React + Tailwind CSS frontend. It features a custom **HTTP 206 Partial Content** byte-range streaming engine, JWT + Role-Based Access Control (RBAC), creator video uploads with live progress tracking, and MongoDB `$facet` analytics.

---

## 1. Key Features

- **Custom HTTP 206 Partial Content Streaming Engine:** Bounded `2 MB` byte-range chunk streaming using Node.js `fs.createReadStream`, `Range` header parsing, `Content-Range` responses, HTTP `416` validation, and automatic stream cleanup on client disconnect (`req.on('close')`).
- **Live Spotlight & 4×4 Stream Catalog:**
  - **Hero Spotlight Carousel:** 5 live broadcast highlights with `LIVE` indicators and viewer tallies.
  - **20 Seeded VODs:** Realistic view counts (`43.2K`–`420K`) and YouTube-scale like counts (`3.9K`–`52.4K`) across Vlog, Sports, Movies, Tech, and Music categories, with Big Buck Bunny sample playback and universal `onError` thumbnail fallback (`/thumbnails/default-thumbnail.jpg`).
- **Authentication, Validation & RBAC:**
  - Bcrypt password hashing (`10` salt rounds) and signed JWT authentication (`viewer`, `creator`, `admin` roles).
  - Strict registration validation with disposable-email blocklists and live DNS MX record verification (`dns/promises`).
- **Creator Studio & Analytics Dashboard:**
  - Multipart `.mp4` (up to `200 MB`) and cover thumbnail (`JPEG`/`PNG`/`WebP`) uploads via Multer with live Axios `onUploadProgress` byte counters.
  - Real-time KPI cards & category breakdown powered by MongoDB `$facet`, `$group`, and `$lookup` aggregation pipelines, plus inline metadata editing and cascade deletion (`Comment` + disk files).
- **Social Engagement:** Creator follow/unfollow graph, video like/unlike toggles, and comment threads with author/admin moderation.

---

## 2. Tech Stack & Architecture

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, React Router v6, Axios (JWT interceptors), Tailwind CSS, Lucide Icons, Vite |
| **Backend** | Node.js (ESM), Express 4, Multer, Express-Validator, Bcryptjs, JSON Web Token, Morgan |
| **Database** | MongoDB Atlas / Mongoose 8 (with `$text` search, compound indexes, `$facet` aggregation, and offline fallback) |
| **Deployment** | Vercel Multi-Service (`client` Vite + `server` Express serverless) & MongoDB Atlas |

### Project Structure
```text
├── api/                     # Serverless API adapter
├── client/                  # React 18 + Tailwind CSS frontend (Vite)
│   ├── public/thumbnails/   # Local 16:9 cover assets & default fallback
│   └── src/
│       ├── components/      # TwitchPlayer, StreamCard, HeroSpotlight, CommentSection, Navbar, Sidebar
│       ├── context/         # AuthContext + authReducer (JWT persistence)
│       ├── pages/           # Home, Watch, Upload, Dashboard, Login, Register
│       └── services/        # Axios API client, authService, videoService, commentService
├── server/                  # Node.js + Express backend
│   ├── src/
│   │   ├── config/          # MongoDB connection (db.js) & structured logger
│   │   ├── controllers/     # authController, videoController, commentController, statsController
│   │   ├── events/          # Node.js EventEmitter lifecycle hooks (videoEvents.js)
│   │   ├── middlewares/     # JWT protect, RBAC authorizeRoles, Multer uploadMedia, validate, errorHandler
│   │   ├── models/          # Mongoose schemas: User, Video, Comment
│   │   ├── routes/          # authRoutes, videoRoutes, commentRoutes
│   │   └── utils/           # ApiError, ApiResponse, authValidation (DNS MX), seeder
│   └── uploads/             # Local/bundled media storage (videos/ & thumbnails/)
├── StreamPulse_System_Design_CaseStudy.pdf  # 28-page System Design Case Study report
├── StreamPulse_ER_Diagram.png               # Chen ER Diagram
└── vercel.json              # Vercel multi-service routing configuration
```

---

## 3. HTTP 206 Partial Content Streaming Engine

When a viewer plays a video (`GET /api/videos/:id/stream`):
1. Resolves the `.mp4` path from storage and reads byte length via `fs.statSync(videoPath).size`.
2. Parses the incoming HTTP `Range` request header (e.g., `bytes=0-`).
3. Computes a `2 MB` chunk window (`start`, `end`, `contentLength = end - start + 1`).
4. Responds with **HTTP 206 Partial Content** (`Content-Range`, `Accept-Ranges: bytes`, `Content-Length`, `Content-Type: video/mp4`) and pipes `fs.createReadStream(videoPath, { start, end })`.
5. Emits a `video:streamed` event via `VideoEventEmitter` with byte-range metrics and client IP.

---

## 4. Quick Start (Local Development)

### Prerequisites
- **Node.js** `v18+`
- **MongoDB** (Local instance or MongoDB Atlas URI)

### Setup & Run
```bash
# 1. Install dependencies (root, server, and client)
npm run install:all

# 2. Configure environment variables in server/.env
# PORT=5000
# MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/bee_video_streaming?retryWrites=true&w=majority
# JWT_SECRET=your_secret_key
# CLIENT_URL=http://localhost:5173

# 3. Seed MongoDB with 8 users, 25 videos, and sample comments
cd server
node src/utils/seeder.js
cd ..

# 4. Run frontend (http://localhost:5173) and backend (http://localhost:5000)
npm run dev
```

### Demo Accounts

| Role | Email | Password | Permissions |
| :--- | :--- | :--- | :--- |
| **Creator** | `creator@example.com` | `password123` | Upload videos, manage broadcasts in Creator Studio & Dashboard, view `$facet` analytics |
| **Viewer** | `viewer@example.com` | `password123` | Stream videos, follow creators, toggle likes, post/delete own comments |
| **Admin** | `admin@example.com` | `password123` | Full moderation access across all videos and comments |

---

## 5. REST API Reference

| Category | Method & Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| **Health** | `GET /api/health` | Public | Server online status & uptime |
| **Auth** | `POST /api/auth/register` | Public | Register user with DNS MX & password checks |
| **Auth** | `POST /api/auth/login` | Public | Authenticate user & return JWT |
| **Auth** | `GET /api/auth/me` | Protected | Current user profile & following list |
| **Auth** | `POST /api/auth/follow/:creatorId` | Protected | Toggle follow/unfollow creator channel |
| **Auth** | `GET /api/auth/channels` | Public | List recommended channels for sidebar |
| **Videos** | `GET /api/videos` | Public | Paginated catalog (`category`, `search`, `sort`, `page`, `limit`) |
| **Videos** | `GET /api/videos/:id/stream` | Public | HTTP 206 Partial Content byte-range video stream |
| **Videos** | `GET /api/videos/analytics` | Public | Mongoose `$facet` & `$group` platform analytics |
| **Videos** | `GET /api/videos/:id` | Public | Video details (increments `views` & populates creator/comments) |
| **Videos** | `POST /api/videos` | `creator`, `admin` | Upload MP4 video & cover thumbnail via Multer |
| **Videos** | `PUT /api/videos/:id` | Owner, `admin` | Update stream metadata |
| **Videos** | `DELETE /api/videos/:id` | Owner, `admin` | Cascade delete video, comments, and media files |
| **Videos** | `POST /api/videos/:id/like` | Protected | Toggle video like/unlike |
| **Comments** | `GET /api/videos/:videoId/comments` | Public | Retrieve comments for a video |
| **Comments** | `POST /api/videos/:videoId/comments` | Protected | Post a comment |
| **Comments** | `DELETE /api/comments/:id` | Author, `admin` | Delete a comment |

---

## 6. System Design Documentation

- **Case Study Report (28 Pages):** [`StreamPulse_System_Design_CaseStudy.pdf`](./StreamPulse_System_Design_CaseStudy.pdf) / [`.docx`](./StreamPulse_System_Design_CaseStudy.docx)
- **Entity-Relationship Diagram:** [`StreamPulse_ER_Diagram.png`](./StreamPulse_ER_Diagram.png)
- **Team (Group G-24 — Chitkara University, 24CSE0318):** Ram Raul Bhardwaj, Pulkit Jindal, Pushkar Gupta, Ojas
