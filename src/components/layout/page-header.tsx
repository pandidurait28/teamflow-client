import * as React from "react"

interface PageHeaderProps {
    title: string
    // small count next to the title, e.g. members
    count?: number
    // badge or tag after the title
    meta?: React.ReactNode
    actions?: React.ReactNode
}

function PageHeader({ title, count, meta, actions }: PageHeaderProps) {
    return (
        <header className="flex h-14 items-center justify-between border-b border-hairline px-6">
            <div className="flex min-w-0 items-center gap-3">
                <h1 className="truncate text-md font-medium text-ink">{title}</h1>
                {count !== undefined && (
                    <span className="text-sm tabular-nums text-ink-subtle">{count}</span>
                )}
                {meta}
            </div>
            {actions && <div className="flex items-center gap-2">{actions}</div>}
        </header>
    )
}

export { PageHeader }