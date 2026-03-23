import Image from 'next/image'
import { prisma } from '@/app/lib/prisma'
import { notFound } from 'next/navigation'

export default async function CertificadoPage({
  params,
}: {
  params: Promise<{ uuid: string }>
}) {
  const { uuid } = await params

  if (!uuid) {
    notFound()
  }

  const certificado = await prisma.certificados.findUnique({
    where: {
      uuid_validacion: uuid,
    },
    include: {
      alumno: {
        include: {
          colegio: true,
        },
      },
      curso: true,
    },
  })

  if (!certificado) {
    notFound()
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200 p-6">
      <div className="w-full max-w-5xl rounded-3xl border border-gray-200 bg-white p-10 shadow-xl md:p-14">
        <div className="mb-10 text-center">
          <div className="mb-6 flex justify-center">
            <div className="rounded-2xl px-6 py-4 shadow-lg">
              <Image
                src="/logo.png"
                alt="JAMPA EDU"
                width={180}
                height={70}
                className="h-16 w-auto drop-shadow-[0_0_8px_rgba(255,255,255,0.7)]"
                priority
              />
            </div>
          </div>

          <h1 className="text-5xl font-bold text-green-600 md:text-6xl">
            ✔ Certificado válido
          </h1>
          <p className="mt-4 text-xl text-gray-500 md:text-2xl">
            Este certificado ha sido verificado correctamente
          </p>
        </div>

        <div className="space-y-10 rounded-3xl border bg-gray-50 p-10 md:p-12">
          <div className="text-center">
            <p className="text-xl text-gray-500 md:text-2xl">
              Se certifica a
            </p>
            <h2 className="mt-4 text-5xl font-semibold italic tracking-wide text-gray-900 md:text-6xl">
              {certificado.alumno.nombre_completo}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-8 text-center text-gray-700 md:grid-cols-2">
            <div>
              <p className="text-lg text-gray-500 md:text-xl">Colegio</p>
              <p className="mt-2 text-3xl font-medium md:text-4xl">
                {certificado.alumno.colegio.nombre_colegio}
              </p>
            </div>

            <div>
              <p className="text-lg text-gray-500 md:text-xl">Curso</p>
              <p className="mt-2 text-3xl font-medium md:text-4xl">
                {certificado.curso.nombre_curso}
              </p>
            </div>

            <div>
              <p className="text-lg text-gray-500 md:text-xl">Fecha de emisión</p>
              <p className="mt-2 text-3xl font-medium md:text-4xl">
                {new Date(certificado.fecha_emision).toLocaleDateString()}
              </p>
            </div>

            <div>
              <p className="text-lg text-gray-500 md:text-xl">Estado</p>
              <div className="mt-3 flex justify-center">
                <span className="inline-block rounded-full bg-green-100 px-5 py-2 text-xl font-medium text-green-700 md:text-2xl">
                  Activo
                </span>
              </div>
            </div>
          </div>

          <div className="text-center">
            <p className="text-base text-gray-400 md:text-lg">
              Código de validación
            </p>
            <p className="mt-2 break-all font-mono text-xl text-gray-700 md:text-2xl">
              {certificado.uuid_validacion}
            </p>
          </div>
        </div>

        <div className="mt-10 text-center text-base text-gray-400 md:text-lg">
          JAMPA EDU • Sistema de certificación digital
        </div>
      </div>
    </div>
  )
}