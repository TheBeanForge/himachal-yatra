import 'server-only';
import { getSettings, isPlaceholderPhone } from './content';
import { telHref } from './format';

export type Contact = { phones: { text: string; href: string }[]; wa: string; email: string; place: string };

/** Real numbers only. The sample number is never shown to guests. */
export async function getContact(): Promise<Contact> {
  const s = await getSettings();
  const real = (p?: string) => !!p && !isPlaceholderPhone(p);
  const wa = (s.agency_whatsapp || '').replace(/\D/g, '');
  return {
    phones: [s.agency_phone, s.agency_phone2].filter(real).map(text => ({ text, href: telHref(text) })),
    wa: real(wa) ? wa : '',
    email: s.agency_email || '',
    place: s.agency_location || 'Bilaspur, Himachal Pradesh',
  };
}
