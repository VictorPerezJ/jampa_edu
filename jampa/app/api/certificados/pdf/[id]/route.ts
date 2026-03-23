import { prisma } from '../../../../lib/prisma'
import { NextResponse } from 'next/server'
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib'
import QRCode from 'qrcode'
import fs from 'fs'
import path from 'path'

export const runtime = 'nodejs'

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params

    const certificado = await prisma.certificados.findUnique({
      where: {
        id_certificado: Number(id),
      },
      include: {
        alumno: {
          include: {
            colegio: true,
          },
        },
        curso: true,
      },
    })

    if (!certificado) {
      return NextResponse.json(
        { ok: false, error: 'Certificado no encontrado' },
        { status: 404 }
      )
    }

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
    const urlValidacion = `${baseUrl}/edu/certificado/${certificado.uuid_validacion}`

    const pdfDoc = await PDFDocument.create()
    const page = pdfDoc.addPage([1600, 900])

    const { width, height } = page.getSize()

    const plantillaPath = path.join(
      process.cwd(),
      'public/certificados/plantilla-diploma.jpg'
    )
    const plantillaBytes = fs.readFileSync(plantillaPath)
    const plantillaImage = await pdfDoc.embedJpg(plantillaBytes)

    page.drawImage(plantillaImage, {
      x: 0,
      y: 0,
      width,
      height,
    })

    const font = await pdfDoc.embedFont(StandardFonts.Helvetica)
    const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold)
    const italicFont = await pdfDoc.embedFont(StandardFonts.HelveticaOblique)

    const qrDataUrl = await QRCode.toDataURL(urlValidacion)
    const qrImageBytes = Buffer.from(qrDataUrl.split(',')[1], 'base64')
    const qrImage = await pdfDoc.embedPng(qrImageBytes)

    const azulOscuro = rgb(0.09, 0.16, 0.32)
    const gris = rgb(0.25, 0.25, 0.25)

    // NOMBRE DEL ALUMNO
    const nombre = certificado.alumno.nombre_completo.toUpperCase()
    const nombreSize = nombre.length > 28 ? 42 : 52
    const nombreWidth = boldFont.widthOfTextAtSize(nombre, nombreSize)

    page.drawText(nombre, {
      x: (width - nombreWidth) / 2,
      y: 420,
      size: nombreSize,
      font: boldFont,
      color: azulOscuro,
    })

    // TEXTO DESCRIPTIVO
    const texto1 =
      'Por su destacada participación y entusiasmo en el descubrimiento de la ciencia,'
    const texto2 =
      'la programación y las nuevas tecnologías durante el curso escolar.'

    const texto1Width = font.widthOfTextAtSize(texto1, 24)
    const texto2Width = font.widthOfTextAtSize(texto2, 24)

    page.drawText(texto1, {
      x: (width - texto1Width) / 2,
      y: 360,
      size: 24,
      font,
      color: gris,
    })

    page.drawText(texto2, {
      x: (width - texto2Width) / 2,
      y: 328,
      size: 24,
      font,
      color: gris,
    })

    // CURSO / NIVEL
    const nivelTexto = `CURSO: ${certificado.curso.nombre_curso.toUpperCase()}`
    const nivelWidth = boldFont.widthOfTextAtSize(nivelTexto, 22)

    page.drawText(nivelTexto, {
      x: (width - nivelWidth) / 2,
      y: 270,
      size: 22,
      font: boldFont,
      color: azulOscuro,
    })

    // ESCUELA
    const escuela = certificado.alumno.colegio.nombre_colegio.toUpperCase()
    const escuelaWidth = boldFont.widthOfTextAtSize(escuela, 22)

    page.drawText(escuela, {
      x: (width - escuelaWidth) / 2,
      y: 60,
      size: 22,
      font: boldFont,
      color: azulOscuro,
    })

    // FECHA
    const fecha = new Date(certificado.fecha_emision).toLocaleDateString()
    const fechaWidth = font.widthOfTextAtSize(fecha, 20)

    page.drawText(fecha, {
      x: (width - fechaWidth) / 2,
      y: 32,
      size: 20,
      font,
      color: gris,
    })

    // FIRMA IZQUIERDA
    page.drawText('Director/a', {
      x: 180,
      y: 160,
      size: 34,
      font: italicFont,
      color: rgb(0.1, 0.1, 0.1),
    })

    // FIRMA DERECHA
    page.drawText('Profesor/a', {
      x: 1190,
      y: 160,
      size: 34,
      font: italicFont,
      color: rgb(0.1, 0.1, 0.1),
    })

    // QR
    page.drawImage(qrImage, {
      x: 725,
      y: 90,
      width: 150,
      height: 150,
    })

    // UUID pequeño
    page.drawText(`UUID: ${certificado.uuid_validacion}`, {
      x: 40,
      y: 30,
      size: 12,
      font,
      color: rgb(0.35, 0.35, 0.35),
    })

    const pdfBytes = await pdfDoc.save()

    return new NextResponse(new Uint8Array(pdfBytes), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename=certificado-${certificado.id_certificado}.pdf`,
      },
    })
  } catch (error) {
    console.error('PDF ERROR:', error)
    return NextResponse.json(
      {
        ok: false,
        error: 'Error generando PDF',
        detalle: error instanceof Error ? error.message : 'Error desconocido',
      },
      { status: 500 }
    )
  }
}