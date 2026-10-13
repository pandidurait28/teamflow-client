import { PageHeader } from "@/components/layout/page-header"
import { useCurrentWorkspace } from "@/features/workspace/useCurrentWorkspace"

// temporary content until the CRM pages are built
export function DashboardPage() {
  const workspace = useCurrentWorkspace()

  return (
    <>
      <PageHeader title="Dashboard" />
      <div className="flex flex-col items-center py-16 text-center">
        <h3 className="text-sm font-medium text-ink">{workspace.name} is ready</h3>
        <p className="mt-1 max-w-xs text-xs text-ink-muted">
          Contacts, companies and deals will show up here once those pages are built.
        </p>
      </div>
    </>
  )
}