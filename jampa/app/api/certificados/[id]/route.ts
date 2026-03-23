import { prisma } from '../../../lib/prisma'
import { NextResponse } from 'next/server'

export async function PATCH(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const idCertificado = parseInt(id, 10)

    if (Number.isNaN(idCertificado)) {
      return NextResponse.json({ error: 'ID inválido' }, { status: 400 })
    }

    const existente = await prisma.certificados.findUnique({
      where: {
        id_certificado: idCertificado,
      },
    })

    if (!existente) {
      return NextResponse.json(
        { error: 'Certificado no encontrado' },
        { status: 404 }
      )
    }

    const nuevoStatus = existente.status === 1 ? 0 : 1

    const actualizado = await prisma.certificados.update({
      where: {
        id_certificado: idCertificado,
      },
      data: {
        status: nuevoStatus,
      },
    })

    return NextResponse.json(actualizado)
  } catch (error) {
    console.error(error)
    return NextResponse.json(
      { error: 'Error al actualizar certificado' },
      { status: 500 }
    )
  }
}