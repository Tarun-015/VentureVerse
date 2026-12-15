import { DOMAINS, type Domain } from './types';

export const DOMAIN_META: Record<Domain, { icon: string; blurb: string }> = {
  Product: { icon: '🧩', blurb: 'Build what people want' },
  Marketing: { icon: '📣', blurb: 'Reach and win customers' },
  Finance: { icon: '💰', blurb: 'Money, metrics and value' },
  Strategy: { icon: '♟️', blurb: 'Where to play, how to win' },
  Operations: { icon: '⚙️', blurb: 'Deliver reliably at scale' },
  HR: { icon: '🤝', blurb: 'Hire, lead and keep people' },
  Entrepreneurship: { icon: '🚀', blurb: 'Start from zero' },
};

/** Reads ?domain= safely: anything unknown means "All". */
export function parseDomain(v: string | string[] | undefined): Domain | 'All' {
  const s = Array.isArray(v) ? v[0] : v;
  return (DOMAINS as readonly string[]).includes(s ?? '') ? (s as Domain) : 'All';
}
