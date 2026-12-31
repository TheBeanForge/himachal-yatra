import { Form } from '@/components/admin';
import { requireUser } from '@/lib/auth';
import { rows } from '@/lib/db';
import { saveSettings } from '../../actions';

export default async function P() {
  await requireUser('admin');
  const s = Object.fromEntries(
    (await rows<{ k: string; v: string }>('SELECT setting_key k, setting_value v FROM settings')).map(r => [
      r.k,
      r.v ?? '',
    ]),
  );
  const F = (k: string, label: string, help?: string, type = 'text') => (
    <label className="f">
      {label}
      <input name={k} type={type} defaultValue={s[k]} />
      {help && <span className="hint">{help}</span>}
    </label>
  );
  return (
    <>
      <h1>Settings</h1>
      <Form action={saveSettings}>
        <fieldset>
          <legend>How guests reach you</legend>
          {F('agency_phone', 'Phone', 'Hidden on the website while it is the sample number.', 'tel')}
          {F('agency_phone2', 'Second phone', 'Leave empty if you have one number.', 'tel')}
          {F('agency_whatsapp', 'WhatsApp number', 'New requests open a chat with this number.', 'tel')}
          {F('agency_email', 'Email', undefined, 'email')}
          {F('agency_location', 'Where you are')}
        </fieldset>
        <fieldset>
          <legend>About you</legend>
          {F('founders', 'Founders')}
        </fieldset>
        <fieldset>
          <legend>Numbers on the home page</legend>
          {F('stat_guests', 'Guest journeys', 'For example 3478+. Use true numbers. Leave a box empty to hide it.')}
          {F('stat_vehicles', 'Partner vehicles')}
          {F('stat_places', 'Himachal tour destinations')}
          {F('stat_experts', 'Travel experts')}
        </fieldset>
        <fieldset>
          <legend>Your other pages</legend>
          {F('google_profile', 'Google Business Profile link', undefined, 'url')}
          {F('social_instagram', 'Instagram link', undefined, 'url')}
          {F('social_facebook', 'Facebook link', undefined, 'url')}
          {F('social_youtube', 'YouTube link', undefined, 'url')}
        </fieldset>
        <fieldset>
          <legend>Google codes</legend>
          {F('google_verification', 'Search Console code', 'Paste the whole tag or just the code.')}
          {F('ga4_id', 'Analytics ID')}
          {F('ads_id', 'Ads ID')}
          {F('ads_conversion', 'Ads conversion for a new request')}
        </fieldset>
      </Form>
    </>
  );
}
