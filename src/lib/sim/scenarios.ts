/**
 * Business scenarios for Startup World.
 *
 * Every scenario is built on one of two tested business models (archetypes):
 *   goods        – make stock ahead of demand, sell it, unsold stock expires or goes out of fashion
 *   subscription – sign customers up, serve them every month, keep them from leaving (churn)
 *
 * A scenario multiplies the archetype's money-per-unit by `scale` and divides its unit counts by
 * the same factor, so rupee totals (and therefore the game's balance) are the same for a ₹175
 * bottle and a ₹3,000 school fee. The balance tests run on every scenario.
 */

export type Kind = 'goods' | 'subscription';
export type EventKey = 'cost_spike' | 'viral' | 'price_war' | 'quit' | 'retail' | 'scare' | 'delay' | 'festive';
export type Tier = 'basic' | 'premium';

export interface ScenarioRef {
  id: string;
  /** Only for id 'custom'. Plain text the student typed, length-limited by the server. */
  custom?: { product: string; unitOne: string; unitMany: string; kind: Kind; price: number };
}

export interface Scenario {
  id: string;
  kind: Kind;
  title: string;          // "Cold-brew coffee brand"
  blurb: string;          // one line for the picker
  icon: string;           // emoji shown in the world and picker
  product: string;        // "cold brew"
  unit: { one: string; many: string };      // bottle(s), student(s), member(s)
  customerWord: { one: string; many: string };
  defaultCompany: string;
  scale: number;
  price: { min: number; max: number; step: number; start: number };
  tiers: Record<Tier, { label: string; note: string }>;
  channels: { digital: string; sampling: string };
  staff: { ops: string; opsMany: string; opsNote: string; growth: string; growthMany: string };
  rivals: [string, string];
  sign: string;           // billboard text in the world
  events: Record<EventKey, { title: string; text: string }>;
  advisorRole: string;    // "a cold-brew coffee startup"
}

/** Archetype numbers at scale 1. Goods matches the original, balance-tested cold-brew engine exactly. */
export const ARCHETYPE = {
  common: {
    rounds: 12, startCash: 1_500_000,
    a0: 0.06, decay: 0.25, aMax: 0.9,
    k: { digital: 0.00016, sampling: 0.0002 }, growthBoost: 0.08,
    bq: 2.2, bp: 2.0, outside: -0.35,
    quality: { basic: 0.4, premium: 0.8 } as Record<Tier, number>,
    rivalQ: [0.55, 0.35] as const,
    salary: { ops: 30_000, growth: 40_000 }, hireFee: 20_000, severance: 30_000, rent: 60_000,
    loan: { amount: 500_000, rate: 0.015 },
    eventChance: 0.4,
  },
  goods: {
    market: 50_000, perBuyer: 2,
    cost: { basic: 55, premium: 80 } as Record<Tier, number>,
    rivalPrice: [160, 130] as const,
    capBase: 1500, capPerOps: 1500, produceStep: 100,
    start: { ops: 2, growth: 2, stock: 1000 },
    bulkMax: 1500, maxHire: 3,
  },
  subscription: {
    market: 60_000, signupRate: 0.15,
    cost: { basic: 18, premium: 32 } as Record<Tier, number>,      // serving cost per customer per month
    rivalPrice: [190, 150] as const,
    capBase: 0, capPerOps: 1400,
    start: { ops: 2, growth: 2, customers: 500 },
    churn: { basic: 0.06, premium: 0.03, pricePenalty: 0.12, crowd: 0.35, scare: 0.03 },
    bulkMax: 500, maxHire: 4,
    rent: 90_000, // premises for classrooms, studio floor or office: bigger fixed cost than a kitchen
  },
} as const;

/** Rounds a step to 1, 2 or 5 × a power of ten, so prices move in friendly amounts. */
const nice = (n: number) => {
  const mag = 10 ** Math.floor(Math.log10(Math.max(1, n)));
  return [1, 2, 5, 10].map((m) => m * mag).reduce((a, b) => (Math.abs(b - n) < Math.abs(a - n) ? b : a));
};

