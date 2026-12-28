// Silueta que se muestra mientras el servidor prepara la página.
export function PageSkeleton({ cards = 8 }: { cards?: number }) {
  return (
    <main aria-busy="true" className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 md:py-10">
      <span className="sr-only">Cargando… / Loading…</span>
      <div className="animate-pulse motion-reduce:animate-none" aria-hidden>
        <div className="h-3 w-24 bg-muted" />
        <div className="mt-3 h-9 w-64 max-w-full bg-muted" />
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
          {Array.from({ length: cards }, (_, index) => (
            <div key={index} className="flex flex-col gap-3">
              <div className="aspect-[4/5] bg-muted" />
              <div className="h-3 w-3/4 bg-muted" />
              <div className="h-3 w-1/3 bg-muted" />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
