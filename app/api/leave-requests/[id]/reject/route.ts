import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { sendLeaveRequestRejectedEmail } from '@/lib/email'

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireAuth()
    const body = await request.json()
    const { rejectionReason } = body

    const leaveRequest = await prisma.leaveRequest.findUnique({
      where: { id: params.id },
    })

    if (!leaveRequest) {
      return NextResponse.json(
        { error: 'Demande de congé non trouvée' },
        { status: 404 }
      )
    }

    if (leaveRequest.status !== 'pending') {
      return NextResponse.json(
        { error: 'Cette demande a déjà été traitée' },
        { status: 400 }
      )
    }

    // Mettre à jour le statut
    const updated = await prisma.leaveRequest.update({
      where: { id: params.id },
      data: {
        status: 'rejected',
        approvedBy: user.email,
        approvedAt: new Date(),
        rejectionReason: rejectionReason || undefined,
      },
    })

    // Envoyer email de notification
    try {
      await sendLeaveRequestRejectedEmail({
        to: leaveRequest.employeeEmail,
        employeeName: `${leaveRequest.employeeFirstName} ${leaveRequest.employeeLastName}`,
        startDate: leaveRequest.startDate.toLocaleDateString('fr-FR'),
        endDate: leaveRequest.endDate.toLocaleDateString('fr-FR'),
        type: leaveRequest.type,
        rejectionReason,
      })
    } catch (emailError) {
      console.error('Erreur envoi email rejet:', emailError)
      // Continue quand même
    }

    return NextResponse.json(updated)
  } catch (error: any) {
    console.error('Erreur rejet:', error)
    return NextResponse.json(
      { error: error.message || 'Erreur lors du rejet' },
      { status: 500 }
    )
  }
}
