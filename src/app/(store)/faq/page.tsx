import Link from "next/link";

export const metadata = {
  title: "FAQ — NOV",
};

const questions = [
  {
    q: "How long does delivery take?",
    a: "Orders within Qatar arrive in 2–4 working days. Delivery is complimentary over QAR 300, otherwise a flat QAR 25. You will receive a note once your pieces leave the studio.",
  },
  {
    q: "Can I exchange a piece?",
    a: "Yes. Unworn pieces may be exchanged within fourteen days of delivery. Write to hello@nov.studio with your order reference and we will arrange the rest.",
  },
  {
    q: "How should I care for cotton and linen?",
    a: "Wash cold on a gentle cycle and dry flat or on a low line. Avoid fabric softener so the natural hand-feel stays intact. Linen softens with every wash.",
  },
  {
    q: "Do you restock sold-out pieces?",
    a: "Core pieces are restocked quietly each season. Limited-edition fabrics are produced once. Subscribe to the journal below and we will write when something returns.",
  },
  {
    q: "Where is NOV made?",
    a: "Hoodies and sleepwear are made with a family-run atelier in Portugal. Knitwear and small accessories come from mills in Italy. All pieces are designed in Doha.",
  },
];

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 lg:py-24">
      <p className="eyebrow text-muted">Help</p>
      <h1 className="mt-4 font-serif text-4xl lg:text-5xl">Questions, answered.</h1>
      <p className="mt-4 text-sm leading-relaxed text-ink/60">
        Everything about delivery, exchanges and care. If something is missing, write to
        hello@nov.studio.
      </p>

      <div className="mt-10 divide-y divide-line border-y border-line">
        {questions.map((item) => (
          <details key={item.q} className="group py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm tracking-wide text-ink">
              {item.q}
              <span className="text-muted transition group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 max-w-xl text-sm leading-[1.85] text-ink/65">{item.a}</p>
          </details>
        ))}
      </div>

      <Link href="/contact" className="btn btn-outline-ink mt-10">
        Contact the studio
      </Link>
    </div>
  );
}
