import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

export interface LeaveRequestEmailData {
  to: string
  employeeName: string
  startDate: string
  endDate: string
  type: string
  reason?: string
}

export async function sendLeaveRequestReceivedEmail(data: LeaveRequestEmailData) {
  const { to, employeeName, startDate, endDate, type, reason } = data

  const subject = 'Demande de congé reçue - Apex Horizon'
  const html = `
    <h2>Bonjour ${employeeName},</h2>
    <p>Nous avons bien reçu votre demande de congé :</p>
    <ul>
      <li><strong>Type :</strong> ${type}</li>
      <li><strong>Du :</strong> ${startDate}</li>
      <li><strong>Au :</strong> ${endDate}</li>
      ${reason ? `<li><strong>Motif :</strong> ${reason}</li>` : ''}
    </ul>
    <p>Votre demande est en cours d'examen. Vous recevrez une notification une fois qu'elle sera traitée.</p>
    <p>Cordialement,<br/>L'équipe Apex Horizon</p>
  `

  try {
    const result = await resend.emails.send({
      from: 'Apex Horizon <noreply@apexhorizon.com>',
      to,
      subject,
      html,
    })

    return result
  } catch (error) {
    console.error('Erreur envoi email:', error)
    throw error
  }
}

export async function sendLeaveRequestApprovedEmail(data: LeaveRequestEmailData) {
  const { to, employeeName, startDate, endDate, type } = data

  const subject = 'Demande de congé approuvée - Apex Horizon'
  const html = `
    <h2>Bonjour ${employeeName},</h2>
    <p><strong style="color: green;">Bonne nouvelle ! Votre demande de congé a été approuvée.</strong></p>
    <ul>
      <li><strong>Type :</strong> ${type}</li>
      <li><strong>Du :</strong> ${startDate}</li>
      <li><strong>Au :</strong> ${endDate}</li>
    </ul>
    <p>Profitez bien de votre repos !</p>
    <p>Cordialement,<br/>L'équipe Apex Horizon</p>
  `

  try {
    const result = await resend.emails.send({
      from: 'Apex Horizon <noreply@apexhorizon.com>',
      to,
      subject,
      html,
    })

    return result
  } catch (error) {
    console.error('Erreur envoi email:', error)
    throw error
  }
}

export async function sendLeaveRequestRejectedEmail(
  data: LeaveRequestEmailData & { rejectionReason?: string }
) {
  const { to, employeeName, startDate, endDate, type, rejectionReason } = data

  const subject = 'Demande de congé refusée - Apex Horizon'
  const html = `
    <h2>Bonjour ${employeeName},</h2>
    <p>Nous sommes désolés, mais votre demande de congé a été refusée :</p>
    <ul>
      <li><strong>Type :</strong> ${type}</li>
      <li><strong>Du :</strong> ${startDate}</li>
      <li><strong>Au :</strong> ${endDate}</li>
      ${rejectionReason ? `<li><strong>Motif du refus :</strong> ${rejectionReason}</li>` : ''}
    </ul>
    <p>N'hésitez pas à contacter votre responsable pour plus d'informations.</p>
    <p>Cordialement,<br/>L'équipe Apex Horizon</p>
  `

  try {
    const result = await resend.emails.send({
      from: 'Apex Horizon <noreply@apexhorizon.com>',
      to,
      subject,
      html,
    })

    return result
  } catch (error) {
    console.error('Erreur envoi email:', error)
    throw error
  }
}
