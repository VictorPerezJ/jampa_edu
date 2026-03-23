'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const labels: Record<string, string> = {
  dashboard: 'Inicio',
  edu: 'JAMPA EDU',
  colegios: 'Colegios',
  cursos: 'Cursos',
  asignaciones: 'Asignaciones',
  inscripciones: 'Inscripciones',
  alumnos: 'Alumnos',
  certificados: 'Certificados',
}

export default function DashboardBreadcrumbs() {
  const pathname = usePathname()

  const segments = pathname.split('/').filter(Boolean)

  const crumbs = segments.map((segment, index) => {
    const href = '/' + segments.slice(0, index + 1).join('/')
    return {
      href,
      label: labels[segment] || segment,
    }
  })

  return (
    <nav className="mb-6 flex flex-wrap items-center gap-2 text-sm text-gray-500">
      {crumbs.map((crumb, index) => {
        const isLast = index === crumbs.length - 1

        return (
          <div key={crumb.href} className="flex items-center gap-2">
            {index > 0 && <span className="text-gray-300">/</span>}

            {isLast ? (
              <span className="font-medium text-gray-900">{crumb.label}</span>
            ) : (
              <Link
                href={crumb.href}
                className="transition hover:text-[#15803d]"
              >
                {crumb.label}
              </Link>
            )}
          </div>
        )
      })}
    </nav>
  )
}