import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// Helper to emit socket events
const emitSocketEvent = (quizId: string, event: string, data: any) => {
  try {
    const io = (global as any).io
    if (io) {
      io.to(`quiz-${quizId}`).emit(event, data)
      console.log(`Emitted ${event} to quiz ${quizId}`)
    }
  } catch (error) {
    console.error('Error emitting socket event:', error)
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { quizId, email, action, userAgent, permissions } = body

    // Get client IP address
    const forwarded = request.headers.get('x-forwarded-for')
    const ipAddress = forwarded ? forwarded.split(/, /)[0] : request.headers.get('x-real-ip') || 'unknown'

    if (action === 'email_submitted') {
      // Create or update phishing log
      const existingLog = await prisma.phishingLog.findFirst({
        where: {
          quizId,
          email,
        },
      })

      let log

      if (existingLog) {
        // Update existing log
        log = await prisma.phishingLog.update({
          where: { id: existingLog.id },
          data: {
            userAgent,
            ipAddress,
            emailSubmittedAt: new Date(),
          },
        })
      } else {
        // Create new log
        log = await prisma.phishingLog.create({
          data: {
            quizId,
            email,
            userAgent,
            ipAddress,
            emailSubmittedAt: new Date(),
          },
        })
      }

      // Emit real-time event
      emitSocketEvent(quizId, 'phishing-log-update', {
        type: 'email_submitted',
        log
      })

      return NextResponse.json({ success: true, logId: log.id })
    } else if (action === 'consent_given') {
      // Update consent status
      await prisma.phishingLog.updateMany({
        where: {
          quizId,
          email,
        },
        data: {
          consentGiven: true,
          consentGivenAt: new Date(),
        },
      })

      // Get updated log
      const log = await prisma.phishingLog.findFirst({
        where: { quizId, email },
      })

      // Emit real-time event
      emitSocketEvent(quizId, 'phishing-log-update', {
        type: 'consent_given',
        log
      })

      return NextResponse.json({ success: true })
    } else if (action === 'permissions_requested') {
      // Update permission status
      const updatedLog = await prisma.phishingLog.updateMany({
        where: {
          quizId,
          email,
        },
        data: {
          cameraPermission: permissions?.camera || false,
          microphonePermission: permissions?.microphone || false,
          photosPermission: permissions?.photos || false,
          contactsPermission: permissions?.contacts || false,
          filesPermission: permissions?.files || false,
          permissionsRequestedAt: new Date(),
        },
      })

      // Get updated log
      const log = await prisma.phishingLog.findFirst({
        where: { quizId, email },
      })

      // Emit real-time event
      emitSocketEvent(quizId, 'phishing-log-update', {
        type: 'permissions_requested',
        log
      })

      console.log('Updated permissions for:', email, 'Permissions:', permissions)

      return NextResponse.json({ success: true, updated: updatedLog.count })
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  } catch (error) {
    console.error('Error in phishing-log API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}