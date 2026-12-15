'use client';

import type { GameState, RoundReport } from '@/lib/sim/engine';
import { econOf, scenarioOf } from '@/lib/sim/engine';
import { econ, type Scenario } from '@/lib/sim/scenarios';
import { lakh, pct } from '@/lib/format';

export type Room = 'product' | 'marketing' | 'finance' | 'ops' | 'people';

const SKY: [string, string][] = [
  ['#3557e8', '#86a0ff'], ['#3a5be6', '#9db2ff'], ['#2f62e0', '#a7c4ff'], ['#2d6fd6', '#b4d4ff'], ['#3a74d0', '#ffd9a8'], ['#4a5fc9', '#ffc59a'],
  ['#3b4fbf', '#9fb4ff'], ['#3550c6', '#a9c0ff'], ['#2e4ac4', '#ffd2b3'], ['#283fae', '#ff9f80'], ['#213595', '#f7b267'], ['#1b2b78', '#6d83e8'],
];
const FONT = 'Space Grotesk, Inter, sans-serif';

function Person({ x, y, tone, delay = 0 }: { x: number; y: number; tone: string; delay?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="anim-bob" style={{ animationDelay: `${delay}s` }}>
        <circle cx="0" cy="-22" r="6" fill="#ffd7c2" />
        <path d="M-8 0q0-14 8-14t8 14z" fill={tone} />
      </g>
    </g>
  );
}

/** One product shown as the scenario's emoji on a small label tile. */
function Item({ x, y, icon, premium = true, size = 18 }: { x: number; y: number; icon: string; premium?: boolean; size?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-size / 2 - 2} y={-size - 4} width={size + 4} height={size + 4} rx="4" fill={premium ? '#ffe9e4' : '#fff6dd'} />
      <text x="0" y={-5} textAnchor="middle" fontSize={size - 2}>{icon}</text>
    </g>
  );
}

interface Props { state: GameState | null; preview?: Scenario; active?: Room | null; onRoom?: (r: Room) => void; interactive?: boolean }

