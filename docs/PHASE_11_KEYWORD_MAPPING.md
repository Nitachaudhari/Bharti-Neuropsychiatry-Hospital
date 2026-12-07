# Phase 11 — Keyword Strategy & Page Mapping

**Canonical Domain:** `https://bhartineuropsychiatryhospital.netlify.app`  
**Strategy Principle:** One primary search intent per canonical URL to prevent keyword cannibalization. No unnatural keyword repetition or duplicate doorway pages.

---

## A. Hospital & Local Clinic Keywords

| Target Keyword / Intent | Mapped Canonical Page | Secondary Supporting Pages |
| --- | --- | --- |
| Psychiatrist in Bhusawal | `/` (Homepage) | `/doctor/dr-parag-keshav-mahajan`, `/mr` |
| Best Psychiatrist in Bhusawal *(informational/local competition)* | `/` (Homepage) | `/doctor/dr-parag-keshav-mahajan` |
| Neuropsychiatrist in Bhusawal | `/` (Homepage) | `/doctor/dr-parag-keshav-mahajan`, `/about` |
| Neuropsychiatry Clinic / Mental Hospital in Bhusawal | `/` (Homepage) | `/about`, `/contact` |
| Psychiatric Clinic Bhusawal | `/about` | `/contact` |
| Mental health clinic near me *(local intent)* | `/` & `/contact` + Google Business Profile | `/mr/contact` |
| मानसोपचार तज्ज्ञ भुसावळ / भारती न्यूरोसायकियाट्री क्लिनिक | `/mr` | `/mr/doctor/dr-parag-keshav-mahajan`, `/mr/services` |

---

## B. Doctor Name Keywords

| Target Keyword / Intent | Mapped Canonical Page | Language Alternate |
| --- | --- | --- |
| Dr. Parag Mahajan | `/doctor/dr-parag-keshav-mahajan` | `/mr/doctor/dr-parag-keshav-mahajan` |
| Dr. Parag Keshav Mahajan | `/doctor/dr-parag-keshav-mahajan` | `/mr/doctor/dr-parag-keshav-mahajan` |
| Psychiatrist Dr. Parag Mahajan Bhusawal | `/doctor/dr-parag-keshav-mahajan` | `/mr/doctor/dr-parag-keshav-mahajan` |
| डॉ. पराग केशव महाजन भुसावळ | `/mr/doctor/dr-parag-keshav-mahajan` | `/doctor/dr-parag-keshav-mahajan` |

---

## C. Disease & Condition Keywords (14 Dedicated Non-Cannibalizing URLs)

| Target Keyword | Mapped Canonical URL | Supporting Guide Article |
| --- | --- | --- |
| Depression treatment in Bhusawal | `/services/depression-treatment-bhusawal` | `/health-info/common-signs-of-depression` |
| Anxiety treatment in Bhusawal | `/services/anxiety-treatment-bhusawal` | `/health-info/understanding-anxiety-disorders` |
| Schizophrenia treatment in Bhusawal | `/services/schizophrenia-treatment-bhusawal` | `/health-info/what-is-schizophrenia` |
| OCD treatment in Bhusawal | `/services/ocd-treatment-bhusawal` | `/health-info/ocd-symptoms-and-professional-evaluation` |
| Bipolar disorder / Mania treatment in Bhusawal | `/services/bipolar-disorder-treatment-bhusawal` | `/health-info/understanding-bipolar-disorder` |
| Epilepsy & Seizures / Digital Video EEG Bhusawal | `/services/epilepsy-seizures-treatment-bhusawal` | `/services` |
| Memory loss / Dementia care Bhusawal | `/services/memory-problems-dementia-bhusawal` | `/services` |
| Sexual health counseling Bhusawal | `/services/sexual-health-counseling-bhusawal` | `/services` |
| Addiction / De-addiction treatment in Bhusawal | `/services/addiction-treatment-bhusawal` | `/health-info/understanding-addiction-and-professional-support` |
| Child psychiatrist / Child mental health in Bhusawal | `/services/child-mental-health-bhusawal` | `/health-info/when-should-parents-seek-child-mental-health-support` |
| Learning & behavioural difficulties Bhusawal | `/services/learning-behavioural-difficulties-bhusawal` | `/services/child-mental-health-bhusawal` |
| Stress management & Biofeedback Bhusawal | `/services/stress-management-bhusawal` | `/health-info/when-should-you-consult-a-psychiatrist` |

---

## D. Psychological Assessment Keywords

| Target Keyword | Mapped Canonical URL | Notes |
| --- | --- | --- |
| Personality assessment Bhusawal | `/services/personality-assessment-bhusawal` | Covers 20-Dimension Personality Test & Introvert-Extrovert Test |
| Psychological assessment Bhusawal | `/services/psychological-assessment-bhusawal` | Covers portal tests + in-clinic IQ/Aptitude/Child/Stress evaluations |
| Online psychological tests Bhusawal (how it works) | `/assessments` & `/patient` | Clearly explains doctor prescription requirement |
| IQ assessment Bhusawal *(confirmed in clinic diagnostic facilities)* | `/services/psychological-assessment-bhusawal` | Confirmed in `DIAGNOSTIC_FACILITIES` (Bhatia Battery / Indian normed tools) |

---

## E. Nearby Location Keywords (Without Duplicate City Doorway Pages)

| Target Keyword | Mapped Pages | Local SEO Rule Applied |
| --- | --- | --- |
| Psychiatrist near Jalgaon | `/`, `/doctor/dr-parag-keshav-mahajan`, `/contact` | Explicitly states physical clinic is in **Bhusawal**, serving patients visiting from nearby Jalgaon (~28 km) + video consultations |
| Psychiatrist near Varangaon | `/`, `/doctor/dr-parag-keshav-mahajan`, `/contact` | Genuine nearby service-area reference; no false branch claims |
| Psychiatrist near Savda | `/`, `/doctor/dr-parag-keshav-mahajan`, `/contact` | Genuine nearby service-area reference; no false branch claims |
| Psychiatrist near Raver / Yawal / Faizpur | `/`, `/doctor/dr-parag-keshav-mahajan`, `/mr` | Listed in `areaServed` schema & natural copy |

---

## F. Online / Video Consultation Keywords

| Target Keyword | Mapped Canonical URL | Supporting Pages |
| --- | --- | --- |
| Video consultation psychiatrist | `/health-info/what-to-expect-during-a-video-consultation` | `/`, `/services`, `/doctor/dr-parag-keshav-mahajan` |
| Online psychiatrist consultation Bhusawal / Maharashtra | `/services` & `/health-info/what-to-expect-during-a-video-consultation` | `/mr` |
| What happens during a psychiatric consultation | `/health-info/what-happens-during-a-psychiatric-consultation` | `/patient` |

---

## Cannibalization Prevention Checks
- `/patient` and `/patient-info` share one canonical URL (`/patient`) so Google indexes only one copy.
- English (`/`, `/services`, `/doctor/...`, `/contact`) and Marathi (`/mr`, `/mr/services`, `/mr/doctor/...`, `/mr/contact`) are paired with bidirectional `hreflang` tags rather than competing for the same language queries.
- No duplicate thin city pages (e.g. `/psychiatrist-in-jalgaon`, `/psychiatrist-in-savda`) were created.
