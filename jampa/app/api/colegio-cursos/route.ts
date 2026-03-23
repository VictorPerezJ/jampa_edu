import { prisma } from '../../lib/prisma'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const relaciones = await prisma.colegio_cursos.findMany({
      include: {
        colegio: true,
        curso: true,
      },
      orderBy: {
        id_relacion: 'desc',
      },
    })

    return NextResponse.json(relaciones)
  } catch (error) {
    console.error(error)
    return NextResponse.json(
      { error: 'Error al obtener relaciones' },
      { status: 500 }
    )
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()

    const existente = await prisma.colegio_cursos.findFirst({
      where: {
        id_colegio: Number(body.id_colegio),
        id_curso: Number(body.id_curso),
      },
    })

    if (existente) {
      return NextResponse.json(
        { error: 'Ese curso ya está asignado a esa escuela' },
        { status: 400 }
      )
    }

    const nuevaRelacion = await prisma.colegio_cursos.create({
      data: {
        id_colegio: Number(body.id_colegio),
        id_curso: Number(body.id_curso),
        instructor: body.instructor || null,
        periodo: body.periodo || null,
      },
    })

    return NextResponse.json(nuevaRelacion, { status: 201 })
  } catch (error) {
    console.error(error)
    return NextResponse.json(
      { error: 'Error al crear relación' },
      { status: 500 }
    )
  }
}