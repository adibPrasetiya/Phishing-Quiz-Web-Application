import { Server as HTTPServer } from 'http'
import { Server as SocketIOServer } from 'socket.io'

let io: SocketIOServer | null = null

export const initSocket = (server: HTTPServer) => {
  if (!io) {
    io = new SocketIOServer(server, {
      cors: {
        origin: '*',
        methods: ['GET', 'POST']
      },
      path: '/api/socket'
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

  return io
}

export const getIO = (): SocketIOServer | null => {
  return io
}

export const emitToQuiz = (quizId: string, event: string, data: any) => {
  if (io) {
    io.to(`quiz-${quizId}`).emit(event, data)
    console.log(`Emitted ${event} to quiz ${quizId}`)
  }
}
