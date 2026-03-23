'use client'

import { useEffect, useState } from 'react'

type Colegio = {
  id_colegio: number
  nombre_colegio: string
}

type Alumno = {
  id_alumno: number
  id_colegio: number
  nombre_completo: string
  grado_grupo: string | null
  fecha_inscripcion: string | null
  colegio: Colegio
}

export default function AlumnosPage() {
  const [colegios, setColegios] = useState<Colegio[]>([])
  const [alumnos, setAlumnos] = useState<Alumno[]>([])

  const [id_colegio, setIdColegio] = useState('')
  const [nombre_completo, setNombreCompleto] = useState('')
  const [grado_grupo, setGradoGrupo] = useState('')
  const [fecha_inscripcion, setFechaInscripcion] = useState('')
  const [filtroColegio, setFiltroColegio] = useState('')
  const [loading, setLoading] = useState(false)

  const cargarColegios = async () => {
    try {
      const res = await fetch('/api/colegios')
      const data = await res.json()
      setColegios(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('Error cargando colegios:', error)
      setColegios([])
    }
  }

  const cargarAlumnos = async (idColegio?: string) => {
    try {
      const url = idColegio
        ? `/api/alumnos?id_colegio=${idColegio}`
        : '/api/alumnos'

      const res = await fetch(url)
      const data = await res.json()
      setAlumnos(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('Error cargando alumnos:', error)
      setAlumnos([])
    }
  }

  useEffect(() => {
    cargarColegios()
    cargarAlumnos()
  }, [])

  useEffect(() => {
    cargarAlumnos(filtroColegio)
  }, [filtroColegio])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch('/api/alumnos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_colegio: Number(id_colegio),
          nombre_completo,
          grado_grupo,
          fecha_inscripcion,
        }),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Error al guardar alumno')
      }

      setIdColegio('')
      setNombreCompleto('')
      setGradoGrupo('')
      setFechaInscripcion('')
      await cargarAlumnos(filtroColegio)
    } catch (error) {
      console.error(error)
      alert(error instanceof Error ? error.message : 'Error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <section className="rounded-3xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-bold">Alumnos</h1>
        <p className="mt-2 text-gray-600">
          Registra estudiantes, administra su información y filtra por colegio.
        </p>
      </section>

      <section className="rounded-3xl bg-white p-8 shadow-sm">
        <h2 className="mb-6 text-xl font-semibold">Registrar alumno</h2>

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

          <input
            type="text"
            placeholder="Nombre completo"
            value={nombre_completo}
            onChange={(e) => setNombreCompleto(e.target.value)}
            className="rounded-xl border p-3"
            required
          />

          <input
            type="text"
            placeholder="Grado / Grupo"
            value={grado_grupo}
            onChange={(e) => setGradoGrupo(e.target.value)}
            className="rounded-xl border p-3"
          />

          <input
            type="date"
            value={fecha_inscripcion}
            onChange={(e) => setFechaInscripcion(e.target.value)}
            className="rounded-xl border p-3"
          />

          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-black px-4 py-3 text-white md:col-span-2"
          >
            {loading ? 'Guardando...' : 'Guardar alumno'}
          </button>
        </form>
      </section>

      <section className="rounded-3xl bg-white p-8 shadow-sm">
        <h2 className="mb-6 text-xl font-semibold">Filtrar alumnos</h2>

        <select
          value={filtroColegio}
          onChange={(e) => setFiltroColegio(e.target.value)}
          className="rounded-xl border p-3"
        >
          <option value="">Todos los colegios</option>
          {colegios.map((colegio) => (
            <option key={colegio.id_colegio} value={colegio.id_colegio}>
              {colegio.nombre_colegio}
            </option>
          ))}
        </select>
      </section>

      <section className="rounded-3xl bg-white p-8 shadow-sm">
        <h2 className="mb-6 text-xl font-semibold">Listado de alumnos</h2>

        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr className="border-b text-left text-sm text-gray-500">
                <th className="p-3">ID</th>
                <th className="p-3">Colegio</th>
                <th className="p-3">Nombre</th>
                <th className="p-3">Grado / Grupo</th>
                <th className="p-3">Fecha inscripción</th>
              </tr>
            </thead>
            <tbody>
              {alumnos.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-4 text-center text-gray-500">
                    No hay alumnos registrados
                  </td>
                </tr>
              ) : (
                alumnos.map((alumno) => (
                  <tr key={alumno.id_alumno} className="border-b">
                    <td className="p-3">{alumno.id_alumno}</td>
                    <td className="p-3">{alumno.colegio.nombre_colegio}</td>
                    <td className="p-3">{alumno.nombre_completo}</td>
                    <td className="p-3">{alumno.grado_grupo || '-'}</td>
                    <td className="p-3">
                      {alumno.fecha_inscripcion
                        ? new Date(alumno.fecha_inscripcion).toLocaleDateString()
                        : '-'}
                    </td>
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