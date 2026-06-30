export function WarningCard() {
  return (
    <section className="rounded-md border border-coral bg-coral/10 p-4 text-coral">
      <p className="text-sm font-semibold uppercase">Mode: Reverse warning</p>
      <h2 className="mt-1 text-lg font-bold">Reverse mode may be required.</h2>
      <p className="mt-2 text-sm">
        This MVP does not fully calculate reverse mode yet. Please review the strategy manually before placing orders.
      </p>
    </section>
  );
}
