'use client'

import { useEffect, useState } from 'react'

type Curso = {
  id_curso: number
  nombre_curso: string
  descripcion: string | null
  nivel: string | null
}

export default function CursosPage() {
  const [cursos, setCursos] = useState<Curso[]>([])
  const [nombre_curso, setNombreCurso] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [nivel, setNivel] = useState('General')
  const [loading, setLoading] = useState(false)

  const cargarCursos = async () => {
    try {
      const res = await fetch('/api/cursos')
      const data = await res.json()
      setCursos(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('Error cargando cursos:', error)
      setCursos([])
    }
  }

  useEffect(() => {
    cargarCursos()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch('/api/cursos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nombre_curso,
          descripcion,
          nivel,
        }),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.detalle || err.error || 'No se pudo guardar el curso')
      }

      setNombreCurso('')
      setDescripcion('')
      setNivel('General')
      await cargarCursos()
    } catch (error) {
      console.error(error)
      alert(error instanceof Error ? error.message : 'Error al guardar el curso')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <section className="rounded-3xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-bold">Cursos</h1>
        <p className="mt-2 text-gray-600">
          Crea y administra los cursos disponibles en JAMPA EDU.
        </p>
      </section>

      <section className="rounded-3xl bg-white p-8 shadow-sm">
        <h2 className="mb-6 text-xl font-semibold">Registrar curso</h2>

        <form onSubmit={handleSubmit} className="grid gap-4">
          <input
            type="text"
            placeholder="Nombre del curso"
            value={nombre_curso}
            onChange={(e) => setNombreCurso(e.target.value)}
            className="rounded-xl border p-3"
            required
          />

          <textarea
            placeholder="Descripción del curso"
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            className="rounded-xl border p-3"
            rows={4}
          />

          <select
            value={nivel}
            onChange={(e) => setNivel(e.target.value)}
            className="rounded-xl border p-3"
          >
            <option value="Primaria">Primaria</option>
            <option value="Secundaria">Secundaria</option>
            <option value="General">General</option>
          </select>

          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-black px-4 py-3 text-white"
          >
            {loading ? 'Guardando...' : 'Guardar curso'}
          </button>
        </form>
      </section>

      <section className="rounded-3xl bg-white p-8 shadow-sm">
        <h2 className="mb-6 text-xl font-semibold">Listado de cursos</h2>

        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr className="border-b text-left text-sm text-gray-500">
                <th className="p-3">ID</th>
                <th className="p-3">Nombre</th>
                <th className="p-3">Descripción</th>
                <th className="p-3">Nivel</th>
              </tr>
            </thead>
            <tbody>
              {cursos.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-4 text-center text-gray-500">
                    No hay cursos registrados
                  </td>
                </tr>
              ) : (
                cursos.map((curso) => (
                  <tr key={curso.id_curso} className="border-b">
                    <td className="p-3">{curso.id_curso}</td>
                    <td className="p-3">{curso.nombre_curso}</td>
                    <td className="p-3">{curso.descripcion || '-'}</td>
                    <td className="p-3">{curso.nivel || '-'}</td>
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