function priceBand(scale: number) {
  const step = nice(5 * scale);
  const r = (n: number) => Math.max(step, Math.round(n / step) * step);
  return { min: r(80 * scale), max: r(400 * scale), step, start: r(175 * scale) };
}

function goodsEvents(p: { input: string; unitMany: string; rival: string; supplier: string; channel: string; season: string; buyer: string }): Scenario['events'] {
  return {
    cost_spike: { title: `${p.input} prices jump`, text: 'Your cost per unit is 15% higher this month.' },
    viral: { title: 'A creator posts about you', text: 'A free burst of awareness this month.' },
    price_war: { title: `${p.rival} cuts its price`, text: `${p.rival} matches the cheapest price in the market for the next 3 months.` },
    quit: { title: 'Your production lead resigns', text: 'One operations hire leaves before this month starts.' },
    retail: { title: `${p.buyer} wants a trial order`, text: `Extra ${p.unitMany} sell at 70% of your price, if you have stock left after regular sales.` },
    scare: { title: `Bad news hits the whole ${p.channel} category`, text: 'Demand across the category falls 30% this month.' },
    delay: { title: `${p.supplier} is late`, text: 'Production capacity is 40% lower this month.' },
    festive: { title: `${p.season} begins`, text: 'The market is 30% larger this month.' },
  };
}

function subEvents(p: { cost: string; rival: string; staff: string; deal: string; scare: string; delay: string; season: string; many: string }): Scenario['events'] {
  return {
    cost_spike: { title: `${p.cost} goes up`, text: 'Serving each customer costs 15% more this month.' },
    viral: { title: 'A creator posts about you', text: 'A free burst of awareness this month.' },
    price_war: { title: `${p.rival} cuts its price`, text: `${p.rival} matches the cheapest price in the market for the next 3 months.` },
    quit: { title: `A senior ${p.staff} resigns`, text: 'One operations hire leaves before this month starts.' },
    retail: { title: p.deal, text: `A one-month group deal fills spare places at 70% of your price, if you have room.` },
    scare: { title: p.scare, text: `Sign-ups fall 30% and a few more ${p.many} leave this month.` },
    delay: { title: p.delay, text: 'Your capacity for new sign-ups is 40% lower this month.' },
    festive: { title: `${p.season} begins`, text: 'Many more people are shopping around this month: the market is 30% larger.' },
  };
}

function build(base: Omit<Scenario, 'price'> & { price?: Scenario['price'] }): Scenario {
  return { ...base, price: base.price ?? priceBand(base.scale) };
}

