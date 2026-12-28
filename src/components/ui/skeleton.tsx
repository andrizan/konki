const ROWS = ['a', 'b', 'c', 'd', 'e', 'f']

/** Holds the space of a list while the browser fetches it. */
export const Skeleton = ({ label }: { label: string }) => (
  <div aria-busy="true">
    <p className="sr-only">{label}</p>
    {ROWS.map((row) => (
      <div key={row} aria-hidden="true" className="flex items-center gap-4 border-b border-line py-3">
        <div className="h-21 w-15 shrink-0 rounded-cover bg-skeleton" />
        <div className="flex flex-1 flex-col gap-2.5">
          <div className="h-3.5 w-3/5 rounded-sm bg-skeleton" />
          <div className="h-3 w-2/5 rounded-sm bg-skeleton" />
        </div>
      </div>
    ))}
  </div>
)
