import type { ExplainCard } from '../../schemas/curriculum';
import RichText from '../RichText';
import BilingualPassage from './BilingualPassage';
import CardVisual from './CardVisual';

export default function ExplainCardView({ card }: { card: ExplainCard }) {
  return (
    <div className={card.visual ? 'grid gap-5 lg:grid-cols-[1fr_1fr] lg:items-start' : ''}>
      {card.visual && <CardVisual id={card.visual} cardId={card.id} />}
      <div className="min-w-0 space-y-4">
        {card.bilingual && <BilingualPassage bilingual={card.bilingual} />}
        <RichText text={card.bodyBn} className="text-[17.5px] leading-[1.78]" />
        {card.realLifeBn && (
          <p className="border-t border-line pt-3 text-[15.5px] leading-relaxed text-ink-2">
            <span className="font-semibold text-ink">চারপাশে · </span>
            <RichText text={card.realLifeBn} inline />
          </p>
        )}
        {card.keyIdeaBn && (
          <div className="sticky-note mx-0.5 !mt-7">
            <p className="font-hand text-[19px] leading-tight text-[#a3180b]">মনে রাখো</p>
            <RichText text={card.keyIdeaBn} className="text-[17px] font-semibold leading-snug" />
          </div>
        )}
      </div>
    </div>
  );
}
