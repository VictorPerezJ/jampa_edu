import { prisma } from '../../lib/prisma'
import { NextResponse } from 'next/server'
import { v4 as uuidv4 } from 'uuid'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const id_colegio = searchParams.get('id_colegio')
    const id_relacion = searchParams.get('id_relacion')
    const search = searchParams.get('search')?.trim() || ''
    const page = Number(searchParams.get('page') || '1')
    const pageSize = Number(searchParams.get('pageSize') || '10')

    const where: any = {}

    if (id_colegio) {
      where.alumno = {
        ...(where.alumno || {}),
        id_colegio: Number(id_colegio),
      }
    }

    if (search) {
      where.alumno = {
        ...(where.alumno || {}),
        nombre_completo: {
          contains: search,
        },
      }
    }

    if (id_relacion) {
      const relacion = await prisma.colegio_cursos.findUnique({
        where: {
          id_relacion: Number(id_relacion),
        },
      })

      if (!relacion) {
        return NextResponse.json({
          data: [],
          total: 0,
          page,
          pageSize,
          totalPages: 0,
        })
      }

      where.id_curso = relacion.id_curso
    }

    const total = await prisma.certificados.count({ where })

    const certificados = await prisma.certificados.findMany({
      where,
      include: {
        alumno: {
          include: {
            colegio: true,
          },
        },
        curso: true,
      },
      orderBy: {
        id_certificado: 'desc',
      },
      skip: (page - 1) * pageSize,
      take: pageSize,
    })

    return NextResponse.json({
      data: certificados,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    })
  } catch (error) {
    console.error(error)
    return NextResponse.json(
      { error: 'Error al obtener certificados' },
      { status: 500 }
    )
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()

    const idAlumno = Number(body.id_alumno)
    const idRelacion = Number(body.id_relacion)

    // 🔽 VALIDAR ASISTENCIA 80%

    const sesiones = await prisma.sesiones_asistencia.findMany({
      where: {
        id_relacion: idRelacion,
      },
      include: {
        asistencias: {
          where: {
            id_alumno: idAlumno,
          },
        },
      },
    })

    const totalSesiones = sesiones.length

    const totalPresentes = sesiones.reduce((acc, sesion) => {
      const asistencia = sesion.asistencias[0]
      return acc + (asistencia?.presente ? 1 : 0)
    }, 0)

    const porcentaje =
      totalSesiones > 0 ? (totalPresentes / totalSesiones) * 100 : 0

    if (porcentaje < 80) {
      return NextResponse.json(
        {
          error: `El alumno no cumple con el 80% de asistencia. Actualmente tiene ${porcentaje.toFixed(0)}%.`,
        },
        { status: 400 }
      )
    }

    if (!idAlumno || Number.isNaN(idAlumno)) {
      return NextResponse.json(
        { error: 'id_alumno inválido' },
        { status: 400 }
      )
    }

    if (!idRelacion || Number.isNaN(idRelacion)) {
      return NextResponse.json(
        { error: 'id_relacion inválido' },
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
        { error: 'No se encontró la relación colegio-curso' },
        { status: 404 }
      )
    }

    const existente = await prisma.certificados.findFirst({
      where: {
        id_alumno: idAlumno,
        id_curso: relacion.id_curso,
      },
    })

    if (existente) {
      return NextResponse.json(
        { error: 'Ese alumno ya tiene un certificado para ese curso' },
        { status: 400 }
      )
    }

    const certificado = await prisma.certificados.create({
      data: {
        id_alumno: idAlumno,
        id_curso: relacion.id_curso,
        uuid_validacion: uuidv4(),
        fecha_emision: new Date(),
        status: 1,
      },
    })

    return NextResponse.json(certificado, { status: 201 })
  } catch (error) {
    console.error(error)
    return NextResponse.json(
      { error: 'Error al emitir certificado' },
      { status: 500 }
    )
  }
}