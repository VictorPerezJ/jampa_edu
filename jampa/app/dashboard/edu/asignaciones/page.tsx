'use client'

import { useEffect, useState } from 'react'

type Colegio = {
  id_colegio: number
  nombre_colegio: string
}

type Curso = {
  id_curso: number
  nombre_curso: string
}

type Relacion = {
  id_relacion: number
  instructor: string | null
  periodo: string | null
  colegio: Colegio
  curso: Curso
}

export default function AsignacionesPage() {
  const [colegios, setColegios] = useState<Colegio[]>([])
  const [cursos, setCursos] = useState<Curso[]>([])
  const [relaciones, setRelaciones] = useState<Relacion[]>([])

  const [id_colegio, setIdColegio] = useState('')
  const [id_curso, setIdCurso] = useState('')
  const [instructor, setInstructor] = useState('')
  const [periodo, setPeriodo] = useState('')
  const [loading, setLoading] = useState(false)

  const cargarDatos = async () => {
    try {
      const [resColegios, resCursos, resRelaciones] = await Promise.all([
        fetch('/api/colegios'),
        fetch('/api/cursos'),
        fetch('/api/colegio-cursos'),
      ])

      const dataColegios = await resColegios.json()
      const dataCursos = await resCursos.json()
      const dataRelaciones = await resRelaciones.json()

      setColegios(Array.isArray(dataColegios) ? dataColegios : [])
      setCursos(Array.isArray(dataCursos) ? dataCursos : [])
      setRelaciones(Array.isArray(dataRelaciones) ? dataRelaciones : [])
    } catch (error) {
      console.error('Error cargando asignaciones:', error)
      setColegios([])
      setCursos([])
      setRelaciones([])
    }
  }

  useEffect(() => {
    cargarDatos()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch('/api/colegio-cursos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id_colegio: Number(id_colegio),
          id_curso: Number(id_curso),
          instructor,
          periodo,
        }),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'No se pudo guardar la asignación')
      }

      setIdColegio('')
      setIdCurso('')
      setInstructor('')
      setPeriodo('')
      await cargarDatos()
    } catch (error) {
      console.error(error)
      alert(error instanceof Error ? error.message : 'Error al guardar la asignación')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <section className="rounded-3xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-bold">Asignaciones</h1>
        <p className="mt-2 text-gray-600">
          Relaciona colegios con cursos, instructor y periodo académico.
        </p>
      </section>

      <section className="rounded-3xl bg-white p-8 shadow-sm">
        <h2 className="mb-6 text-xl font-semibold">Nueva asignación</h2>

        <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
          <select
            value={id_colegio}
            onChange={(e) => setIdColegio(e.target.value)}
            className="rounded-xl border p-3"
            required
          >
            <option value="">Selecciona colegio</option>
            {colegios.map((colegio) => (
              <option key={colegio.id_colegio} value={colegio.id_colegio}>
                {colegio.nombre_colegio}
              </option>
            ))}
          </select>

          <select
            value={id_curso}
            onChange={(e) => setIdCurso(e.target.value)}
            className="rounded-xl border p-3"
            required
          >
            <option value="">Selecciona curso</option>
            {cursos.map((curso) => (
              <option key={curso.id_curso} value={curso.id_curso}>
                {curso.nombre_curso}
              </option>
            ))}
          </select>

          <input
            type="text"
            placeholder="Instructor"
            value={instructor}
            onChange={(e) => setInstructor(e.target.value)}
            className="rounded-xl border p-3"
          />

          <input
            type="text"
            placeholder="Periodo (Ej: 2026-A)"
            value={periodo}
            onChange={(e) => setPeriodo(e.target.value)}
            className="rounded-xl border p-3"
          />

          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-black px-4 py-3 text-white md:col-span-2"
          >
            {loading ? 'Guardando...' : 'Guardar asignación'}
          </button>
        </form>
      </section>

      <section className="rounded-3xl bg-white p-8 shadow-sm">
        <h2 className="mb-6 text-xl font-semibold">Listado de asignaciones</h2>

        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr className="border-b text-left text-sm text-gray-500">
                <th className="p-3">ID</th>
                <th className="p-3">Colegio</th>
                <th className="p-3">Curso</th>
                <th className="p-3">Instructor</th>
                <th className="p-3">Periodo</th>
              </tr>
            </thead>
            <tbody>
              {relaciones.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-4 text-center text-gray-500">
                    No hay asignaciones registradas
                  </td>
                </tr>
              ) : (
                relaciones.map((relacion) => (
                  <tr key={relacion.id_relacion} className="border-b">
                    <td className="p-3">{relacion.id_relacion}</td>
                    <td className="p-3">{relacion.colegio.nombre_colegio}</td>
                    <td className="p-3">{relacion.curso.nombre_curso}</td>
                    <td className="p-3">{relacion.instructor || '-'}</td>
                    <td className="p-3">{relacion.periodo || '-'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}