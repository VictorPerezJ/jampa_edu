'use client'

import { useEffect, useMemo, useState } from 'react'

type Colegio = {
  id_colegio: number
  nombre_colegio: string
}

type CursoRelacion = {
  id_relacion: number
  curso: {
    id_curso: number
    nombre_curso: string
  }
  instructor: string | null
  periodo: string | null
}

type Alumno = {
  id_alumno: number
  nombre_completo: string
}

type Inscripcion = {
  id_inscripcion: number
  alumno: {
    id_alumno: number
    nombre_completo: string
  }
}

export default function InscripcionesPage() {
  const [colegios, setColegios] = useState<Colegio[]>([])
  const [cursos, setCursos] = useState<CursoRelacion[]>([])
  const [alumnos, setAlumnos] = useState<Alumno[]>([])
  const [inscritos, setInscritos] = useState<Inscripcion[]>([])

  const [id_colegio, setIdColegio] = useState('')
  const [id_relacion, setIdRelacion] = useState('')
  const [id_alumno, setIdAlumno] = useState('')

  const [loading, setLoading] = useState(false)
  const [pageError, setPageError] = useState('')

  const cargarInscritos = async (
  relacionId: string,
  colegioId: string
) => {
    try {
      const res = await fetch(
  `/api/inscripciones?id_relacion=${relacionId}&id_colegio=${colegioId}`
)
      const data = await res.json()
      setInscritos(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('Error cargando inscritos:', error)
      setInscritos([])
    }
  }

  useEffect(() => {
    const init = async () => {
      try {
        setPageError('')
        const res = await fetch('/api/colegios')
        const data = await res.json()
        setColegios(Array.isArray(data) ? data : [])
      } catch (error) {
        console.error('Error cargando colegios:', error)
        setPageError('No se pudieron cargar los colegios.')
      }
    }

    init()
  }, [])

  useEffect(() => {
    const cargarPorColegio = async () => {
      if (!id_colegio) {
        setCursos([])
        setAlumnos([])
        setInscritos([])
        setIdRelacion('')
        setIdAlumno('')
        return
      }

      try {
        const [resCursos, resAlumnos] = await Promise.all([
          fetch(`/api/colegio-cursos?id_colegio=${id_colegio}`),
          fetch(`/api/alumnos?id_colegio=${id_colegio}`),
        ])

        const dataCursos = await resCursos.json()
        const dataAlumnos = await resAlumnos.json()

        setCursos(Array.isArray(dataCursos) ? dataCursos : [])
        setAlumnos(Array.isArray(dataAlumnos) ? dataAlumnos : [])
        setInscritos([])
        setIdRelacion('')
        setIdAlumno('')
      } catch (error) {
        console.error('Error cargando cursos/alumnos:', error)
        setCursos([])
        setAlumnos([])
        setInscritos([])
      }
    }

    cargarPorColegio()
  }, [id_colegio])

  useEffect(() => {
    if (!id_relacion) {
      setInscritos([])
      setIdAlumno('')
      return
    }

    cargarInscritos(id_relacion, id_colegio)
  }, [id_relacion])

  // 🔥 Solo alumnos disponibles (del colegio y no inscritos en ese curso)
  const alumnosDisponibles = useMemo(() => {
    const idsInscritos = new Set(inscritos.map((i) => i.alumno.id_alumno))
    return alumnos.filter((a) => !idsInscritos.has(a.id_alumno))
  }, [alumnos, inscritos])

  const inscribir = async () => {
    if (!id_alumno || !id_relacion) {
      alert('Selecciona curso y alumno.')
      return
    }

    setLoading(true)

    try {
      const res = await fetch('/api/inscripciones', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_relacion: Number(id_relacion),
          id_alumno: Number(id_alumno),
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'No se pudo crear la inscripción')
      }

      await cargarInscritos(id_relacion, id_colegio)
      setIdAlumno('')
      alert('Alumno inscrito correctamente')
    } catch (error: any) {
      console.error(error)
      alert(error.message || 'Error al inscribir alumno')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <section className="rounded-3xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-bold">Inscripciones</h1>
        <p className="mt-2 text-gray-600">
          Inscribe alumnos a cursos asignados por colegio.
        </p>
      </section>

      {pageError && (
        <section className="rounded-3xl border border-red-200 bg-red-50 p-6 text-red-700 shadow-sm">
          {pageError}
        </section>
      )}

      <section className="rounded-3xl bg-white p-8 shadow-sm">
        <h2 className="mb-6 text-xl font-semibold">Nueva inscripción</h2>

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
                {c.periodo ? ` - ${c.periodo}` : ''}
              </option>
            ))}
          </select>

          <select
            value={id_alumno}
            onChange={(e) => setIdAlumno(e.target.value)}
            className="rounded-xl border p-3"
            disabled={!id_relacion}
          >
            <option value="">Selecciona alumno</option>
            {alumnosDisponibles.map((a) => (
              <option key={a.id_alumno} value={a.id_alumno}>
                {a.nombre_completo}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-6">
          <button
            onClick={inscribir}
            disabled={loading || !id_relacion || !id_alumno}
            className="rounded-xl bg-black px-6 py-3 text-white disabled:opacity-50"
          >
            {loading ? 'Inscribiendo...' : 'Inscribir alumno'}
          </button>
        </div>
      </section>

      <section className="rounded-3xl bg-white p-8 shadow-sm">
        <h2 className="mb-6 text-xl font-semibold">Alumnos inscritos</h2>

        {!id_relacion ? (
          <p className="text-sm text-gray-500">
            Selecciona un curso para ver sus alumnos inscritos.
          </p>
        ) : inscritos.length === 0 ? (
          <p className="text-gray-500">No hay alumnos inscritos en este curso.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b text-left text-sm text-gray-500">
                  <th className="p-3">ID inscripción</th>
                  <th className="p-3">Alumno</th>
                </tr>
              </thead>
              <tbody>
                {inscritos.map((i) => (
                  <tr key={i.id_inscripcion} className="border-b">
                    <td className="p-3">{i.id_inscripcion}</td>
                    <td className="p-3">{i.alumno.nombre_completo}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}