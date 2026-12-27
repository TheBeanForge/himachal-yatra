import { AskForm } from '@/components/forms';
import { Faqs, Hero, JsonLd } from '@/components/parts';
import { getSettings, isPlaceholderPhone, type Pair } from '@/lib/content';
import { agencyLd, crumbs, pageMeta } from '@/lib/seo';
export const generateMetadata = () => pageMeta('/contact');
export default async function Contact() {
  const s = await getSettings(), phone = isPlaceholderPhone(s.agency_phone || '') ? '' : s.agency_phone; let faqs: Pair[] = []; try { faqs = JSON.parse(s.home_faqs || '[]'); } catch {}
  return <><JsonLd data={crumbs([['Contact', '/contact']])} /><JsonLd data={await agencyLd()} /><Hero img="/photos/tea.webp" alt="Green slopes above a hill road" title="Talk to someone in the hills" crumbs={[['Contact']]} text={<>{phone && <><a href={`tel:${phone.replace(/[^\d+]/g, '')}`} style={{ fontSize: 30, fontWeight: 700 }}>{phone}</a><br />WhatsApp or call, 9am to 9pm<br /></>}{s.agency_email}<br />{s.agency_location}</>} />
    <section className="sec split"><div className="main"><Faqs list={faqs} title="Questions we hear every week" /></div><div className="side" style={{ background: 'var(--pale)', borderRadius: 12, padding: 26 }}><AskForm /></div></section></>;
}
