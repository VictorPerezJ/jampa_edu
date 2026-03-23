import Link from 'next/link'
import { prisma } from '@/app/lib/prisma'

export default async function DashboardHomePage() {
  const [
    totalColegios,
    totalCursos,
    totalAlumnos,
    totalCertificados,
    totalInscripciones,
  ] = await Promise.all([
    prisma.colegios.count(),
    prisma.cursos.count(),
    prisma.alumnos.count(),
    prisma.certificados.count(),
    prisma.inscripciones.count(),
  ])

  const cards = [
    {
      title: 'Colegios',
      description: 'Administra las instituciones registradas en JAMPA EDU.',
      href: '/dashboard/edu/colegios',
      icon: '🏫',
    },
    {
      title: 'Cursos',
      description: 'Crea y organiza los cursos disponibles para cada nivel.',
      href: '/dashboard/edu/cursos',
      icon: '📘',
    },
    {
      title: 'Asignaciones',
      description: 'Relaciona colegios con cursos, instructor y periodo.',
      href: '/dashboard/edu/asignaciones',
      icon: '🧩',
    },
    {
      title: 'Inscripciones',
      description: 'Inscribe alumnos a cursos asignados por colegio.',
      href: '/dashboard/edu/inscripciones',
      icon: '📝',
    },
    {
      title: 'Alumnos',
      description: 'Registra alumnos y consulta su información por escuela.',
      href: '/dashboard/edu/alumnos',
      icon: '👨‍🎓',
    },
    {
      title: 'Certificados',
      description: 'Emite certificados con UUID, validación pública y PDF.',
      href: '/dashboard/edu/certificados',
      icon: '📄',
    },
  ]

  const metrics = [
    {
      label: 'Colegios',
      value: totalColegios,
      color: 'from-emerald-500 to-green-600',
    },
    {
      label: 'Cursos',
      value: totalCursos,
      color: 'from-sky-500 to-cyan-600',
    },
    {
      label: 'Alumnos',
      value: totalAlumnos,
      color: 'from-violet-500 to-purple-600',
    },
    {
      label: 'Inscripciones',
      value: totalInscripciones,
      color: 'from-amber-500 to-orange-600',
    },
    {
      label: 'Certificados',
      value: totalCertificados,
      color: 'from-slate-700 to-slate-900',
    },
  ]

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <section className="overflow-hidden rounded-3xl bg-gradient-to-r from-[#0f172a] via-[#111827] to-[#0f172a] p-8 text-white shadow-xl">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl">
            <p className="text-sm uppercase tracking-[0.2em] text-emerald-300">
              JAMPA EDU
            </p>
            <h1 className="mt-3 text-4xl font-bold tracking-tight">
              Panel administrativo
            </h1>
            <p className="mt-4 text-base leading-7 text-slate-300">
              Gestiona colegios, cursos, asignaciones, alumnos, inscripciones y
              certificados desde un solo lugar con un flujo operativo claro.
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
            <p className="text-sm text-slate-300">Estado del sistema</p>
            <p className="mt-2 text-2xl font-semibold text-white">
              Operativo
            </p>
            <p className="mt-2 text-sm text-slate-400">
              Plataforma lista para administración y emisión de certificados.
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-5">
        {metrics.map((metric) => (
          <div
            key={metric.label}
            className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-gray-100"
          >
            <div
              className={`mb-4 h-2 w-full rounded-full bg-gradient-to-r ${metric.color}`}
            />
            <p className="text-sm font-medium text-gray-500">{metric.label}</p>
            <p className="mt-2 text-3xl font-bold text-gray-900">
              {metric.value}
            </p>
          </div>
        ))}
      </section>

      <section className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="group rounded-3xl bg-white p-6 shadow-sm ring-1 ring-gray-100 transition duration-200 hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="flex items-start justify-between">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-2xl">
                {card.icon}
              </div>

              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                Módulo
              </span>
            </div>

            <h2 className="mt-5 text-xl font-semibold text-gray-900">
              {card.title}
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-600">
              {card.description}
            </p>

            <div className="mt-6 text-sm font-medium text-emerald-700 transition group-hover:translate-x-1">
              Ir al módulo →
            </div>
          </Link>
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
          <p className="text-sm font-medium text-gray-500">Flujo operativo</p>
          <h3 className="mt-2 text-lg font-semibold text-gray-900">
            Colegios → Cursos → Alumnos → Certificados
          </h3>
          <p className="mt-3 text-sm leading-6 text-gray-600">
            El sistema ya permite administrar el proceso completo desde el alta
            de escuelas hasta la emisión y validación pública de certificados.
          </p>
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
          <p className="text-sm font-medium text-gray-500">Validación</p>
          <h3 className="mt-2 text-lg font-semibold text-gray-900">
            Certificados verificables
          </h3>
          <p className="mt-3 text-sm leading-6 text-gray-600">
            Cada certificado cuenta con UUID único, vista pública de validación,
            QR y PDF para impresión y distribución.
          </p>
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
          <p className="text-sm font-medium text-gray-500">Administración</p>
          <h3 className="mt-2 text-lg font-semibold text-gray-900">
            Un solo panel central
          </h3>
          <p className="mt-3 text-sm leading-6 text-gray-600">
            Desde este dashboard puedes operar todos los módulos de JAMPA EDU de
            forma ordenada, segura y escalable.
          </p>
        </div>
      </section>
    </div>
  )
}