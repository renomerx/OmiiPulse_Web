export const site = {
  name: 'OmiiPulse',
  legalDisplayName: 'Aryan (Renomerx)',
  operatorType: 'Individually operated EdTech and learning business',
  baseUrl: 'https://omiipulse.netlify.app',
  locale: 'en_IN',
  country: 'India',
  city: 'Prayagraj',
  state: 'Uttar Pradesh',
  postalCode: '211002',
  postalAddress: 'Prayagraj, Uttar Pradesh 211002, India',
  supportEmail: 'mail@renomerx.is-a.dev',
  privacyEmail: 'mail@renomerx.is-a.dev',
  phone: '',
  supportHours: 'Requests may be submitted 24 hours a day, 7 days a week; response time may vary.',
  foundedBy: 'Aryan',
  founderTitle: 'Founder & CEO, OmiiPulse',
  githubUrl: 'https://github.com/renomerx',
  portfolioUrl: 'https://renomerx.is-a.dev',
  gstin: '',
  udyam: '',
  effectiveDate: '25 July 2026',
  lastUpdated: '9 December 2026',
  ogVersion: '3',
  description: 'A focused digital learning platform for NEET preparation with topic-wise practice, PYQs, progress analytics, gamified goals and cloud synchronization.',
  productStatus: 'Official Android App Distribution via Verified GitHub Releases',
  paymentsStatus: 'OmiiPulse Pro Annual is a fixed-term 365-day plan priced at ₹99 during early access. It does not auto-renew. Eligible payments are processed through Cashfree Payments.',
};

export const distributionConfig = {
  platform: 'Android',
  compatibilityNote: 'Android devices supporting APK installation',
  repositoryOwner: 'renomerx',
  repositoryName: 'omiipulse-releases',
  repositoryUrl: 'https://github.com/renomerx/omiipulse-releases',
  releasesPageUrl: 'https://github.com/renomerx/omiipulse-releases/releases',
  stableManifestUrl: 'https://raw.githubusercontent.com/renomerx/omiipulse-releases/main/manifests/stable.json',
  betaManifestUrl: 'https://raw.githubusercontent.com/renomerx/omiipulse-releases/main/manifests/beta.json',
  canonicalDownloadUrl: 'https://omiipulse.netlify.app/download/',
};

export const communityChannels = Object.freeze({
  telegram: Object.freeze({
    id: 'telegram',
    name: 'OmiiPulse Telegram Channel',
    shortLabel: 'Telegram Channel',
    handle: '@OmiiPulse',
    url: 'https://t.me/OmiiPulse',
    role: 'primary',
    badge: 'Primary Community',
    description: 'Official announcements, verified APK release alerts, NEET study tips, and product updates. Includes access to our associated discussion group natively inside Telegram.',
  }),
  whatsapp: Object.freeze({
    id: 'whatsapp',
    name: 'OmiiPulse WhatsApp Channel',
    shortLabel: 'WhatsApp Channel',
    handle: 'Official Broadcast',
    url: 'https://whatsapp.com/channel/0029Vb7oezID8SE2JOhSCO1z',
    role: 'secondary',
    badge: 'Broadcast Channel',
    description: 'Follow our official WhatsApp Channel for concise one-way updates, release alerts, and transparent early-access offers directly in WhatsApp.',
  }),
  helpdesk: Object.freeze({
    id: 'helpdesk',
    name: 'OmiiPulse Helpdesk Bot',
    shortLabel: 'Helpdesk Bot',
    handle: '@OmiipulseBot',
    url: 'https://t.me/OmiipulseBot',
    role: 'support',
    badge: 'Telegram Support',
    description: 'Quick automated help for APK installation, account sign-in guidance, and common NEET preparation app questions—alongside our official email support.',
  }),
});

export const officialSameAsUrls = Object.freeze([
  communityChannels.telegram.url,
  communityChannels.whatsapp.url,
  communityChannels.helpdesk.url,
]);

export const primaryNav = [
  { label: 'Product', href: '/#product-preview' },
  { label: 'Features', href: '/features/' },
  { label: 'Pricing', href: '/pricing/' },
  { label: 'Download', href: '/download/' },
  { label: 'Community', href: '/community/' },
  { label: 'Support', href: '/support/' },
];

export const companyLinks = [
  { label: 'About', href: '/about/' },
  { label: 'Roadmap', href: '/roadmap/' },
  { label: 'Community', href: '/community/' },
  { label: 'Contact', href: '/contact/' },
  { label: 'Download APK', href: '/download/' },
];

export const productLinks = [
  { label: 'Features', href: '/features/' },
  { label: 'Pricing', href: '/pricing/' },
  { label: 'FAQ', href: '/faq/' },
  { label: 'Support', href: '/support/' },
];

export const trustLinks = [
  { label: 'Security', href: '/security/' },
  { label: 'Accessibility', href: '/accessibility/' },
  { label: 'Data deletion', href: '/data-deletion-policy/' },
  { label: 'Disclaimer', href: '/disclaimer/' },
];

export const legalLinks = [
  { label: 'Privacy policy', href: '/privacy-policy/' },
  { label: 'Terms & conditions', href: '/terms-and-conditions/' },
  { label: 'Refund policy', href: '/refund-policy/' },
  { label: 'Cancellation policy', href: '/cancellation-policy/' },
  { label: 'Cookies policy', href: '/cookies-policy/' },
];
