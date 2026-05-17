import type { Insight } from '../../types/finance';

interface InsightCardProps {
  insight: Insight;
}

export function InsightCard({ insight }: InsightCardProps) {
  return (
    <article className={`insight-card ${insight.type}`}>
      <div className="insight-dot" />
      <div>
        <h3>{insight.title}</h3>
        <p>{insight.message}</p>
      </div>
    </article>
  );
}
