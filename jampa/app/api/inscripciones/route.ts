import { prisma } from '../../lib/prisma'
import { NextResponse } from 'next/server'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const id_relacion = searchParams.get('id_relacion')
    const id_colegio = searchParams.get('id_colegio')

    const inscripciones = await prisma.inscripciones.findMany({
      where: id_relacion ? { id_relacion: Number(id_relacion) } : {},
      include: {
        alumno: true,
        relacion: true,
      },
      orderBy: {
        id_inscripcion: 'desc',
      },
    })

    const limpias = inscripciones.filter((i) => {
      const coincideRelacion = i.alumno.id_colegio === i.relacion.id_colegio

      if (id_colegio) {
        return (
          coincideRelacion &&
          i.alumno.id_colegio === Number(id_colegio) &&
          i.relacion.id_colegio === Number(id_colegio)
        )
      }

      return coincideRelacion
    })

    return NextResponse.json(limpias)
  } catch (error) {
    console.error(error)
    return NextResponse.json(
      { ok: false, error: 'Error al obtener inscripciones' },
      { status: 500 }
    )
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()

    const idRelacion = Number(body.id_relacion)
    const idAlumno = Number(body.id_alumno)

    if (!idRelacion || Number.isNaN(idRelacion)) {
      return NextResponse.json(
        { ok: false, error: 'id_relacion inválido' },
        { status: 400 }
      )
    }

    if (!idAlumno || Number.isNaN(idAlumno)) {
      return NextResponse.json(
        { ok: false, error: 'id_alumno inválido' },
        { status: 400 }
      )
    }

    const relacion = await prisma.colegio_cursos.findUnique({
      where: {
        id_relacion: idRelacion,
      },
    })

    if (!relacion) {
      return NextResponse.json(
        { ok: false, error: 'No se encontró la relación colegio-curso' },
        { status: 404 }
      )
    }

    const alumno = await prisma.alumnos.findUnique({
      where: {
        id_alumno: idAlumno,
      },
    })

    if (!alumno) {
      return NextResponse.json(
        { ok: false, error: 'Alumno no encontrado' },
        { status: 404 }
      )
    }

    if (alumno.id_colegio !== relacion.id_colegio) {
      return NextResponse.json(
        {
          ok: false,
          error: 'Ese alumno no pertenece a la escuela seleccionada',
        },
        { status: 400 }
      )
    }

    const existente = await prisma.inscripciones.findFirst({
      where: {
        id_relacion: idRelacion,
        id_alumno: idAlumno,
      },
    })

    if (existente) {
      return NextResponse.json(
        { ok: false, error: 'Ese alumno ya está inscrito en ese curso' },
        { status: 400 }
      )
    }

    const nuevaInscripcion = await prisma.inscripciones.create({
      data: {
        id_relacion: idRelacion,
        id_alumno: idAlumno,
        fecha_inscripcion: body.fecha_inscripcion
          ? new Date(`${body.fecha_inscripcion}T12:00:00`)
          : new Date(),
      },
    })

    return NextResponse.json(nuevaInscripcion, { status: 201 })
  } catch (error) {
    console.error(error)
    return NextResponse.json(
      { ok: false, error: 'Error al crear inscripción' },
      { status: 500 }
    )
  }
}