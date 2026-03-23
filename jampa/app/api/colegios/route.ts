import { prisma } from '../../lib/prisma'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const colegios = await prisma.colegios.findMany({
      orderBy: {
        id_colegio: 'desc',
      },
    })

    return NextResponse.json(colegios)
  } catch (error) {
    console.error(error)
    return NextResponse.json(
      { ok: false, error: 'Error al obtener colegios' },
      { status: 500 }
    )
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()

    const existente = await prisma.colegios.findFirst({
      where: {
        nombre_colegio: body.nombre_colegio,
      },
    })

    if (existente) {
      return NextResponse.json(
        { error: 'Ese colegio ya existe' },
        { status: 400 }
      )
    }

    const nuevoColegio = await prisma.colegios.create({
      data: {
        nombre_colegio: body.nombre_colegio,
        ubicacion: body.ubicacion || null,
        contacto_director: body.contacto_director || null,
      },
    })

    return NextResponse.json(nuevoColegio, { status: 201 })
  } catch (error) {
    console.error(error)
    return NextResponse.json(
      { ok: false, error: 'Error al crear colegio' },
      { status: 500 }
    )
  }
}