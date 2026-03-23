import { prisma } from '../../lib/prisma'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const colegios = await prisma.colegios.findMany()
    return NextResponse.json(colegios)
  } catch (error) {
    console.error(error)
    return NextResponse.json(
      { ok: false, error: 'Error consultando colegios' },
      { status: 500 }
    )
  }
}