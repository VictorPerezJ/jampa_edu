'use client'

import { useEffect, useState } from 'react'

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
}

type Alumno = {
  id_alumno: number
  nombre_completo: string
}

type Certificado = {
  id_certificado: number
  uuid_validacion: string
  fecha_emision: string
  status: number | null
  alumno: {
    nombre_completo: string
    colegio: {
      nombre_colegio: string
    }
  }
  curso: {
    nombre_curso: string
  }
}

type ResumenAsistencia = {
  id_alumno: number
  total_sesiones: number
  asistencias: number
  porcentaje: number
}

export default function CertificadosPage() {
  const [colegios, setColegios] = useState<Colegio[]>([])
  const [cursos, setCursos] = useState<CursoRelacion[]>([])
  const [alumnos, setAlumnos] = useState<Alumno[]>([])
  const [certificados, setCertificados] = useState<Certificado[]>([])
  const [resumenAsistencia, setResumenAsistencia] = useState<ResumenAsistencia[]>([])

  const [id_colegio, setIdColegio] = useState('')
  const [id_relacion, setIdRelacion] = useState('')
  const [id_alumno, setIdAlumno] = useState('')
  const [search, setSearch] = useState('')

  const [loading, setLoading] = useState(false)
  const [loadingTable, setLoadingTable] = useState(false)

  const [page, setPage] = useState(1)
  const [pageSize] = useState(10)
  const [totalPages, setTotalPages] = useState(0)
  const [total, setTotal] = useState(0)

  const getPorcentaje = (idAlumno: number) => {
    const data = resumenAsistencia.find((r) => r.id_alumno === idAlumno)
    return data ? data.porcentaje : 0
  }

  const cargarCertificados = async (
    colegioId?: string,
    relacionId?: string,
    searchText?: string,
    pageNumber = 1
  ) => {
    try {
      setLoadingTable(true)

      const params = new URLSearchParams()

      if (colegioId) params.append('id_colegio', colegioId)
      if (relacionId) params.append('id_relacion', relacionId)
      if (searchText) params.append('search', searchText)
      params.append('page', String(pageNumber))
      params.append('pageSize', String(pageSize))

      const res = await fetch(`/api/certificados?${params.toString()}`)
      const data = await res.json()

      setCertificados(Array.isArray(data.data) ? data.data : [])
      setTotal(data.total || 0)
      setTotalPages(data.totalPages || 0)
      setPage(data.page || 1)
    } catch (error) {
      console.error('Error cargando certificados:', error)
      setCertificados([])
      setTotal(0)
      setTotalPages(0)
    } finally {
      setLoadingTable(false)
    }
  }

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
      setIdAlumno('')
      setCertificados([])
      setResumenAsistencia([])
      setPage(1)
      setTotal(0)
      setTotalPages(0)
      return
    }

    fetch(`/api/colegio-cursos?id_colegio=${id_colegio}`)
      .then((res) => res.json())
      .then((data) => setCursos(Array.isArray(data) ? data : []))

    setIdRelacion('')
    setAlumnos([])
    setIdAlumno('')
    setResumenAsistencia([])
    setPage(1)
    cargarCertificados(id_colegio, '', search, 1)
  }, [id_colegio])

  useEffect(() => {
    if (!id_relacion) {
      setAlumnos([])
      setIdAlumno('')
      setResumenAsistencia([])
      if (id_colegio) {
        setPage(1)
        cargarCertificados(id_colegio, '', search, 1)
      }
      return
    }

    fetch(`/api/inscripciones?id_relacion=${id_relacion}&id_colegio=${id_colegio}`)
      .then((res) => res.json())
      .then((data) => {
        const lista = Array.isArray(data) ? data.map((i: any) => i.alumno) : []

        const unicos = Array.from(
          new Map(lista.map((alumno: any) => [alumno.id_alumno, alumno])).values()
        ) as Alumno[]

        setAlumnos(unicos)
      })

    fetch(`/api/asistencias/resumen?id_relacion=${id_relacion}`)
      .then((res) => res.json())
      .then((data) => {
        setResumenAsistencia(Array.isArray(data) ? data : [])
      })

    setIdAlumno('')
    setPage(1)
    cargarCertificados(id_colegio, id_relacion, search, 1)
  }, [id_relacion])

  useEffect(() => {
    if (!id_colegio) return

    const timeout = setTimeout(() => {
      setPage(1)
      cargarCertificados(id_colegio, id_relacion, search, 1)
    }, 300)

    return () => clearTimeout(timeout)
  }, [search])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch('/api/certificados', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_alumno: Number(id_alumno),
          id_relacion: Number(id_relacion),
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Error al emitir certificado')
      }

      alert('Certificado emitido correctamente')
      setIdAlumno('')
      await cargarCertificados(id_colegio, id_relacion, search, page)
    } catch (error: any) {
      alert(error.message)
    } finally {
      setLoading(false)
    }
  }

  const copiarLink = async (uuid: string) => {
    const url = `${window.location.origin}/edu/certificado/${uuid}`
    await navigator.clipboard.writeText(url)
    alert('Link copiado')
  }

  const toggleCertificado = async (id: number) => {
    try {
      const res = await fetch(`/api/certificados/${id}`, {
        method: 'PATCH',
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Error al actualizar')
      }

      await cargarCertificados(id_colegio, id_relacion, search, page)
    } catch (error: any) {
      alert(error.message)
    }
  }

  const cambiarPagina = async (newPage: number) => {
    if (newPage < 1 || newPage > totalPages) return
    await cargarCertificados(id_colegio, id_relacion, search, newPage)
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <section className="rounded-3xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-bold">Certificados</h1>
        <p className="mt-2 text-gray-600">
          Emite y consulta certificados filtrando por colegio y curso.
        </p>
      </section>

      <section className="rounded-3xl bg-white p-8 shadow-sm">
        <h2 className="mb-6 text-xl font-semibold">Emitir certificado</h2>

        <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-3">
          <select
            value={id_colegio}
            onChange={(e) => setIdColegio(e.target.value)}
            className="rounded-xl border p-3"
            required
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
            required
          >
            <option value="">Selecciona curso</option>
            {cursos.map((c) => (
              <option key={c.id_relacion} value={c.id_relacion}>
                {c.curso.nombre_curso}
              </option>
            ))}
          </select>

          <select
            value={id_alumno}
            onChange={(e) => setIdAlumno(e.target.value)}
            className="rounded-xl border p-3"
            required
          >
            <option value="">Selecciona alumno</option>
            {alumnos.map((a) => {
              const porcentaje = getPorcentaje(a.id_alumno)

              return (
                <option key={a.id_alumno} value={a.id_alumno}>
                  {a.nombre_completo} ({porcentaje.toFixed(0)}%)
                </option>
              )
            })}
          </select>

          <div className="md:col-span-3">
            {id_alumno && getPorcentaje(Number(id_alumno)) < 80 && (
              <p className="text-sm text-red-500">
                Este alumno no cumple con el 80% de asistencia.
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={
              loading ||
              !id_alumno ||
              getPorcentaje(Number(id_alumno)) < 80
            }
            className="rounded-xl bg-black py-3 text-white md:col-span-3 disabled:opacity-50"
          >
            {loading ? 'Generando...' : 'Emitir certificado'}
          </button>
        </form>
        {id_relacion && alumnos.length > 0 && (
          <section className="mt-6 rounded-2xl border bg-gray-50 p-6">
            <h3 className="mb-4 text-lg font-semibold">
              Elegibilidad por asistencia
            </h3>

            <div className="overflow-x-auto rounded-xl border bg-white">
              <table className="min-w-full">
                <thead className="bg-gray-50">
                  <tr className="text-left text-sm text-gray-500">
                    <th className="p-3">Alumno</th>
                    <th className="p-3">% Asistencia</th>
                    <th className="p-3">Estado</th>
                  </tr>
                </thead>

                <tbody>
                  {alumnos.map((a) => {
                    const porcentaje = getPorcentaje(a.id_alumno)

                    return (
                      <tr key={a.id_alumno} className="border-t">
                        <td className="p-3 font-medium text-gray-900">
                          {a.nombre_completo}
                        </td>

                        <td className="p-3">
                          <div className="flex items-center gap-3">
                            <div className="h-2 w-32 rounded-full bg-gray-200">
                              <div
                                className={`h-2 rounded-full ${porcentaje >= 80
                                    ? 'bg-green-500'
                                    : 'bg-red-500'
                                  }`}
                                style={{ width: `${Math.min(porcentaje, 100)}%` }}
                              />
                            </div>

                            <span className="text-sm font-medium">
                              {porcentaje.toFixed(0)}%
                            </span>
                          </div>
                        </td>

                        <td className="p-3">
                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${porcentaje >= 80
                                ? 'bg-green-100 text-green-700'
                                : 'bg-red-100 text-red-700'
                              }`}
                          >
                            {porcentaje >= 80
                              ? 'Apto para certificar'
                              : 'No apto'}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </section>

      <section className="rounded-3xl bg-white p-8 shadow-sm">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-xl font-semibold">Certificados emitidos</h2>
            <p className="mt-1 text-sm text-gray-500">
              Consulta, valida, descarga y administra certificados.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar alumno..."
              className="rounded-xl border p-3"
              disabled={!id_colegio}
            />

            {id_colegio && (
              <div className="rounded-full bg-gray-100 px-4 py-3 text-sm text-gray-700">
                {total} resultado(s)
              </div>
            )}
          </div>
        </div>

        {!id_colegio ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-8 text-center text-gray-500">
            Selecciona un colegio para visualizar certificados.
          </div>
        ) : (
          <>
            <div className="overflow-x-auto rounded-2xl border">
              <table className="min-w-full">
                <thead className="bg-gray-50">
                  <tr className="text-left text-sm text-gray-500">
                    <th className="p-4 font-medium">ID</th>
                    <th className="p-4 font-medium">Alumno</th>
                    <th className="p-4 font-medium">Curso</th>
                    <th className="p-4 font-medium">Fecha</th>
                    <th className="p-4 font-medium">Estado</th>
                    <th className="p-4 font-medium">UUID</th>
                    <th className="p-4 font-medium">Acciones</th>
                  </tr>
                </thead>

                <tbody>
                  {loadingTable ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-gray-500">
                        Cargando certificados...
                      </td>
                    </tr>
                  ) : certificados.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-gray-500">
                        No hay certificados para ese filtro.
                      </td>
                    </tr>
                  ) : (
                    certificados.map((c) => (
                      <tr key={c.id_certificado} className="border-t align-top">
                        <td className="p-4 font-medium text-gray-900">
                          #{c.id_certificado}
                        </td>

                        <td className="p-4">
                          <div className="font-medium text-gray-900">
                            {c.alumno.nombre_completo}
                          </div>
                          <div className="mt-1 text-sm text-gray-500">
                            {c.alumno.colegio.nombre_colegio}
                          </div>
                        </td>

                        <td className="p-4 text-gray-700">
                          {c.curso.nombre_curso}
                        </td>

                        <td className="p-4 text-gray-700">
                          {new Date(c.fecha_emision).toLocaleDateString()}
                        </td>

                        <td className="p-4">
                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${c.status === 1 || c.status === null
                                ? 'bg-green-100 text-green-700'
                                : 'bg-red-100 text-red-700'
                              }`}
                          >
                            {c.status === 1 || c.status === null
                              ? 'Activo'
                              : 'Cancelado'}
                          </span>
                        </td>

                        <td className="p-4">
                          <span className="block max-w-[180px] break-all font-mono text-xs text-gray-500">
                            {c.uuid_validacion}
                          </span>
                        </td>

                        <td className="p-4">
                          <div className="flex flex-col gap-2">
                            <a
                              href={`/edu/certificado/${c.uuid_validacion}`}
                              target="_blank"
                              className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-100"
                            >
                              Ver validación
                            </a>

                            <a
                              href={`/api/certificados/pdf/${c.id_certificado}`}
                              target="_blank"
                              className="rounded-lg bg-green-50 px-3 py-2 text-sm font-medium text-green-700 hover:bg-green-100"
                            >
                              Descargar PDF
                            </a>

                            <button
                              type="button"
                              onClick={() => copiarLink(c.uuid_validacion)}
                              className="rounded-lg bg-gray-100 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200"
                            >
                              Copiar link
                            </button>

                            <button
                              type="button"
                              onClick={() => toggleCertificado(c.id_certificado)}
                              className={`rounded-lg px-3 py-2 text-sm font-medium ${c.status === 1 || c.status === null
                                  ? 'bg-red-50 text-red-700 hover:bg-red-100'
                                  : 'bg-green-50 text-green-700 hover:bg-green-100'
                                }`}
                            >
                              {c.status === 1 || c.status === null
                                ? 'Cancelar'
                                : 'Reactivar'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="mt-6 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => cambiarPagina(page - 1)}
                  disabled={page === 1}
                  className="rounded-xl border px-4 py-2 text-sm disabled:opacity-50"
                >
                  Anterior
                </button>

                <div className="text-sm text-gray-600">
                  Página {page} de {totalPages}
                </div>

                <button
                  type="button"
                  onClick={() => cambiarPagina(page + 1)}
                  disabled={page === totalPages}
                  className="rounded-xl border px-4 py-2 text-sm disabled:opacity-50"
                >
                  Siguiente
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  )
}