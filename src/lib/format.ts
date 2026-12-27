export const rs = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const months = (s: string | null | undefined) => (s || '').split(',').map(Number).filter(n => n >= 1 && n <= 12);
export const monthRange = (m: number[]) => !m.length || m.length === 12 ? 'All year' : `${LONG[m[0] - 1]} to ${LONG[m[m.length - 1] - 1]}`;
export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const addDays = (s: string, k: number) => { const [y, m, d] = s.split('-').map(Number); return iso(new Date(y, m - 1, d + k)); };
export const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && addDays(s, 0) === s;
export const nice = (s: string) => { const [y, m, d] = s.slice(0, 10).split('-').map(Number); return `${d} ${LONG[m - 1]} ${y}`; };
// The date in India, wherever the server is.
export const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
export const slugify = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 150);
export const lines = (s: string | null) => (s || '').split('\n').map(x => x.trim()).filter(Boolean);
export const photo = (p: string | null | undefined, fallback = '/photos/ridge.webp') => !p ? fallback : p.startsWith('site:') ? '/photos/' + p.slice(5) : '/media/' + p;
export const TYPES: Record<string, string> = { classic: 'First timers', weekend: 'Weekend', adventure: 'Treks and camps', highroad: 'Spiti and Ladakh' };
