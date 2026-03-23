'use client'

import { useState } from 'react'

export default function LoginPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })

      const data = await res.json()

      if (!res.ok) throw new Error(data.error)

      window.location.href = '/dashboard'
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0f172a] p-6">
      {/* Card */}
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl">
        
        {/* Logo */}
        <div className="mb-8 text-center">
          <img
            src="/logo.png"
            alt="JAMPA EDU"
            className="mx-auto mb-4 h-20 w-auto drop-shadow-lg"
          />

          <p className="mt-2 text-gray-500 text-sm">
            Panel administrativo
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          
          {/* Usuario */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Usuario
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-white p-3 text-gray-900 placeholder:text-gray-400 focus:border-[#22c55e] focus:ring-2 focus:ring-[#22c55e]/20 outline-none transition"
              placeholder="Tu usuario"
              required
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Contraseña
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-white p-3 text-gray-900 placeholder:text-gray-400 focus:border-[#22c55e] focus:ring-2 focus:ring-[#22c55e]/20 outline-none transition"
              placeholder="Tu contraseña"
              required
            />
          </div>

          {/* Error */}
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-[#22c55e] to-[#15803d] py-3 text-white font-semibold shadow-md hover:scale-[1.02] hover:shadow-lg transition disabled:opacity-50"
          >
            {loading ? 'Entrando...' : 'Iniciar sesión'}
          </button>
        </form>

        {/* Footer */}
        <div className="mt-8 text-center text-xs text-gray-400">
          © {new Date().getFullYear()} JAMPA EDU
        </div>
      </div>
    </div>
  )
}