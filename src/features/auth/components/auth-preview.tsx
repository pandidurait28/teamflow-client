import { cn } from "@/lib/utils"

type Stage = "proposal" | "negotiation"

const stageStyles: Record<Stage, string> = {
  proposal: "bg-warning/10 text-warning",
  negotiation: "bg-primary/10 text-primary",
}
const stageLabels: Record<Stage, string> = {
  proposal: "Proposal",
  negotiation: "Negotiation",
}

interface Deal {
  name: string
  company: string
  value: number | null
  close: string
  owner: string
  overdue?: boolean
}

const columns: { stage: Stage; deals: Deal[] }[] = [
  {
    stage: "proposal",
    deals: [
      { name: "Northwind renewal", company: "Northwind Traders", value: 48000, close: "Oct 28", owner: "PN" },
      { name: "Orbit Freight pilot", company: "Orbit Freight", value: 18500, close: "Oct 2", owner: "MW", overdue: true },
      { name: "Bluefin Retail, 40 seats", company: "Bluefin Retail", value: null, close: "Nov 4", owner: "AT" },
    ],
  },
  {
    stage: "negotiation",
    deals: [
      { name: "Halcyon Health, 120 seats", company: "Halcyon Health", value: 126000, close: "Oct 31", owner: "DO" },
      { name: "Meridian Labs multi-region platform renewal", company: "Meridian Labs", value: 34500, close: "Nov 15", owner: "LH" },
      { name: "Kestrel Q4 expansion", company: "Kestrel Analytics", value: 4200, close: "Nov 20", owner: "RS" },
    ],
  },
]

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
})

const sum = (deals: Deal[]) => deals.reduce((total, d) => total + (d.value ?? 0), 0)
const allDeals = columns.flatMap((c) => c.deals)

const metrics = [
  { label: "Open pipeline", value: usd.format(sum(allDeals)) },
  { label: "Open deals", value: String(allDeals.length) },
  { label: "Overdue", value: String(allDeals.filter((d) => d.overdue).length) },
]

function StageBadge({ stage }: { stage: Stage }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-xs px-1.5 py-0.5 text-xs font-medium",
        stageStyles[stage]
      )}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {stageLabels[stage]}
    </span>
  )
}

function Initials({ children }: { children: string }) {
  return (
    <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-surface-3 text-xs leading-none font-medium text-ink-muted">
      {children}
    </span>
  )
}

function DealCard({ deal }: { deal: Deal }) {
  return (
    <div className="rounded-lg border border-hairline bg-surface-1 p-3 shadow-1">
      <div className="truncate text-sm font-medium text-ink">{deal.name}</div>
      <div className="mt-0.5 truncate text-xs text-ink-muted">{deal.company}</div>
      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="text-sm tabular-nums text-ink">
          {deal.value != null ? usd.format(deal.value) : <span className="text-ink-subtle">—</span>}
        </span>
        <div className="flex items-center gap-2">
          {deal.overdue && (
            <span className="rounded-xs bg-danger/10 px-1.5 py-0.5 text-xs font-medium text-danger">
              Overdue
            </span>
          )}
          <span className="text-xs tabular-nums text-ink-subtle">{deal.close}</span>
          <Initials>{deal.owner}</Initials>
        </div>
      </div>
    </div>
  )
}

export function AuthPreview() {
  return (
    <div className="w-full max-w-xl overflow-hidden rounded-lg border border-hairline bg-canvas shadow-1">
      <div className="flex h-10 items-center justify-between border-b border-hairline px-4">
        <span className="text-sm font-medium text-ink">Q4 pipeline</span>
        <span className="text-xs text-ink-subtle">All owners</span>
      </div>

      <div className="grid grid-cols-3 divide-x divide-hairline border-b border-hairline">
        {metrics.map((m) => (
          <div key={m.label} className="flex flex-col gap-1 p-4">
            <span className="text-xs text-ink-muted">{m.label}</span>
            <span className="text-xl font-semibold tabular-nums text-ink">{m.value}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 p-3">
        {columns.map((col) => (
          <div key={col.stage} className="flex min-w-0 flex-col gap-2">
            <div className="flex items-center gap-2 px-0.5 pb-1">
              <StageBadge stage={col.stage} />
              <span className="text-xs tabular-nums text-ink-subtle">{col.deals.length}</span>
              <span className="ml-auto text-xs tabular-nums text-ink-muted">
                {usd.format(sum(col.deals))}
              </span>
            </div>
            {col.deals.map((deal) => (
              <DealCard key={deal.name} deal={deal} />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}