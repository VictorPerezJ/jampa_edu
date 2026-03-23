'use client'

import { useEffect, useState } from 'react'

type Colegio = {
  id_colegio: number
  nombre_colegio: string
}

type CursoRelacion = {
  id_relacion: number
  curso: {
    nombre_curso: string
  }
}

type Alumno = {
  id_alumno: number
  nombre_completo: string
}

type AlumnoAsistencia = Alumno & {
  presente: boolean
}

type ResumenAsistencia = {
  id_alumno: number
  total_sesiones: number
  asistencias: number
  porcentaje: number
}

export default function AsistenciasPage() {
  const [colegios, setColegios] = useState<Colegio[]>([])
  const [cursos, setCursos] = useState<CursoRelacion[]>([])
  const [alumnos, setAlumnos] = useState<AlumnoAsistencia[]>([])
  const [resumen, setResumen] = useState<ResumenAsistencia[]>([])

  const [id_colegio, setIdColegio] = useState('')
  const [id_relacion, setIdRelacion] = useState('')
  const [fecha, setFecha] = useState(new Date().toISOString().slice(0, 10))
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetch('/api/colegios')
      .then((res) => res.json())
      .then((data) => setColegios(Array.isArray(data) ? data : []))
  }, [])

  useEffect(() => {
    if (!id_colegio) {
      setCursos([])
      setIdRelacion('')
      setAlumnos([])
      setResumen([])
      return
    }

    fetch(`/api/colegio-cursos?id_colegio=${id_colegio}`)
      .then((res) => res.json())
      .then((data) => setCursos(Array.isArray(data) ? data : []))
  }, [id_colegio])

  const cargarResumen = async (relacionId: string) => {
    try {
      const res = await fetch(`/api/asistencias/resumen?id_relacion=${relacionId}`)
      const data = await res.json()
      setResumen(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('Error cargando resumen:', error)
      setResumen([])
    }
  }

  useEffect(() => {
    if (!id_relacion) {
      setAlumnos([])
      setResumen([])
      return
    }

    fetch(`/api/inscripciones?id_relacion=${id_relacion}&id_colegio=${id_colegio}`)
      .then((res) => res.json())
      .then((data) => {
        const lista = Array.isArray(data) ? data.map((i: any) => i.alumno) : []
        const unicos = Array.from(
          new Map(lista.map((a: any) => [a.id_alumno, a])).values()
        ) as Alumno[]

        setAlumnos(
          unicos.map((a) => ({
            ...a,
            presente: false,
          }))
        )
      })

    cargarResumen(id_relacion)
  }, [id_relacion])

  const togglePresente = (id_alumno: number) => {
    setAlumnos((prev) =>
      prev.map((a) =>
        a.id_alumno === id_alumno ? { ...a, presente: !a.presente } : a
      )
    )
  }

  const guardarAsistencia = async () => {
    if (!id_relacion) {
      alert('Selecciona un curso')
      return
    }

    setLoading(true)

    try {
      const res = await fetch('/api/asistencias', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_relacion: Number(id_relacion),
          fecha,
          alumnos: alumnos.map((a) => ({
            id_alumno: a.id_alumno,
            presente: a.presente,
          })),
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Error al guardar asistencia')
      }

      alert('Asistencia guardada correctamente')

      setAlumnos((prev) =>
        prev.map((a) => ({
          ...a,
          presente: false,
        }))
      )

      await cargarResumen(id_relacion)
    } catch (error: any) {
      alert(error.message)
    } finally {
      setLoading(false)
    }
  }

  const getResumenAlumno = (id_alumno: number) => {
    return resumen.find((r) => r.id_alumno === id_alumno)
  }

  const getSemaforo = (porcentaje: number) => {
    return porcentaje >= 80
      ? 'bg-green-100 text-green-700'
      : 'bg-red-100 text-red-700'
  }

  const getSemaforoTexto = (porcentaje: number) => {
    return porcentaje >= 80 ? 'Apto para certificar' : 'No apto'
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <section className="rounded-3xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-bold">Asistencias</h1>
        <p className="mt-2 text-gray-600">
          Registra asistencia por escuela, curso y fecha. El porcentaje acumulado
          se usa para determinar si un alumno puede certificarse.
        </p>
      </section>

      <section className="rounded-3xl bg-white p-8 shadow-sm">
        <div className="grid gap-4 md:grid-cols-3">
          <select
            value={id_colegio}
            onChange={(e) => setIdColegio(e.target.value)}
            className="rounded-xl border p-3"
          >
            <option value="">Selecciona colegio</option>
            {colegios.map((c) => (
              <option key={c.id_colegio} value={c.id_colegio}>
                {c.nombre_colegio}
              </option>
            ))}
          </select>

          <select
            value={id_relacion}
            onChange={(e) => setIdRelacion(e.target.value)}
            className="rounded-xl border p-3"
            disabled={!id_colegio}
          >
            <option value="">Selecciona curso</option>
            {cursos.map((c) => (
              <option key={c.id_relacion} value={c.id_relacion}>
                {c.curso.nombre_curso}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={fecha}
            onChange={(e) => setFecha(e.target.value)}
            className="rounded-xl border p-3"
          />
        </div>
      </section>

      <section className="rounded-3xl bg-white p-8 shadow-sm">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Pase de lista</h2>

          <button
            type="button"
            onClick={guardarAsistencia}
            disabled={loading || !id_relacion || alumnos.length === 0}
            className="rounded-xl bg-black px-6 py-3 text-white disabled:opacity-50"
          >
            {loading ? 'Guardando...' : 'Guardar asistencia'}
          </button>
        </div>

        {alumnos.length === 0 ? (
          <p className="text-gray-500">
            Selecciona un curso con alumnos inscritos.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-2xl border">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr className="text-left text-sm text-gray-500">
                  <th className="p-4">Alumno</th>
                  <th className="p-4">Presente</th>
                </tr>
              </thead>
              <tbody>
                {alumnos.map((a) => (
                  <tr key={a.id_alumno} className="border-t">
                    <td className="p-4 font-medium text-gray-900">
                      {a.nombre_completo}
                    </td>
                    <td className="p-4">
                      <input
                        type="checkbox"
                        checked={a.presente}
                        onChange={() => togglePresente(a.id_alumno)}
                        className="h-5 w-5"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="rounded-3xl bg-white p-8 shadow-sm">
        <div className="mb-6">
          <h2 className="text-xl font-semibold">Resumen de asistencia</h2>
          <p className="mt-1 text-sm text-gray-500">
            Semáforo de elegibilidad para certificación según asistencia acumulada.
          </p>
        </div>

        {!id_relacion ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-8 text-center text-gray-500">
            Selecciona un curso para visualizar el resumen de asistencias.
          </div>
        ) : alumnos.length === 0 ? (
          <p className="text-gray-500">No hay alumnos inscritos en este curso.</p>
        ) : (
          <div className="overflow-x-auto rounded-2xl border">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr className="text-left text-sm text-gray-500">
                  <th className="p-4">Alumno</th>
                  <th className="p-4">Asistencias</th>
                  <th className="p-4">Total sesiones</th>
                  <th className="p-4">% Asistencia</th>
                  <th className="p-4">Semáforo</th>
                </tr>
              </thead>
              <tbody>
                {alumnos.map((a) => {
                  const info = getResumenAlumno(a.id_alumno)
                  const asistencias = info?.asistencias || 0
                  const totalSesiones = info?.total_sesiones || 0
                  const porcentaje = info?.porcentaje || 0

                  return (
                    <tr key={a.id_alumno} className="border-t">
                      <td className="p-4 font-medium text-gray-900">
                        {a.nombre_completo}
                      </td>
                      <td className="p-4 text-gray-700">{asistencias}</td>
                      <td className="p-4 text-gray-700">{totalSesiones}</td>
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="h-2 w-32 rounded-full bg-gray-200">
                            <div
                              className={`h-2 rounded-full ${
                                porcentaje >= 80 ? 'bg-green-500' : 'bg-red-500'
                              }`}
                              style={{ width: `${Math.min(porcentaje, 100)}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium text-gray-800">
                            {porcentaje.toFixed(0)}%
                          </span>
                        </div>
                      </td>
                      <td className="p-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${getSemaforo(
                            porcentaje
                          )}`}
                        >
                          {getSemaforoTexto(porcentaje)}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}