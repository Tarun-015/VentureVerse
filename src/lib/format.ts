export const inr = (n: number) => (n < 0 ? '−₹' : '₹') + Math.abs(Math.round(n)).toLocaleString('en-IN');
export const lakh = (n: number) => (n < 0 ? '−' : '') + '₹' + (Math.abs(n) / 100000).toFixed(2) + 'L';
export const pct = (n: number) => `${Math.round(n * 100)}%`;
export const date = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
