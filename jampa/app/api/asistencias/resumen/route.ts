import { prisma } from '../../../lib/prisma'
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
        asistencias: true,
      },
    })

    const totalSesiones = sesiones.length
    const mapa = new Map<number, { asistencias: number }>()

    for (const sesion of sesiones) {
      for (const asistencia of sesion.asistencias) {
        if (!mapa.has(asistencia.id_alumno)) {
          mapa.set(asistencia.id_alumno, { asistencias: 0 })
        }

        if (asistencia.presente) {
          mapa.get(asistencia.id_alumno)!.asistencias += 1
        }
      }
    }

    const resumen = Array.from(mapa.entries()).map(([id_alumno, data]) => ({
      id_alumno,
      total_sesiones: totalSesiones,
      asistencias: data.asistencias,
      porcentaje:
        totalSesiones > 0 ? (data.asistencias / totalSesiones) * 100 : 0,
    }))

    return NextResponse.json(resumen)
  } catch (error) {
    console.error(error)
    return NextResponse.json(
      { error: 'Error al obtener resumen de asistencias' },
      { status: 500 }
    )
  }
}