import { prisma } from '../../lib/prisma'
import { NextResponse } from 'next/server'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const id_relacion = searchParams.get('id_relacion')

    if (!id_relacion) {
      return NextResponse.json(
        { error: 'id_relacion es obligatorio' },
        { status: 400 }
      )
    }

    const sesiones = await prisma.sesiones_asistencia.findMany({
      where: {
        id_relacion: Number(id_relacion),
      },
      include: {
        asistencias: {
          include: {
            alumno: true,
          },
        },
      },
      orderBy: {
        fecha: 'desc',
      },
    })

    return NextResponse.json(sesiones)
  } catch (error) {
    console.error(error)
    return NextResponse.json(
      { error: 'Error al obtener asistencias' },
      { status: 500 }
    )
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()

    const idRelacion = Number(body.id_relacion)
    const alumnos = Array.isArray(body.alumnos) ? body.alumnos : []
    const fecha = body.fecha
      ? new Date(`${body.fecha}T12:00:00`)
      : new Date()

    if (!idRelacion || Number.isNaN(idRelacion)) {
      return NextResponse.json(
        { error: 'id_relacion inválido' },
        { status: 400 }
      )
    }

    if (alumnos.length === 0) {
      return NextResponse.json(
        { error: 'No se recibieron alumnos para asistencia' },
        { status: 400 }
      )
    }

    const fechaSolo = fecha.toISOString().slice(0, 10)

    let sesion = await prisma.sesiones_asistencia.findFirst({
      where: {
        id_relacion: idRelacion,
        fecha: new Date(`${fechaSolo}T12:00:00`),
      },
    })

    if (!sesion) {
      sesion = await prisma.sesiones_asistencia.create({
        data: {
          id_relacion: idRelacion,
          fecha: new Date(`${fechaSolo}T12:00:00`),
        },
      })
    }

    for (const item of alumnos) {
      const idAlumno = Number(item.id_alumno)
      const presente = Boolean(item.presente)

      const existente = await prisma.asistencias.findFirst({
        where: {
          id_sesion: sesion.id_sesion,
          id_alumno: idAlumno,
        },
      })

      if (existente) {
        await prisma.asistencias.update({
          where: {
            id_asistencia: existente.id_asistencia,
          },
          data: {
            presente,
          },
        })
      } else {
        await prisma.asistencias.create({
          data: {
            id_sesion: sesion.id_sesion,
            id_alumno: idAlumno,
            presente,
          },
        })
      }
    }

    return NextResponse.json({ ok: true, id_sesion: sesion.id_sesion })
  } catch (error) {
    console.error(error)
    return NextResponse.json(
      { error: 'Error al guardar asistencia' },
      { status: 500 }
    )
  }
}