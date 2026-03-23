'use client'

export default function LogoutButton() {
  const handleLogout = async () => {
    await fetch('/api/logout', { method: 'POST' })
    window.location.href = '/login'
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      className="w-full rounded-xl bg-gradient-to-r from-[#22c55e] to-[#15803d] px-4 py-3 text-sm font-semibold text-white shadow-md transition hover:scale-[1.01] hover:shadow-lg"
    >
      Salir del sistema
    </button>
  )
}