export const SCENARIOS: Scenario[] = [
  build({
    id: 'coldbrew', kind: 'goods', title: 'Cold-brew coffee brand', blurb: 'Bottled coffee sold online and on campuses. Stock expires fast.',
    icon: '☕', product: 'cold brew', unit: { one: 'bottle', many: 'bottles' }, customerWord: { one: 'customer', many: 'customers' },
    defaultCompany: 'Brewline Cold Brew', scale: 1,
    price: { min: 80, max: 400, step: 5, start: 175 },
    tiers: { basic: { label: 'Classic', note: 'standard beans' }, premium: { label: 'Single-origin', note: 'better beans, more buyers' } },
    channels: { digital: 'Instagram and YouTube ads', sampling: 'Campus and office sampling' },
    staff: { ops: 'kitchen crew member', opsMany: 'Kitchen crew', opsNote: 'brews and bottles', growth: 'growth marketer', growthMany: 'Growth marketers' },
    rivals: ['Chillbrew', 'BeanBolt'], sign: 'SIP COLD',
    events: { ...goodsEvents({ input: 'Coffee bean', unitMany: 'bottles', rival: 'Chillbrew', supplier: 'Your bottle supplier', channel: 'cold brew', season: 'Festive season', buyer: 'A retail chain' }),
      scare: { title: 'Food-safety scare in the category', text: 'Demand for all cold brew falls 30% this month.' } },
    advisorRole: 'a direct-to-consumer cold-brew coffee startup',
  }),
  build({
    id: 'apparel', kind: 'goods', title: 'Streetwear clothing label', blurb: 'Printed tees and hoodies. Designs go out of fashion if they sit too long.',
    icon: '👕', product: 'streetwear', unit: { one: 'piece', many: 'pieces' }, customerWord: { one: 'shopper', many: 'shoppers' },
    defaultCompany: 'Northside Threads', scale: 6,
    tiers: { basic: { label: 'Basic cotton', note: 'cheaper fabric' }, premium: { label: 'Heavy organic cotton', note: 'better fit and feel' } },
    channels: { digital: 'Instagram and influencer ads', sampling: 'Pop-up stalls and college fests' },
    staff: { ops: 'tailor', opsMany: 'Tailors', opsNote: 'cuts, prints and stitches', growth: 'growth marketer', growthMany: 'Growth marketers' },
    rivals: ['UrbanFit', 'TeeTown'], sign: 'DROP 01',
    events: goodsEvents({ input: 'Cotton', unitMany: 'pieces', rival: 'UrbanFit', supplier: 'Your fabric mill', channel: 'streetwear', season: 'Wedding and festive season', buyer: 'A department store' }),
    advisorRole: 'a direct-to-consumer streetwear clothing startup',
  }),
  build({
    id: 'gadgets', kind: 'goods', title: 'Phone accessories brand', blurb: 'Earbuds, chargers and cases. Old models lose value quickly.',
    icon: '🎧', product: 'phone accessories', unit: { one: 'unit', many: 'units' }, customerWord: { one: 'buyer', many: 'buyers' },
    defaultCompany: 'Pocket Volt', scale: 8,
    tiers: { basic: { label: 'Standard', note: 'generic parts' }, premium: { label: 'Pro', note: 'better battery and sound' } },
    channels: { digital: 'Marketplace and YouTube ads', sampling: 'Tech reviewer kits and demos' },
    staff: { ops: 'assembly technician', opsMany: 'Assembly technicians', opsNote: 'assembles and tests', growth: 'growth marketer', growthMany: 'Growth marketers' },
    rivals: ['BassBox', 'ZapCell'], sign: 'PLUG IN',
    events: goodsEvents({ input: 'Chip and battery', unitMany: 'units', rival: 'BassBox', supplier: 'Your component importer', channel: 'gadget', season: 'Big online sale season', buyer: 'An electronics chain' }),
    advisorRole: 'a consumer electronics accessories startup',
  }),
  build({
    id: 'school', kind: 'subscription', title: 'Private school', blurb: 'Families pay a monthly fee. Teachers set how many students you can take.',
    icon: '🏫', product: 'school', unit: { one: 'student', many: 'students' }, customerWord: { one: 'student', many: 'students' },
    defaultCompany: 'Bright Path School', scale: 17,
    tiers: { basic: { label: 'Standard curriculum', note: 'lower running cost' }, premium: { label: 'Activity-rich curriculum', note: 'labs, sport and clubs: families stay longer' } },
    channels: { digital: 'Social and search ads for parents', sampling: 'Open days and free demo classes' },
    staff: { ops: 'teacher', opsMany: 'Teachers', opsNote: 'each teaches about 41 students', growth: 'admissions counsellor', growthMany: 'Admissions counsellors' },
    rivals: ['Greenfield Academy', 'City Public School'], sign: 'ADMISSIONS OPEN',
    events: subEvents({ cost: 'Books and transport cost', rival: 'Greenfield Academy', staff: 'teacher', deal: 'A company wants places for its staff’s children', scare: 'A safety incident at another school makes news', delay: 'New classrooms are not ready', season: 'Admission season', many: 'students' }),
    advisorRole: 'a new private school',
  }),
  build({
    id: 'saas', kind: 'subscription', title: 'Software for small shops', blurb: 'A billing and stock app shops pay for monthly. Keep them from cancelling.',
    icon: '💻', product: 'billing app', unit: { one: 'subscriber', many: 'subscribers' }, customerWord: { one: 'shop', many: 'shops' },
    defaultCompany: 'ShopLedger', scale: 3,
    tiers: { basic: { label: 'Core features', note: 'billing only' }, premium: { label: 'Full suite', note: 'stock, GST and support: fewer cancellations' } },
    channels: { digital: 'Google and YouTube ads', sampling: 'Free trials and shop visits' },
    staff: { ops: 'engineer or support agent', opsMany: 'Engineers and support', opsNote: 'each supports about 233 shops', growth: 'sales rep', growthMany: 'Sales reps' },
    rivals: ['BillFast', 'KhataPro'], sign: 'TRY FREE',
    events: subEvents({ cost: 'Cloud hosting cost', rival: 'BillFast', staff: 'engineer', deal: 'A traders’ association wants a group plan', scare: 'A data leak at a rival app makes news', delay: 'A server migration slows onboarding', season: 'Financial year-end rush', many: 'shops' }),
    advisorRole: 'a software-as-a-service startup selling to small shops',
  }),
  build({
    id: 'gym', kind: 'subscription', title: 'Fitness studio', blurb: 'Monthly memberships. Crowded classes make members quit.',
    icon: '🏋️', product: 'fitness studio', unit: { one: 'member', many: 'members' }, customerWord: { one: 'member', many: 'members' },
    defaultCompany: 'Pulse Studio', scale: 9,
    tiers: { basic: { label: 'Open gym', note: 'equipment only' }, premium: { label: 'Coached classes', note: 'trainer-led: members stay longer' } },
    channels: { digital: 'Instagram and Google ads', sampling: 'Free trial week and corporate demos' },
    staff: { ops: 'trainer', opsMany: 'Trainers', opsNote: 'each coaches about 78 members', growth: 'membership advisor', growthMany: 'Membership advisors' },
    rivals: ['IronHouse', 'FitBox'], sign: 'JOIN NOW',
    events: subEvents({ cost: 'Electricity and equipment upkeep', rival: 'IronHouse', staff: 'trainer', deal: 'A company wants a corporate wellness plan', scare: 'An injury story about gyms goes viral', delay: 'New equipment is delayed', season: 'New-year resolution season', many: 'members' }),
    advisorRole: 'a fitness studio startup',
  }),
];

