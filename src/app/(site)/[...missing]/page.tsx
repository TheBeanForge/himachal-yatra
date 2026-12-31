import { gone } from '@/lib/gone';

const safe = (s: string) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};

export default async function Missing({ params }: { params: Promise<{ missing: string[] }> }) {
  return gone('/' + (await params).missing.map(safe).join('/'));
}
