import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

const SIZE_LABELS: Record<string, string> = {
  small: 'Pequeño',
  medium: 'Mediano',
  large: 'Grande',
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const {
    name,
    phone,
    mail,
    age,
    gender,
    date,
    timeSlot,
    artistId,
    bodyPart,
    size,
    pinterestUrl,
    description,
  } = req.body

  const studioEmail = process.env.STUDIO_EMAIL
  if (!studioEmail) {
    return res.status(500).json({ error: 'STUDIO_EMAIL not configured' })
  }

  const sizeLabel = SIZE_LABELS[size] ?? size

  const summaryRows = [
    ['Nombre', name],
    ['Teléfono', phone],
    ['E-mail', mail],
    ['Edad', age],
    ...(gender ? [['Género', gender]] : []),
    ['Fecha', date],
    ['Horario', timeSlot],
    ['Profesional', artistId],
    ['Parte del cuerpo', bodyPart],
    ['Tamaño', sizeLabel],
    ...(pinterestUrl ? [['Referencia', pinterestUrl]] : []),
    ...(description ? [['Descripción', description]] : []),
  ] as [string, string][]

  const tableRows = summaryRows
    .map(
      ([label, value]) => `
      <tr>
        <td style="padding:6px 12px;font-weight:600;white-space:nowrap;">${label}</td>
        <td style="padding:6px 12px;">${value}</td>
      </tr>`,
    )
    .join('')

  const summaryTable = `
    <table style="border-collapse:collapse;width:100%;font-size:14px;">
      <tbody>${tableRows}</tbody>
    </table>`

  const [confirmationResult, notificationResult] = await Promise.all([
    resend.emails.send({
      from: `${process.env.FROM_NAME ?? 'Estudio de Tatuajes'} <${process.env.FROM_EMAIL ?? 'noreply@resend.dev'}>`,
      to: mail,
      subject: '¡Tu reserva fue recibida!',
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto;">
          <h2>¡Hola, ${name}!</h2>
          <p>Recibimos tu solicitud de turno. Te confirmamos los detalles:</p>
          ${summaryTable}
          <p style="margin-top:24px;color:#555;">
            Tu turno es <strong>provisional</strong> hasta ser confirmado por el estudio.
            Te contactaremos a la brevedad.
          </p>
        </div>`,
    }),

    resend.emails.send({
      from: `${process.env.FROM_NAME ?? 'Formulario de Reservas'} <${process.env.FROM_EMAIL ?? 'noreply@resend.dev'}>`,
      to: studioEmail,
      subject: `Nueva reserva — ${name} — ${date} ${timeSlot}`,
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto;">
          <h2>Nueva solicitud de turno</h2>
          ${summaryTable}
        </div>`,
    }),
  ])

  if (confirmationResult.error || notificationResult.error) {
    console.error('Resend error:', confirmationResult.error ?? notificationResult.error)
    return res.status(500).json({ error: 'Error al enviar el correo' })
  }

  return res.status(200).json({ ok: true })
}