export const SCENARIO_IDS = SCENARIOS.map((s) => s.id);
const BY_ID = new Map(SCENARIOS.map((s) => [s.id, s]));

/** Builds a scenario for a product the student describes. Numbers come from the chosen archetype. */
export function customScenario(c: NonNullable<ScenarioRef['custom']>): Scenario {
  const scale = Math.min(200, Math.max(0.2, c.price / 175));
  const product = c.product.trim() || 'product';
  const one = c.unitOne.trim() || (c.kind === 'goods' ? 'unit' : 'subscriber');
  const many = c.unitMany.trim() || one + 's';
  const isGoods = c.kind === 'goods';
  return build({
    id: 'custom', kind: c.kind, title: product, blurb: 'Your own product.', icon: isGoods ? '📦' : '🔁', product,
    unit: { one, many }, customerWord: isGoods ? { one: 'customer', many: 'customers' } : { one, many },
    defaultCompany: product.slice(0, 28), scale,
    tiers: { basic: { label: 'Standard', note: 'lower cost' }, premium: { label: 'Premium', note: isGoods ? 'wins more buyers' : 'customers stay longer' } },
    channels: { digital: 'Online ads', sampling: isGoods ? 'Samples and demos' : 'Free trials and demos' },
    staff: isGoods
      ? { ops: 'production worker', opsMany: 'Production team', opsNote: 'makes your product', growth: 'growth marketer', growthMany: 'Growth marketers' }
      : { ops: 'service staff member', opsMany: 'Service team', opsNote: `each serves about ${Math.round(ARCHETYPE.subscription.capPerOps / scale)} ${many}`, growth: 'sales rep', growthMany: 'Sales reps' },
    rivals: ['Market Leader', 'Budget Rival'], sign: product.toUpperCase().slice(0, 16),
    events: isGoods
      ? goodsEvents({ input: 'Raw material', unitMany: many, rival: 'Market Leader', supplier: 'Your main supplier', channel: product, season: 'Peak season', buyer: 'A large retailer' })
      : subEvents({ cost: 'Running cost', rival: 'Market Leader', staff: 'team member', deal: 'A company wants a group plan', scare: `Bad news hits the ${product} category`, delay: 'Onboarding is delayed', season: 'Peak season', many }),
    advisorRole: `a startup selling ${product}`,
  });
}

