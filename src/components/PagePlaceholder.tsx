/** Temporary page body until each screen is built (see the PR list in the README). */
export default function PagePlaceholder({ title }: { title: string }) {
  return (
    <>
      <header className="border-b border-line bg-surface px-8 py-6">
        <h1 className="text-[22px] font-semibold">{title}</h1>
      </header>
      <main className="px-8 py-6 text-sm text-muted">Coming soon.</main>
    </>
  )
}
