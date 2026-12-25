import { getEloTier, getTagStyle } from '../utils/elo';

export default function PlayerBadges({ elo, tags = [] }) {
  const tier = getEloTier(elo);
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${tier.color}`}>
        {tier.name}
      </span>
      {tags.map((tag) => (
        <span
          key={tag}
          className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${getTagStyle(tag)}`}
        >
          {tag}
        </span>
      ))}
    </div>
  );
}