export function getScenario(ref?: ScenarioRef | null): Scenario {
  if (ref?.id === 'custom' && ref.custom) return customScenario(ref.custom);
  return BY_ID.get(ref?.id ?? 'coldbrew') ?? SCENARIOS[0]!;
}

/** Each weekly season features one preset scenario, so everyone on the board plays the same market. */
export function seasonScenario(seed: number): Scenario {
  return SCENARIOS[seed % SCENARIOS.length]!;
}

/** Numbers the engine uses for a scenario: archetype values with money scaled up and unit counts scaled down. */
export function econ(sc: Scenario) {
  const c = ARCHETYPE.common, s = sc.scale;
  const unitsDiv = (n: number) => Math.max(1, Math.round(n / s));
  if (sc.kind === 'goods') {
    const g = ARCHETYPE.goods;
    return {
      ...c, kind: 'goods' as const, scale: s, market: g.market / s, perBuyer: g.perBuyer,
      cost: { basic: Math.round(g.cost.basic * s), premium: Math.round(g.cost.premium * s) } as Record<Tier, number>,
      rivals: [{ price: Math.round(g.rivalPrice[0] * s), q: c.rivalQ[0] }, { price: Math.round(g.rivalPrice[1] * s), q: c.rivalQ[1] }],
      capBase: unitsDiv(g.capBase), capPerOps: unitsDiv(g.capPerOps), produceStep: s >= 2 ? 10 : g.produceStep,
      start: { ops: g.start.ops, growth: g.start.growth, stock: unitsDiv(g.start.stock), customers: 0 },
      bulkMax: unitsDiv(g.bulkMax), maxHire: g.maxHire, spoil: 0.12,
      signupRate: 0, churn: ARCHETYPE.subscription.churn,
    };
  }
  const u = ARCHETYPE.subscription;
  return {
    ...c, rent: u.rent, kind: 'subscription' as const, scale: s, market: u.market / s, perBuyer: 1,
    cost: { basic: Math.round(u.cost.basic * s), premium: Math.round(u.cost.premium * s) } as Record<Tier, number>,
    rivals: [{ price: Math.round(u.rivalPrice[0] * s), q: c.rivalQ[0] }, { price: Math.round(u.rivalPrice[1] * s), q: c.rivalQ[1] }],
    capBase: Math.round(u.capBase / s), capPerOps: unitsDiv(u.capPerOps), produceStep: 1,
    start: { ops: u.start.ops, growth: u.start.growth, stock: 0, customers: unitsDiv(u.start.customers) },
    bulkMax: unitsDiv(u.bulkMax), maxHire: u.maxHire, spoil: 0,
    signupRate: u.signupRate, churn: u.churn,
  };
}
export type Econ = ReturnType<typeof econ>;
