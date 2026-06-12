SwiftChat — Frontend

The React + Vite frontend for SwiftChat, a full-stack real-time messaging platform with one-to-one and group chat, live message delivery, typing indicators, presence tracking, reactions, replies, forwarding, and pinned messages.

Live app: swiftchat-frontend-beta.vercel.app
Backend repo: github.com/dinamain/swiftchat

Features

JWT-based authentication (signup, login, logout, auto token refresh)
Protected routes with token expiry checks
Real-time one-to-one and group messaging over WebSockets
Typing indicators and online presence
Message reactions (👍 ❤️ 🔥)
Reply to messages with quoted preview
Forward messages to other conversations
Pin / unpin messages
Group management — create groups, add/remove members, rename, transfer ownership, leave, delete group


Tech Stack

React 18 + Vite
React Router
Axios
Native WebSocket API


Getting Started

git clone https://github.com/dinamain/swiftchat-frontend.git
cd swiftchat-frontend
npm install
npm run dev

The app runs on http://localhost:5173 and connects to the deployed SwiftChat backend API.

Project Structure
src/
├── api.js              # Axios instance with JWT interceptors
├── pages/
│   ├── Login.jsx
│   ├── Signup.jsx
│   ├── Dashboard.jsx    # Conversation list
│   ├── ChatRoom.jsx     # Real-time chat with reactions, replies, pinning
│   ├── NewChat.jsx      # Start a direct conversation
│   ├── NewGroup.jsx     # Create a group conversation
│   └── GroupSettings.jsx # Manage group members and settings
└── components/
    └── ProtectedRoute.jsx


Backend

This frontend connects to a Django REST + Django Channels backend with PostgreSQL and Redis, deployed on Render. See the backend repository for API documentation (Swagger/OpenAPI) and setup instructions.
