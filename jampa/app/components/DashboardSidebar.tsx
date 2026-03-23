'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import LogoutButton from '@/app/components/LogoutButton'

const menu = [
  { href: '/dashboard', label: 'Inicio', icon: '🏠' },
  { href: '/dashboard/edu/colegios', label: 'Colegios', icon: '🏫' },
  { href: '/dashboard/edu/cursos', label: 'Cursos', icon: '📘' },
  { href: '/dashboard/edu/asignaciones', label: 'Asignaciones', icon: '🧩' },
  { href: '/dashboard/edu/inscripciones', label: 'Inscripciones', icon: '📝' },
  { href: '/dashboard/edu/alumnos', label: 'Alumnos', icon: '👨‍🎓' },
  { href: '/dashboard/edu/asistencias', label: 'Asistencias', icon: '✅' },
  { href: '/dashboard/edu/certificados', label: 'Certificados', icon: '📄' },
]

function isActive(pathname: string, href: string) {
  if (href === '/dashboard') {
    return pathname === '/dashboard'
  }

  return pathname === href || pathname.startsWith(`${href}/`)
}

export default function DashboardSidebar() {
  const pathname = usePathname()

  return (
    <>
      <aside className="hidden w-80 bg-[#0f172a] text-white shadow-2xl lg:flex lg:flex-col">
        <div className="border-b border-white/10 px-6 py-6">
          <div className="flex items-center gap-4">
            <Image
              src="/logo.png"
              alt="JAMPA EDU"
              width={56}
              height={56}
              style={{ width: 'auto', height: '56px' }}
              className="drop-shadow-[0_0_8px_rgba(255,255,255,0.8)]"
            />

          </div>

          <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
              Usuario activo
            </p>
            <div className="mt-3 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-r from-[#22c55e] to-[#15803d] text-sm font-bold text-white shadow-md">
                VP
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Victor Perez</p>
                <p className="text-xs text-slate-400">@victorperez</p>
              </div>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            {menu.map((item) => {
              const active = isActive(pathname, item.href)

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition ${active
                      ? 'bg-gradient-to-r from-[#22c55e] to-[#15803d] text-white shadow-lg'
                      : 'text-slate-200 hover:bg-white/10 hover:text-white'
                      }`}
                  >
                    <span className="text-base">{item.icon}</span>
                    <span>{item.label}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="border-t border-white/10 p-4">
          <div className="rounded-2xl bg-white/5 p-4">
            <p className="mb-3 text-xs uppercase tracking-[0.2em] text-slate-400">
              Sesión
            </p>
            <LogoutButton />
          </div>
        </div>
      </aside>

      <div className="border-t bg-white px-6 py-3 lg:hidden">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Image
              src="/logo.png"
              alt="JAMPA EDU"
              width={40}
              height={40}
              style={{ width: 'auto', height: '40px' }}
            />
            <div>
              <p className="text-sm font-semibold text-gray-900">JAMPA EDU</p>
              <p className="text-xs text-gray-500">@victorperez</p>
            </div>
          </div>

          <LogoutButton />
        </div>

        <div className="flex gap-2 overflow-x-auto">
          {menu.map((item) => {
            const active = isActive(pathname, item.href)

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${active
                  ? 'bg-gradient-to-r from-[#22c55e] to-[#15803d] text-white'
                  : 'bg-gray-100 text-gray-700'
                  }`}
              >
                {item.icon} {item.label}
              </Link>
            )
          })}
        </div>
      </div>
    </>
  )
}