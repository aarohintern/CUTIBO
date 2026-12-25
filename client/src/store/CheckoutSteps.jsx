// OWNER: Hannah. Small progress indicator: Cart > Details > Done
export default function CheckoutSteps({ current }) {
  const steps = ['Cart', 'Details', 'Done'];
  return (
    <ol className="mt-4 flex items-center gap-2 text-sm" aria-label="Checkout progress">
      {steps.map((s, i) => (
        <li key={s} className="flex items-center gap-2" aria-current={i + 1 === current ? 'step' : undefined}>
          <span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${i + 1 <= current ? 'bg-brand text-white' : 'bg-slate-200 text-slate-500'}`}>{i + 1}</span>
          <span className={i + 1 === current ? 'font-semibold' : 'text-slate-500'}>{s}</span>
          {i < steps.length - 1 && <span className="mx-1 h-px w-8 bg-slate-300" />}
        </li>
      ))}
    </ol>
  );
}