import { NextRequest } from 'next/server'
import { Server as HTTPServer } from 'http'
import { Server as SocketIOServer } from 'socket.io'

let io: SocketIOServer | undefined

export async function GET(req: NextRequest) {
  if (!io) {
    const httpServer = (req as any).socket?.server as HTTPServer

    if (httpServer) {
      io = new SocketIOServer(httpServer, {
        path: '/api/socket',
        addTrailingSlash: false,
        cors: {
          origin: '*',
          methods: ['GET', 'POST']
        }
      })

      io.on('connection', (socket) => {
        console.log('Client connected:', socket.id)

        socket.on('join-quiz', (quizId: string) => {
          socket.join(`quiz-${quizId}`)
          console.log(`Client ${socket.id} joined quiz ${quizId}`)
        })

        socket.on('leave-quiz', (quizId: string) => {
          socket.leave(`quiz-${quizId}`)
          console.log(`Client ${socket.id} left quiz ${quizId}`)
        })

        socket.on('disconnect', () => {
          console.log('Client disconnected:', socket.id)
        })
      })
    }
  }

  return new Response('Socket.IO server running', { status: 200 })
}
