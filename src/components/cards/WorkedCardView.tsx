import type { WorkedCard } from '../../schemas/curriculum';
import { toBnDigits } from '../../lib/bn';
import RichText, { TeX } from '../RichText';
import CardVisual from './CardVisual';

export default function WorkedCardView({ card }: { card: WorkedCard }) {
  return (
    <div className="space-y-5">
      {card.visual && <CardVisual id={card.visual} cardId={card.id} />}
      <div className="rounded-xl border border-line bg-card px-4 py-3">
        <p className="text-[13px] font-semibold tracking-wide text-ink-3">উদাহরণ</p>
        <RichText text={card.problemBn} className="text-[17px]" />
      </div>
      <ol className="space-y-4">
        {card.steps.map((step, i) => (
          <li key={i} className="grid grid-cols-[1.75rem_1fr] gap-x-2.5">
            <span className="grid size-7 place-items-center rounded-[9px_6px_10px_5px] bg-[var(--accent)] font-display text-[16px] font-bold text-card">{toBnDigits(i + 1)}</span>
            <div className="min-w-0">
              <RichText text={step.labelBn} inline className="block font-semibold leading-snug" />
              {step.mathLatex && (
                <div className="py-1">
                  {step.mathLatex.split(/\\\\/).map((line, li) => (
                    <TeX key={li} tex={line.trim()} block />
                  ))}
                </div>
              )}
              <RichText text={step.explanationBn} className="text-ink-2" />
            </div>
          </li>
        ))}
      </ol>
      <div className="border-l-[3px] border-ok py-0.5 pl-3">
        <p className="text-[13px] font-semibold tracking-wide text-ok-ink">উত্তর</p>
        <RichText text={card.finalAnswerBn} className="text-[17px] font-semibold" />
      </div>
    </div>
  );
}