export function WorldScene({ state, preview, active = null, onRoom, interactive = false }: Props) {
  const sc = state ? scenarioOf(state) : preview ?? scenarioOf({});
  const e = state ? econOf(state) : econ(sc);
  const sub = sc.kind === 'subscription';
  const month = state ? Math.min(state.round, 12) : 1;
  const [skyTop, skyBottom] = SKY[(month - 1) % 12]!;
  const last: RoundReport | undefined = state?.history.at(-1);
  const ev = state?.status === 'active' ? state.event : null;
  const premium = (last?.decisions.quality ?? 'premium') === 'premium';
  const stock = state?.stock ?? e.start.stock;
  const ops = state?.ops ?? e.start.ops, growth = state?.growth ?? e.start.growth;
  const customers = state?.customers ?? e.start.customers;
  const cap = e.capBase + e.capPerOps * ops;
  const walkers = Math.max(1, Math.min(8, Math.round((last?.buyers ?? 600 / e.scale) * e.scale / 300)));
  const awareness = state?.awareness ?? e.a0;
  const rivalPrice = last?.rivalPrices[0] ?? e.rivals[0]!.price;
  const sunX = 120 + (month - 1) * 50;
  const closed = state?.status === 'bankrupt';
  const finished = state?.status === 'finished';
  const cash = state?.cash ?? e.startCash;
  // Goods: up to 10 items on the shelf. Subscription: a 2×12 seat map showing how full you are.
  const shelf = Math.max(0, Math.min(10, Math.round((stock * e.scale) / 500)));
  const seats = 24, filled = Math.round(seats * Math.min(1, customers / Math.max(1, cap))), crowded = customers > cap;

  const room = (id: Room, x: number, y: number, w: number, h: number, title: string, children: React.ReactNode) => {
    const on = active === id;
    const props = interactive && onRoom
      ? { role: 'button', tabIndex: 0, 'aria-label': `${title} department`, 'aria-pressed': on, onClick: () => onRoom(id), onKeyDown: (k: React.KeyboardEvent) => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); onRoom(id); } }, style: { cursor: 'pointer' } }
      : {};
    return (
      <g {...props} className={interactive ? 'vv-room' : undefined}>
        <rect x={x} y={y} width={w} height={h} rx="6" fill="#f7f9ff" stroke={on ? '#ff5a3c' : '#c9d2f2'} strokeWidth={on ? 4 : 2} />
        <rect x={x} y={y + h - 10} width={w} height="10" fill="#e3e8fa" />
        {children}
        <text x={x + 12} y={y + 24} fontFamily={FONT} fontWeight="700" fontSize="16" fill="#0d1222">{title}</text>
      </g>
    );
  };

  return (
    <svg viewBox="0 0 800 460" className="block h-auto w-full rounded-2xl" role="img" aria-label={state ? `${state.name} headquarters in month ${month}` : `${sc.title} headquarters`}>
      <defs>
        <linearGradient id="vv-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={skyTop} /><stop offset="1" stopColor={skyBottom} /></linearGradient>
        <clipPath id="vv-frame"><rect width="800" height="460" rx="18" /></clipPath>
      </defs>
      <g clipPath="url(#vv-frame)">
        <rect width="800" height="460" fill="url(#vv-sky)" />
        <circle cx={sunX} cy="70" r="28" fill="#ffd27a" opacity=".9" />
        {[0, 1, 2].map((i) => (
          <g key={i} className="anim-drift" style={{ ['--dur' as string]: `${50 + i * 18}s`, animationDelay: `${-i * 17}s` }}>
            <ellipse cx="60" cy={50 + i * 34} rx="42" ry="12" fill="#fff" opacity=".55" />
            <ellipse cx="88" cy={44 + i * 34} rx="26" ry="10" fill="#fff" opacity=".55" />
          </g>
        ))}
        <path d="M0 330V250h40v-30h30v50h36v-70h40v90h30v-40h44v70h20V330zM600 330v-90h34v-30h40v60h30v-50h36v40h60v70z" fill="#2c47c9" opacity=".45" />
        <rect x="0" y="390" width="800" height="70" fill="#16297f" />
        <rect x="0" y="420" width="800" height="4" fill="#ffffff" opacity=".18" />
        {Array.from({ length: 10 }, (_, i) => <rect key={i} x={i * 84 + 10} y="438" width="40" height="4" fill="#ffd27a" opacity=".6" />)}
        <rect x="0" y="380" width="800" height="12" fill="#22389c" />

        {/* rival */}
        <g transform="translate(676 300)">
          <rect width="106" height="82" rx="6" fill={ev === 'price_war' ? '#ffe0d9' : '#eef1ff'} stroke="#c9d2f2" strokeWidth="2" />
          <rect width="106" height="20" rx="6" fill="#0d1a5c" />
          <text x="53" y="15" textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="700" fontSize={sc.rivals[0].length > 14 ? 8 : 11} fill="#fff">{sc.rivals[0]}</text>
          <text x="53" y="52" textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize={rivalPrice >= 10000 ? 15 : 20} fill={ev === 'price_war' ? '#c2311a' : '#1f3fd1'}>₹{rivalPrice.toLocaleString('en-IN')}</text>
          <text x="53" y="70" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="10" fill="#4b5268">rival price</text>
        </g>

        {/* building and sign */}
        <rect x="40" y="118" width="620" height="272" rx="10" fill="#0d1a5c" />
        <rect x="40" y="118" width="620" height="8" fill="#ff5a3c" />
        <g transform="translate(220 46)">
          <rect width="260" height="64" rx="8" fill="#fff" />
          <rect x="6" y="64" width="10" height="10" fill="#0d1a5c" /><rect x="244" y="64" width="10" height="10" fill="#0d1a5c" />
          <text x="24" y="30" fontSize="22">{sc.icon}</text>
          <text x="142" y="26" textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize="15" fill="#1f3fd1">{state?.name ?? sc.defaultCompany}</text>
          <rect x="54" y="36" width="176" height="10" rx="5" fill="#dfe6ff" />
          <rect x="54" y="36" width={Math.max(4, 176 * awareness)} height="10" rx="5" fill="#ff5a3c" style={{ transition: 'width .6s ease' }} />
          <text x="142" y="58" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="9" fill="#4b5268">brand awareness {pct(awareness)}</text>
        </g>

        {room('product', 56, 136, 188, 112, 'Product', <>
          <text x="170" y="222" textAnchor="middle" fontSize="44">{sc.icon}</text>
          <text x="72" y="238" fontFamily="Inter, sans-serif" fontSize="11" fill="#4b5268">{sc.tiers[premium ? 'premium' : 'basic'].label}</text>
        </>)}
        {room('marketing', 256, 136, 188, 112, 'Marketing', <>
          <rect x="270" y="166" width="100" height="58" rx="4" fill="#ff5a3c" />
          <text x="320" y="200" textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize={sc.sign.length > 10 ? 10 : 14} fill="#fff">{sc.sign}</text>
          {Array.from({ length: Math.min(growth, 3) }, (_, i) => <Person key={i} x={388 + i * 20} y={232} tone={i % 2 ? '#ff5a3c' : '#1f3fd1'} delay={i * 0.3} />)}
        </>)}
        {room('finance', 456, 136, 188, 112, 'Finance', <>
          <g transform="translate(472 170)">
            <rect width="58" height="48" rx="6" fill="#0d1a5c" />
            <circle cx="29" cy="24" r="13" fill="none" stroke="#ffd27a" strokeWidth="3" />
            <text x="29" y="30" textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="700" fontSize="16" fill="#ffd27a">₹</text>
          </g>
          <text x="540" y="206" fontFamily={FONT} fontWeight="700" fontSize="17" fill={cash < 300000 ? '#c2311a' : '#1f3fd1'}>{lakh(cash)}</text>
          {state?.loan ? <text x="540" y="224" fontFamily="Inter, sans-serif" fontSize="10" fill="#4b5268">loan {lakh(state.loan)}</text> : null}
        </>)}
        {room('ops', 56, 260, 388, 112, sc.staff.opsMany.length > 22 ? 'Operations' : sc.staff.opsMany, <>
          {sub ? (
            <>
              {Array.from({ length: seats }, (_, i) => (
                <rect key={i} x={74 + (i % 12) * 20} y={300 + Math.floor(i / 12) * 22} width="15" height="15" rx="3"
                  fill={i < filled ? (crowded ? '#c2311a' : '#1f3fd1') : '#dfe6ff'} />
              ))}
              <text x="430" y="284" textAnchor="end" fontFamily="Inter, sans-serif" fontSize="12" fill={crowded ? '#c2311a' : '#4b5268'}>
                {customers.toLocaleString('en-IN')} / {cap.toLocaleString('en-IN')} {sc.unit.many}{crowded ? ' · overcrowded' : ''}
              </text>
            </>
          ) : (
            <>
              <rect x="72" y="334" width="230" height="8" fill="#c9d2f2" />
              {Array.from({ length: shelf }, (_, i) => <Item key={i} x={86 + i * 22} y={334} icon={sc.icon} premium={premium} />)}
              <text x="430" y="284" textAnchor="end" fontFamily="Inter, sans-serif" fontSize="12" fill="#4b5268">{stock.toLocaleString('en-IN')} {sc.unit.many} in stock</text>
            </>
          )}
          {Array.from({ length: Math.min(ops, 4) }, (_, i) => <Person key={i} x={340 + i * 22} y={358} tone={i % 2 ? '#ff5a3c' : '#1f3fd1'} delay={i * 0.25} />)}
        </>)}
        {room('people', 456, 260, 188, 112, 'People', <>
          {Array.from({ length: Math.min(ops + growth, 6) }, (_, i) => <Person key={i} x={478 + i * 24} y={334} tone={i % 2 ? '#ff5a3c' : '#1f3fd1'} delay={i * 0.2} />)}
          <text x="470" y="358" fontFamily="Inter, sans-serif" fontSize="12" fill="#4b5268">{ops + growth} on the team</text>
        </>)}

        {Array.from({ length: walkers }, (_, i) => (
          <g key={i} className="anim-walk" style={{ ['--dur' as string]: `${8 + (i % 4) * 2}s`, ['--dist' as string]: '620px', animationDelay: `${-i * 1.7}s` }}>
            <Person x={-30} y={412} tone={['#ff8a73', '#ffd27a', '#9fb4ff', '#7ee0b5'][i % 4]!} delay={i * 0.2} />
          </g>
        ))}
        {last && (last.produced > 0 || (sub && last.sold > 0)) && (
          <g className="anim-drive">
            <rect x="0" y="392" width="70" height="30" rx="5" fill="#fff" />
            <rect x="52" y="398" width="16" height="12" rx="2" fill="#9fb4ff" />
            <text x="24" y="413" textAnchor="middle" fontSize="13">{sc.icon}</text>
            <circle cx="16" cy="424" r="6" fill="#0d1222" /><circle cx="56" cy="424" r="6" fill="#0d1222" />
          </g>
        )}

        {ev === 'festive' && Array.from({ length: 16 }, (_, i) => <circle key={i} className="anim-pulse" style={{ animationDelay: `${i * 0.15}s` }} cx={52 + i * 39} cy={132 + (i % 2) * 6} r="5" fill={['#ffd27a', '#ff5a3c', '#7ee0b5', '#9fb4ff'][i % 4]} />)}
        {ev === 'viral' && <g className="anim-pulse" transform="translate(520 40)"><rect width="34" height="56" rx="6" fill="#0d1222" /><path d="M17 36c-8-6-12-10-12-15a6 6 0 0112-1 6 6 0 0112 1c0 5-4 9-12 15z" fill="#ff5a3c" /></g>}
        {ev === 'scare' && <g transform="translate(600 160)"><path d="M28 0l28 50H0z" fill="#ffd27a" stroke="#0d1222" strokeWidth="2" /><text x="28" y="42" textAnchor="middle" fontWeight="700" fontSize="24" fill="#0d1222">!</text></g>}
        {ev === 'delay' && <g transform="translate(596 330)"><rect width="66" height="40" rx="4" fill="#fff0d6" stroke="#7a4b00" /><text x="33" y="25" textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="700" fontSize="10" fill="#7a4b00">DELAYED</text></g>}
        {ev === 'retail' && <g transform="translate(560 40)"><rect width="110" height="34" rx="6" fill="#d9f5e7" /><text x="55" y="22" textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="700" fontSize="11" fill="#0b5a38">{sub ? 'Group deal!' : 'Bulk order!'}</text></g>}
        {ev === 'cost_spike' && <g transform="translate(600 60)"><rect x="4" y="6" width="28" height="32" rx="4" fill="#6b3f1f" /><text x="18" y="28" textAnchor="middle" fontWeight="700" fontSize="14" fill="#fff">₹</text><path d="M44 30V4m0 0l-8 8m8-8l8 8" stroke="#c2311a" strokeWidth="4" fill="none" /></g>}
        {ev === 'quit' && <g transform="translate(600 70)"><rect width="76" height="30" rx="6" fill="#ffe0d9" /><text x="38" y="20" textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="700" fontSize="10" fill="#8c2310">1 resignation</text></g>}

        {closed && (
          <g>
            <rect x="40" y="118" width="620" height="272" rx="10" fill="#0d1222" opacity=".55" />
            <g transform="rotate(-8 350 250)"><rect x="230" y="220" width="240" height="64" rx="8" fill="#c2311a" /><text x="350" y="262" textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize="28" fill="#fff">CLOSED</text></g>
          </g>
        )}
        {finished && Array.from({ length: 28 }, (_, i) => <rect key={i} className="anim-pulse" style={{ animationDelay: `${(i % 7) * 0.2}s` }} x={40 + ((i * 97) % 620)} y={20 + ((i * 53) % 90)} width="8" height="12" rx="2" fill={['#ffd27a', '#ff5a3c', '#7ee0b5', '#fff'][i % 4]} transform={`rotate(${(i * 37) % 90} ${44 + ((i * 97) % 620)} ${26 + ((i * 53) % 90)})`} />)}
      </g>
    </svg>
  );
}
