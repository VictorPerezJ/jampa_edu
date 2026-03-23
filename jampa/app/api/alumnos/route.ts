import { prisma } from '../../lib/prisma'
import { NextResponse } from 'next/server'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const id_colegio = searchParams.get('id_colegio')

    const alumnos = await prisma.alumnos.findMany({
      where: id_colegio ? { id_colegio: Number(id_colegio) } : undefined,
      include: {
        colegio: true,
      },
      orderBy: {
        id_alumno: 'desc',
      },
    })

    return NextResponse.json(alumnos)
  } catch (error) {
    console.error(error)
    return NextResponse.json(
      { error: 'Error al obtener alumnos' },
      { status: 500 }
    )
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()

    const existente = await prisma.alumnos.findFirst({
      where: {
        id_colegio: Number(body.id_colegio),
        nombre_completo: body.nombre_completo,
      },
    })

    if (existente) {
      return NextResponse.json(
        { error: 'Ese alumno ya existe en esa escuela' },
        { status: 400 }
      )
    }

    const nuevoAlumno = await prisma.alumnos.create({
      data: {
        id_colegio: Number(body.id_colegio),
        nombre_completo: body.nombre_completo,
        grado_grupo: body.grado_grupo || null,
        fecha_inscripcion: body.fecha_inscripcion
          ? new Date(`${body.fecha_inscripcion}T12:00:00`)
          : null,
      },
    })

    return NextResponse.json(nuevoAlumno, { status: 201 })
  } catch (error) {
    console.error(error)
    return NextResponse.json(
      { error: 'Error al crear alumno' },
      { status: 500 }
    )
  }
}