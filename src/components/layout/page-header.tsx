import * as React from "react"

interface PageHeaderProps {
    title: string
    // small count next to the title, e.g. members
    count?: number
    actions?: React.ReactNode
}

function PageHeader({ title, count, actions }: PageHeaderProps) {
    return (
        <header className="flex h-14 items-center justify-between border-b border-hairline px-6">
            <div className="flex items-center gap-3">
                <h1 className="text-md font-medium text-ink">{title}</h1>
                {count !== undefined && (
                    <span className="text-sm tabular-nums text-ink-subtle">{count}</span>
                )}
            </div>
            {actions && <div className="flex items-center gap-2">{actions}</div>}
        </header>
    )
}

export { PageHeader }