import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  try {
    const { pin } = await request.json()

    if (!pin || pin.length !== 5) {
      return NextResponse.json(
        { error: 'PIN harus 5 digit' },
        { status: 400 }
      )
    }

    // Find quiz by PIN
    const quiz = await prisma.quiz.findUnique({
      where: {
        pin: pin,
      },
      select: {
        id: true,
        title: true,
        isActive: true,
      },
    })

    if (!quiz) {
      return NextResponse.json(
        { error: 'PIN tidak ditemukan' },
        { status: 404 }
      )
    }

    if (!quiz.isActive) {
      return NextResponse.json(
        { error: 'Quiz tidak aktif' },
        { status: 400 }
      )
    }

    return NextResponse.json({
      success: true,
      quizId: quiz.id,
      title: quiz.title,
    })
  } catch (error) {
    console.error('Error verifying PIN:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
      { status: 500 }
    )
  }
}
