import DatabaseTopNav from '@/components/custom-components/layout-components/database-top-nav'

export default function UsersDataBaseLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center">
      <DatabaseTopNav />
      <div className="w-full">{children}</div>
    </div>
  )
}
