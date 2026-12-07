import { APP_CONFIG } from './constants';

/**
 * Canonical Production Domain & Verified SEO Configuration
 * Single source of truth for canonical URLs, JSON-LD structured data,
 * local SEO signals, and verified clinic details.
 */
export const SEO_CONFIG = Object.freeze({
  SITE_URL: 'https://bhartineuropsychiatryhospital.netlify.app',
  SITE_NAME: APP_CONFIG.CLINIC_NAME,
  OFFICIAL_LEGAL_NAME: 'Bharti Neuropsychiatry Clinic',
  ALT_NAME: 'Bharti Neuropsychiatry Hospital — The Mind Solutions Center & Clinic',
  DEFAULT_OG_IMAGE: 'https://bhartineuropsychiatryhospital.netlify.app/logo.png',
  TELEPHONE_INTL: '+91-91434-30505',
  TELEPHONE_E164: '+919143430505',
  // Verified Google Maps address search URL (no fabricated GPS coordinates)
  GOOGLE_MAPS_DIRECTIONS_URL:
    'https://www.google.com/maps/search/?api=1&query=' +
    encodeURIComponent(
      'Bharti Neuropsychiatry Clinic, 327, Near Old LIC Building, Kulkarni Plot, Behind Court, Behind Petrol Pump No. 2, Bhusawal, Maharashtra 425201, India'
    ),
  POSTAL_ADDRESS: {
    '@type': 'PostalAddress',
    streetAddress: '327, Near Old LIC Building, Kulkarni Plot, Behind Court, Behind Petrol Pump No. 2',
    addressLocality: 'Bhusawal',
    addressRegion: 'Maharashtra',
    postalCode: '425201',
    addressCountry: 'IN'
  },
  // Verified OPD hours: Daily 10:00 AM - 1:00 PM; Saturday & Tuesday closed
  OPENING_HOURS_SPEC: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Wednesday', 'Thursday', 'Friday', 'Sunday'],
      opens: '10:00',
      closes: '13:00'
    }
  ],
  NEARBY_AREAS_SERVED: [
    { name: 'Bhusawal', nameMr: 'भुसावळ', note: 'Physical Clinic Location' },
    { name: 'Jalgaon', nameMr: 'जळगाव', note: 'Nearby District Headquarters (~28 km)' },
    { name: 'Varangaon', nameMr: 'वरणगाव', note: 'Nearby Town (~15 km)' },
    { name: 'Savda', nameMr: 'सावदा', note: 'Nearby Town (~20 km)' },
    { name: 'Raver', nameMr: 'रावेर', note: 'Nearby Town (~35 km)' },
    { name: 'Yawal', nameMr: 'यावल', note: 'Nearby Town (~22 km)' },
    { name: 'Faizpur', nameMr: 'फैजपूर', note: 'Nearby Town (~24 km)' }
  ]
});

export const buildCanonicalUrl = (path = '/') => {
  const cleanPath = path === '/' ? '/' : `/${String(path).replace(/^\/+/, '').replace(/\/+$/, '')}`;
  return `${SEO_CONFIG.SITE_URL}${cleanPath}`;
};

