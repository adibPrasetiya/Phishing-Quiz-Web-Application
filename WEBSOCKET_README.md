# WebSocket Real-time Implementation

## 📡 Overview

Aplikasi ini menggunakan Socket.IO untuk real-time updates pada dashboard analisis phishing. Setiap kali ada aktivitas phishing (email submitted, consent given, permissions requested), data akan langsung muncul di dashboard trainer tanpa perlu refresh halaman.

## 🚀 Setup

### 1. Install Dependencies

```bash
npm install socket.io socket.io-client
```

### 2. Custom Server

Aplikasi menggunakan custom Node.js server (`server.js`) untuk support Socket.IO:

```bash
npm run dev  # Development mode dengan hot reload
npm run start  # Production mode
```

## 🔌 How It Works

### Server Side (`server.js`)

- Custom HTTP server dibuat dengan `http.createServer`
- Socket.IO server di-attach ke HTTP server
- Socket events:
  - `join-quiz`: Client join room berdasarkan quiz ID
  - `leave-quiz`: Client leave room
  - `disconnect`: Client disconnect

### API Integration (`/api/phishing-log/route.ts`)

Setiap kali ada log aktivitas phishing:

```typescript
// Emit event ke semua clients yang join quiz room
emitSocketEvent(quizId, 'phishing-log-update', {
  type: 'email_submitted', // atau 'consent_given', 'permissions_requested'
  log: updatedLogData
})
```

### Client Side (`/trainer/quiz/[id]/page.tsx`)

```typescript
// 1. Connect to Socket.IO
const socket = io({ path: '/api/socket' })

// 2. Join quiz room
socket.emit('join-quiz', quizId)

// 3. Listen for updates
socket.on('phishing-log-update', (data) => {
  loadPhishingLogs() // Reload data
})

// 4. Cleanup on unmount
socket.emit('leave-quiz', quizId)
socket.disconnect()
```

## 📊 Real-time Events

### Event Types

1. **email_submitted**
   - Triggered: Ketika peserta submit email di fake login page
   - Data: Email, IP address, User agent, Timestamp

2. **consent_given**
   - Triggered: Ketika peserta klik "Allow" di consent page
   - Data: Consent status, Timestamp

3. **permissions_requested**
   - Triggered: Ketika peserta grant permissions (camera, mic, etc)
   - Data: Permission types (camera, microphone, photos, contacts, files)

## 🎨 UI Indicators

### Connection Status Badge

```tsx
<div className={`badge ${isConnected ? 'bg-success' : 'bg-secondary'}`}>
  {isConnected ? 'Real-time Active' : 'Connecting...'}
</div>
```

- 🟢 Green badge with pulse animation: Connected
- ⚪ Gray badge: Disconnected/Connecting

### New Log Animation

- New logs slide in dari kiri dengan highlight hijau
- Animation: `slideInNewLog` (1 second duration)

## 🔧 Configuration

### Socket.IO Path

Default path: `/api/socket`

Ubah di:
- `server.js`: `path: '/api/socket'`
- Client: `io({ path: '/api/socket' })`

### CORS Settings

```javascript
cors: {
  origin: '*',
  methods: ['GET', 'POST']
}
```

Untuk production, ganti `origin: '*'` dengan domain spesifik.

## 🐛 Debugging

### Server Logs

```bash
# Terminal akan menampilkan:
Client connected: <socket-id>
Client <socket-id> joined quiz <quiz-id>
Emitted phishing-log-update to quiz <quiz-id>
Client disconnected: <socket-id>
```

### Browser Console

```javascript
// Cek connection status
console.log(socket.connected) // true/false

// Manual emit event
socket.emit('join-quiz', 'quiz-id-here')

// Listen to all events
socket.onAny((event, ...args) => {
  console.log(event, args)
})
```

## 📝 Notes

- Socket.IO menggunakan **WebSocket** dengan fallback ke **long polling**
- Rooms digunakan untuk isolasi events per quiz
- Auto-reconnect enabled by default
- Heartbeat mechanism untuk detect disconnections

## 🔐 Security Considerations

1. **Room Isolation**: Setiap quiz memiliki room sendiri (`quiz-${quizId}`)
2. **No Auth Required**: Socket connection tidak memerlukan auth (simulasi)
3. **Read-only**: Clients hanya receive updates, tidak bisa modify data via socket

## 🎯 Future Improvements

- [ ] Add authentication untuk socket connections
- [ ] Implement room-based permissions
- [ ] Add more granular events (quiz started, quiz completed, etc)
- [ ] Rate limiting untuk prevent spam
- [ ] Binary protocol untuk better performance
- [ ] Socket clustering untuk horizontal scaling

## 📚 Resources

- [Socket.IO Documentation](https://socket.io/docs/)
- [Next.js Custom Server](https://nextjs.org/docs/advanced-features/custom-server)
- [Socket.IO Rooms](https://socket.io/docs/v4/rooms/)
