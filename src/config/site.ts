export const SITE_CONFIG = {
  name: 'nikspec',
  tagline: 'Clear gadget comparisons for Indian buyers',
  description:
    'Compare earbuds sold in India side by side in plain language. Filter by INR budget, see brand-claimed specs clearly, and get an instant verdict based on your priorities.',
  url: 'https://nikspec.com',
  locale: 'en_IN',
  currency: 'INR',
  contactEmail: 'hello@nikspec.com',
  lastDataChecked: '2026-12-22',

  // Google Search Console verification tag slot.
  // Paste only the content value from Search Console HTML tag method, then push to main.
  googleSiteVerification: '',

  // Google AdSense configuration.
  // Ads stay completely OFF until adsEnabled is true AND adsensePublisherId is set.
  // Example ID format: 'ca-pub-1234567890123456'
  ads: {
    enabled: false,
    publisherId: '',
    // Optional slot IDs from your AdSense dashboard once approved
    slots: {
      inContentTop: '',
      inContentMid: '',
      sidebar: '',
    },
    // Optional custom head snippet (e.g. Google-certified CMP consent script for EEA, UK, Switzerland).
    // Keep empty until you configure Privacy & Messaging in AdSense.
    headSnippet: '',
  },

  author: {
    name: 'Nikshey',
    fullName: 'Nikshey Dhiman',
    role: 'Senior Technical Content Writer',
    location: 'Delhi NCR',
    bio: 'Nikshey is a Senior Technical Content Writer based in Delhi NCR who writes about gadgets and how to choose them.',
    path: '/author/nikshey/',
    schemaUrl: '/about/',
  },

  nav: [
    { label: 'Compare', href: '/compare/' },
    { label: 'Top Comparisons', href: '/comparisons/' },
    { label: 'Earbuds', href: '/earbuds/' },
    { label: 'Guides', href: '/guides/' },
    { label: 'Blog', href: '/blog/' },
    { label: 'How we score', href: '/how-we-score/' },
  ],

  footerGroups: [
    {
      title: 'Explore',
      links: [
        { label: 'Compare earbuds', href: '/compare/' },
        { label: 'Top Comparisons', href: '/comparisons/' },
        { label: 'All earbuds', href: '/earbuds/' },
        { label: 'Buying guides', href: '/guides/' },
        { label: 'Blog', href: '/blog/' },
        { label: 'How we score', href: '/how-we-score/' },
      ],
    },
    {
      title: 'About',
      links: [
        { label: 'About us', href: '/about/' },
        { label: 'Author: Nikshey', href: '/author/nikshey/' },
        { label: 'Contact', href: '/contact/' },
        { label: 'Editorial policy', href: '/editorial-policy/' },
        { label: 'Disclaimer', href: '/disclaimer/' },
      ],
    },
    {
      title: 'Legal',
      links: [
        { label: 'Privacy policy', href: '/privacy-policy/' },
        { label: 'Cookie policy', href: '/cookie-policy/' },
        { label: 'Terms of use', href: '/terms/' },
      ],
    },
  ],
} as const;

export const ADS_ARE_ACTIVE =
  SITE_CONFIG.ads.enabled && SITE_CONFIG.ads.publisherId.startsWith('ca-pub-');