export const buildMedicalClinicSchema = () => ({
  '@context': 'https://schema.org',
  '@type': ['MedicalClinic', 'Organization'],
  '@id': `${SEO_CONFIG.SITE_URL}/#medicalclinic`,
  name: SEO_CONFIG.OFFICIAL_LEGAL_NAME,
  alternateName: SEO_CONFIG.ALT_NAME,
  url: SEO_CONFIG.SITE_URL,
  logo: SEO_CONFIG.DEFAULT_OG_IMAGE,
  image: SEO_CONFIG.DEFAULT_OG_IMAGE,
  description:
    'Bharti Neuropsychiatry Clinic (The Mind Solutions Center & Clinic), Bhusawal, led by Dr. Parag Keshav Mahajan (MBBS, DNB, DPM, MA), offering neuropsychiatric consultations, mental health care, standardized psychological assessments, and video consultations.',
  telephone: SEO_CONFIG.TELEPHONE_INTL,
  medicalSpecialty: 'Psychiatric',
  address: SEO_CONFIG.POSTAL_ADDRESS,
  areaServed: SEO_CONFIG.NEARBY_AREAS_SERVED.map((area) => ({
    '@type': 'City',
    name: `${area.name}, Maharashtra`
  })),
  openingHoursSpecification: SEO_CONFIG.OPENING_HOURS_SPEC,
  hasMap: SEO_CONFIG.GOOGLE_MAPS_DIRECTIONS_URL,
  availableService: [
    { '@type': 'MedicalProcedure', name: 'Psychiatric Consultation (In-Person OPD & Video Consultation)' },
    { '@type': 'MedicalProcedure', name: 'Psychological & Personality Assessments' },
    { '@type': 'MedicalProcedure', name: 'Depression, Anxiety, OCD, Schizophrenia & Bipolar Disorder Care' },
    { '@type': 'MedicalProcedure', name: 'De-addiction Support & Child Mental Health Guidance' },
    { '@type': 'MedicalProcedure', name: 'Digital Video EEG & Biofeedback Therapy' }
  ],
  founder: {
    '@id': `${SEO_CONFIG.SITE_URL}/doctor/dr-parag-keshav-mahajan#physician`
  }
});

export const buildPhysicianSchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'Physician',
  '@id': `${SEO_CONFIG.SITE_URL}/doctor/dr-parag-keshav-mahajan#physician`,
  name: APP_CONFIG.DOCTOR_NAME,
  alternateName: APP_CONFIG.DOCTOR_NAME_MARATHI,
  url: buildCanonicalUrl('/doctor/dr-parag-keshav-mahajan'),
  image: SEO_CONFIG.DEFAULT_OG_IMAGE,
  jobTitle: 'Medical Director & Neuropsychiatrist',
  description:
    'Dr. Parag Keshav Mahajan (MBBS, DNB, DPM, MA; Reg. No. 2008/10/3670) is a Neuropsychiatrist practicing at Bharti Neuropsychiatry Clinic in Bhusawal, Maharashtra.',
  medicalSpecialty: 'Psychiatric',
  identifier: APP_CONFIG.DOCTOR_REG_NO,
  telephone: SEO_CONFIG.TELEPHONE_INTL,
  address: SEO_CONFIG.POSTAL_ADDRESS,
  worksFor: {
    '@id': `${SEO_CONFIG.SITE_URL}/#medicalclinic`
  },
  availableService: [
    { '@type': 'MedicalTherapy', name: 'In-Person Psychiatric Consultation (Bhusawal)' },
    { '@type': 'MedicalTherapy', name: 'Video Consultation (Psychiatry)' }
  ],
  knowsLanguage: ['English', 'Marathi', 'Hindi']
});

export const buildWebsiteSchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${SEO_CONFIG.SITE_URL}/#website`,
  name: SEO_CONFIG.OFFICIAL_LEGAL_NAME,
  alternateName: SEO_CONFIG.ALT_NAME,
  url: SEO_CONFIG.SITE_URL,
  inLanguage: ['en-IN', 'mr-IN'],
  publisher: {
    '@id': `${SEO_CONFIG.SITE_URL}/#medicalclinic`
  }
});

export const buildBreadcrumbSchema = (items = []) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, idx) => ({
    '@type': 'ListItem',
    position: idx + 1,
    name: item.name,
    item: buildCanonicalUrl(item.path)
  }))
});

export const buildFaqSchema = (faqs = []) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((faq) => ({
    '@type': 'Question',
    name: faq.q,
    acceptedAnswer: {
      '@type': 'Answer',
      text: faq.a
    }
  }))
});

export const buildWebPageSchema = ({ title, description, path, inLanguage = 'en-IN', type = 'WebPage' }) => ({
  '@context': 'https://schema.org',
  '@type': type,
  name: title,
  description,
  url: buildCanonicalUrl(path),
  inLanguage,
  isPartOf: {
    '@id': `${SEO_CONFIG.SITE_URL}/#website`
  },
  about: {
    '@id': `${SEO_CONFIG.SITE_URL}/#medicalclinic`
  }
});
