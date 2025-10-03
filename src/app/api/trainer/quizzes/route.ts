import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const quizzes = await prisma.quiz.findMany({
      include: {
        _count: {
          select: {
            questions: true,
            sessions: true,
            phishingLogs: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    return NextResponse.json({ quizzes })
  } catch (error) {
    console.error('Error fetching quizzes:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// Function to generate unique 5-digit PIN
async function generateUniquePin(): Promise<string> {
  let pin: string
  let isUnique = false

  while (!isUnique) {
    // Generate random 5-digit number
    pin = Math.floor(10000 + Math.random() * 90000).toString()

    // Check if PIN already exists
    const existingQuiz = await prisma.quiz.findUnique({
      where: { pin },
    })

    if (!existingQuiz) {
      isUnique = true
      return pin
    }
  }

  return '00000' // Fallback (should never reach here)
}

export async function POST(request: NextRequest) {
  try {
    const { title, description, questions } = await request.json()

    if (!title || !questions || questions.length === 0) {
      return NextResponse.json(
        { error: 'Title and questions are required' },
        { status: 400 }
      )
    }

    // Generate unique PIN
    const pin = await generateUniquePin()

    // Create quiz with questions
    const quiz = await prisma.quiz.create({
      data: {
        title,
        description: description || '',
        pin,
        questions: {
          create: questions.map((q: any, index: number) => ({
            question: q.question,
            options: JSON.stringify(q.options),
            correctAnswer: q.correctAnswer,
            order: index + 1,
          })),
        },
      },
      include: {
        questions: true,
      },
    })

    return NextResponse.json({ quiz })
  } catch (error) {
    console.error('Error creating quiz:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}