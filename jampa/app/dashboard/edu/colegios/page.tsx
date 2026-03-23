'use client'

import { useEffect, useState } from 'react'

type Colegio = {
  id_colegio: number
  nombre_colegio: string
  ubicacion: string | null
  contacto_director: string | null
  fecha_registro: string
}

export default function ColegiosPage() {
  const [colegios, setColegios] = useState<Colegio[]>([])
  const [nombre_colegio, setNombreColegio] = useState('')
  const [ubicacion, setUbicacion] = useState('')
  const [contacto_director, setContactoDirector] = useState('')
  const [loading, setLoading] = useState(false)

  const cargarColegios = async () => {
    try {
      const res = await fetch('/api/colegios')
      const data = await res.json()
      setColegios(data)
    } catch (error) {
      console.error('Error cargando colegios:', error)
    }
  }

  useEffect(() => {
    cargarColegios()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch('/api/colegios', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nombre_colegio,
          ubicacion,
          contacto_director,
        }),
      })

      if (!res.ok) throw new Error('No se pudo guardar el colegio')

      setNombreColegio('')
      setUbicacion('')
      setContactoDirector('')
      await cargarColegios()
    } catch (error) {
      console.error(error)
      alert('Error al guardar el colegio')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <section className="rounded-3xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-bold">Colegios</h1>
        <p className="mt-2 text-gray-600">
          Registra y administra las instituciones participantes.
        </p>
      </section>

      <section className="rounded-3xl bg-white p-8 shadow-sm">
        <h2 className="mb-6 text-xl font-semibold">Registrar colegio</h2>

        <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
          <input
            type="text"
            placeholder="Nombre del colegio"
            value={nombre_colegio}
            onChange={(e) => setNombreColegio(e.target.value)}
            className="rounded-xl border p-3"
            required
          />

          <input
            type="text"
            placeholder="Ubicación"
            value={ubicacion}
            onChange={(e) => setUbicacion(e.target.value)}
            className="rounded-xl border p-3"
          />

          <input
            type="text"
            placeholder="Contacto del director"
            value={contacto_director}
            onChange={(e) => setContactoDirector(e.target.value)}
            className="rounded-xl border p-3 md:col-span-2"
          />

          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-black px-4 py-3 text-white md:col-span-2"
          >
            {loading ? 'Guardando...' : 'Guardar colegio'}
          </button>
        </form>
      </section>

      <section className="rounded-3xl bg-white p-8 shadow-sm">
        <h2 className="mb-6 text-xl font-semibold">Listado de colegios</h2>

        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr className="border-b text-left text-sm text-gray-500">
                <th className="p-3">ID</th>
                <th className="p-3">Nombre</th>
                <th className="p-3">Ubicación</th>
                <th className="p-3">Contacto</th>
                <th className="p-3">Fecha</th>
              </tr>
            </thead>
            <tbody>
              {colegios.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-4 text-center text-gray-500">
                    No hay colegios registrados
                  </td>
                </tr>
              ) : (
                colegios.map((colegio) => (
                  <tr key={colegio.id_colegio} className="border-b">
                    <td className="p-3">{colegio.id_colegio}</td>
                    <td className="p-3">{colegio.nombre_colegio}</td>
                    <td className="p-3">{colegio.ubicacion || '-'}</td>
                    <td className="p-3">{colegio.contacto_director || '-'}</td>
                    <td className="p-3">
                      {new Date(colegio.fecha_registro).toLocaleDateString()}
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