import { PageHeader } from "@/components/layout/page-header"

// stand-in until the real page exists
export function PlaceholderPage({ title }: { title: string }) {
  return (
    <>
      <PageHeader title={title} />
      <div className="flex flex-col items-center py-16 text-center">
        <h3 className="text-sm font-medium text-ink">{title} is not built yet</h3>
        <p className="mt-1 max-w-xs text-xs text-ink-muted">This page is coming in the next step.</p>
      </div>
    </>
  )
}