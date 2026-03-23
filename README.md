# 🌌 AstroAI — Space Exploration Chatbot

A full-stack MERN chatbot purpose-built for space exploration enthusiasts. Powered by Claude Sonnet 4, featuring real-time streaming responses, conversation history persistence, and a stunning cosmic UI.

---

## ✨ Features

- **Streaming AI responses** — Token-by-token streaming with live cursor animation
- **Space-expert persona** — Claude trained with deep space knowledge via system prompt
- **Conversation history** — MongoDB persists all chats with session management
- **Cosmic UI** — Animated starfield canvas, nebula glows, Space Mono typography
- **Suggestion cards** — Guided prompts for new users
- **Mobile responsive** — Collapsible sidebar, touch-friendly input
- **Error handling** — Graceful error states with retry support
- **Session management** — Create, switch, and delete conversation sessions

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| AI | Anthropic Claude Sonnet 4 (Streaming) |
| Styling | Pure CSS with CSS Variables |
| Fonts | Syne + Space Mono (Google Fonts) |
| Deployment | Vercel |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Anthropic API key → https://console.anthropic.com

### 1. Clone & Install

```bash
# Install all dependencies at once
npm run install-all
```

Or manually:
```bash
npm install
cd server && npm install
cd ../client && npm install
```

### 2. Configure Environment

```bash
cd server
cp .env.example .env
```

Edit `server/.env`:
```env
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxxxxxxxxx
MONGODB_URI=mongodb://localhost:27017/astroai
PORT=5000
CLIENT_URL=http://localhost:5173
```

### 3. Start Development

```bash
# From root — starts both server and client
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:5000
- Health check: http://localhost:5000/api/health

---

## 📁 Project Structure

```
astroai/
├── package.json              # Root scripts (concurrently)
├── vercel.json               # Vercel deployment config
│
├── server/
│   ├── index.js              # Express app + MongoDB connection
│   ├── package.json
│   ├── .env.example          # Environment template
│   ├── models/
│   │   └── Conversation.js   # Mongoose schema
│   └── routes/
│       └── chat.js           # Chat API + Anthropic streaming
│
└── client/
    ├── index.html
    ├── vite.config.js
    ├── package.json
    └── src/
        ├── main.jsx
        ├── App.jsx             # Root component + layout
        ├── index.css           # Full design system
        ├── components/
        │   ├── StarField.jsx   # Animated canvas background
        │   ├── Sidebar.jsx     # Session history sidebar
        │   ├── MessageBubble.jsx  # Chat messages + markdown
        │   ├── InputBar.jsx    # Textarea + send button
        │   └── WelcomeScreen.jsx  # Empty state + suggestions
        └── hooks/
            └── useChat.js      # Chat state + streaming logic
```

---

## 🌐 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Server health check |
| `POST` | `/api/chat/message` | Send message (SSE streaming) |
| `GET` | `/api/chat/history/:sessionId` | Load conversation history |
| `GET` | `/api/chat/sessions` | List all sessions |
| `DELETE` | `/api/chat/session/:sessionId` | Delete a session |

---

## ☁️ Deploy to Vercel

### Option A: Vercel CLI

```bash
npm i -g vercel
vercel

# Set environment variables
vercel env add ANTHROPIC_API_KEY
vercel env add MONGODB_URI
```

### Option B: GitHub Integration

1. Push to GitHub
2. Import repo in Vercel dashboard
3. Add environment variables:
   - `ANTHROPIC_API_KEY`
   - `MONGODB_URI` (use MongoDB Atlas for production)
4. Deploy

### MongoDB Atlas (Free Tier)
1. Create account at https://cloud.mongodb.com
2. Create a free M0 cluster
3. Get connection string: `mongodb+srv://user:pass@cluster.mongodb.net/astroai`
4. Add to Vercel env vars

---

## 🎨 Design Decisions

### Why Space Mono + Syne?
- **Syne** — Geometric display font that feels futuristic without being cliché
- **Space Mono** — Monospace for timestamps, labels, and status indicators reinforces the "mission control" aesthetic

### Streaming UX
Responses stream token-by-token with a blinking cursor, making the AI feel alive and responsive rather than showing a loading spinner for 3-5 seconds.

### Canvas Starfield
Pure JavaScript canvas animation — no libraries, twinkling stars with randomized opacity, sizes, and colors. Nebula gradients add depth without overwhelming the UI.

### No External UI Libraries
Intentional choice — the entire design system is ~400 lines of custom CSS using CSS variables for consistency. This makes the space theme truly cohesive rather than fighting against a component library's defaults.

---

## 🔧 Customization

### Change the AI Topic
Edit the `SPACE_SYSTEM_PROMPT` in `server/routes/chat.js` to change the chatbot's expertise domain.

### Add More Suggestions
Edit the `SUGGESTIONS` array in `client/src/components/WelcomeScreen.jsx`.

### Adjust Colors
All colors are CSS variables in `client/src/index.css` under `:root {}`.

---

## 📝 Environment Variables Reference

| Variable | Required | Description |
|----------|----------|-------------|
| `ANTHROPIC_API_KEY` | ✅ | Your Anthropic API key |
| `MONGODB_URI` | ✅ | MongoDB connection string |
| `PORT` | ❌ | Server port (default: 5000) |
| `CLIENT_URL` | ❌ | Frontend URL for CORS (default: http://localhost:5173) |

---

## ⚠️ Notes

- Without a valid `ANTHROPIC_API_KEY`, the chat will return errors
- The server starts even without MongoDB (history features disabled)
- Session IDs are stored in `sessionStorage` — clearing browser storage starts fresh
- Chat context window uses last 20 messages to manage token costs

---

Built with 🚀 by AstroAI
