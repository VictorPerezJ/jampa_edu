import { prisma } from '../../lib/prisma'
import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

export async function POST(req: Request) {
    try {
        const body = await req.json()

        const username = String(body.username || '').trim()
        const password = String(body.password || '')

        if (!username || !password) {
            return NextResponse.json(
                { error: 'Usuario y contraseña son obligatorios' },
                { status: 400 }
            )
        }

        const usuario = await prisma.usuarios.findUnique({
            where: { username },
        })

        if (!usuario) {
            return NextResponse.json(
                { error: 'Credenciales inválidas' },
                { status: 401 }
            )
        }

        const passwordValido = await bcrypt.compare(password, usuario.password_hash)

        if (!passwordValido) {
            return NextResponse.json(
                { error: 'Credenciales inválidas' },
                { status: 401 }
            )
        }

        const token = jwt.sign(
            {
                sub: usuario.id,
                username: usuario.username,
                rol: usuario.rol,
            },
            process.env.JWT_SECRET!,
            { expiresIn: '7d' }
        )

        const response = NextResponse.json({
            ok: true,
            nombre: usuario.nombre,
            username: usuario.username,
        })

        response.cookies.set('jampa_token', token, {
            httpOnly: true,
            secure: false,
            sameSite: 'lax',
            path: '/',
            maxAge: 60 * 60 * 24 * 7,
        })

        return response
    } catch (error) {
        console.error(error)
        return NextResponse.json(
            { error: 'Error al iniciar sesión' },
            { status: 500 }
        )
    }
}