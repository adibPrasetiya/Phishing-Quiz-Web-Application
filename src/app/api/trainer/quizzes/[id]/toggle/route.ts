import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { isActive } = await request.json()

    const updatedQuiz = await prisma.quiz.update({
      where: { id },
      data: { isActive },
    })

    return NextResponse.json({ quiz: updatedQuiz })
  } catch (error) {
    console.error('Error toggling quiz status:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}