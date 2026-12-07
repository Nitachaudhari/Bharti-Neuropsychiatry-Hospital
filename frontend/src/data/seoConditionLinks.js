/**
 * Lightweight Condition Link Index (~1.5 KB)
 * Used by HomePage, ServicesPage, DoctorProfilePage, MarathiClinicPage, and HealthInfoHubPage
 * so the full 14-page clinical content + FAQs (seoConditionsData.js) only load lazily on /services/:slug.
 */
export const CONDITION_LINKS = [
  { slug: 'schizophrenia-treatment-bhusawal', serviceId: 'schizophrenia', name: 'Schizophrenia & Psychosis Care' },
  { slug: 'depression-treatment-bhusawal', serviceId: 'depression', name: 'Depression & Mood Care' },
  { slug: 'anxiety-treatment-bhusawal', serviceId: 'anxiety', name: 'Anxiety, Panic & Phobia Care' },
  { slug: 'ocd-treatment-bhusawal', serviceId: 'ocd', name: 'OCD (Obsessive Compulsive Disorder) Care' },
  { slug: 'bipolar-disorder-treatment-bhusawal', serviceId: 'mania', name: 'Bipolar Disorder & Mania Care' },
  { slug: 'epilepsy-seizures-treatment-bhusawal', serviceId: 'neurology', name: 'Epilepsy, Seizures & Neuropsychiatric Care' },
  { slug: 'memory-problems-dementia-bhusawal', serviceId: 'memory', name: 'Memory Problems & Dementia Care' },
  { slug: 'sexual-health-counseling-bhusawal', serviceId: 'sexual_health', name: 'Sexual Health & Psychosexual Guidance' },
  { slug: 'addiction-treatment-bhusawal', serviceId: 'addiction', name: 'Addiction & De-addiction Support' },
  { slug: 'child-mental-health-bhusawal', serviceId: 'child_adolescent', name: 'Child & Adolescent Mental Health' },
  { slug: 'learning-behavioural-difficulties-bhusawal', serviceId: 'child_adolescent', name: 'Learning & Behavioural Difficulties' },
  { slug: 'personality-assessment-bhusawal', serviceId: 'assessments', name: 'Personality Assessment' },
  { slug: 'psychological-assessment-bhusawal', serviceId: 'assessments', name: 'Psychological Assessment Services' },
  { slug: 'stress-management-bhusawal', serviceId: 'stress', name: 'Stress-Related Concerns & Sleep Support' }
];
