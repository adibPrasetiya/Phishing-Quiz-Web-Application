import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  try {
    const { quizId, email, answers } = await request.json()

    // Get quiz with questions to calculate score
    const quiz = await prisma.quiz.findUnique({
      where: { id: quizId },
      include: {
        questions: true,
      },
    })

    if (!quiz) {
      return NextResponse.json(
        { error: 'Quiz not found' },
        { status: 404 }
      )
    }

    // Calculate score
    let correctAnswers = 0
    quiz.questions.forEach(question => {
      if (answers[question.id] === question.correctAnswer) {
        correctAnswers++
      }
    })

    const score = Math.round((correctAnswers / quiz.questions.length) * 100)

    // Check if session already exists
    const existingSession = await prisma.quizSession.findFirst({
      where: {
        quizId,
        email,
      },
    })

    if (existingSession) {
      // Update existing session
      const updatedSession = await prisma.quizSession.update({
        where: { id: existingSession.id },
        data: {
          score,
          completedAt: new Date(),
        },
      })
      return NextResponse.json({ success: true, score, sessionId: updatedSession.id })
    } else {
      // Create new session
      const newSession = await prisma.quizSession.create({
        data: {
          quizId,
          email,
          score,
          completedAt: new Date(),
        },
      })
      return NextResponse.json({ success: true, score, sessionId: newSession.id })
    }
  } catch (error) {
    console.error('Error submitting quiz:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}