import DashboardSidebar from '@/app/components/DashboardSidebar'
import DashboardBreadcrumbs from '@/app/components/DashboardBreadcrumbs'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-gray-100 text-gray-900">
      <div className="flex min-h-screen">
        <DashboardSidebar />

        <div className="flex flex-1 flex-col">
          <header className="border-b bg-white shadow-sm">
            <div className="flex h-20 items-center justify-between px-6 lg:px-8">
              <div>
                <h2 className="text-xl font-semibold">Sistema JAMPA EDU</h2>
                <p className="text-sm text-gray-500">
                  Gestión académica y certificación digital
                </p>
              </div>
            </div>
          </header>

          <main className="flex-1 p-6 lg:p-8">
            <DashboardBreadcrumbs />
            {children}
          </main>
        </div>
      </div>
    </div>
  )
}