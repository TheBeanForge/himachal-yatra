/** The two registrations, matched by the caption of the certificate in the admin. */
export const REGISTERED = [
  {
    test: /tourism/i,
    short: 'Himachal Tourism',
    logo: 'himachal-tourism',
    title: 'Registered with Himachal Tourism',
    by: 'Government of Himachal Pradesh',
  },
  {
    test: /udyam|msme/i,
    short: 'MSME',
    logo: 'msme',
    title: 'MSME Registered Enterprise',
    by: 'Government of India',
  },
];

/** The PAN card has no logo of its own, so its box shows a small drawn card. */
export const PAN = {
  test: /\bpan\b/i,
  logo: 'pan',
  title: 'Business PAN Card',
  by: 'Income Tax Department',
  detail: 'In the name of Himachal Safar',
};
