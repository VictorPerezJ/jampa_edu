import { prisma } from '../../lib/prisma'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const cursos = await prisma.cursos.findMany({
      orderBy: {
        id_curso: 'desc',
      },
    })

    return NextResponse.json(cursos)
  } catch (error) {
    console.error('GET /api/cursos error:', error)

    return NextResponse.json(
      {
        ok: false,
        error: 'Error al obtener cursos',
        detalle: error instanceof Error ? error.message : 'Error desconocido',
      },
      { status: 500 }
    )
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()

    const existente = await prisma.cursos.findFirst({
      where: {
        nombre_curso: body.nombre_curso,
        nivel: body.nivel || 'General',
      },
    })

    if (existente) {
      return NextResponse.json(
        { error: 'Ese curso ya existe para ese nivel académico' },
        { status: 400 }
      )
    }

    const nuevoCurso = await prisma.cursos.create({
      data: {
        nombre_curso: body.nombre_curso,
        descripcion: body.descripcion || null,
        nivel: body.nivel || 'General',
      },
    })

    return NextResponse.json(nuevoCurso, { status: 201 })
  } catch (error) {
    console.error('POST /api/cursos error:', error)

    return NextResponse.json(
      {
        ok: false,
        error: 'Error al crear curso',
        detalle: error instanceof Error ? error.message : 'Error desconocido',
      },
      { status: 500 }
    )
  }
}