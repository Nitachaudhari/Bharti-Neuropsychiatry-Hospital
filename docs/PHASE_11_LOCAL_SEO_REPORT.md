# Phase 11 — Local SEO Report (Bhusawal & Nearby Areas)

**Primary Physical Location:**  
Bharti Neuropsychiatry Clinic (The Mind Solutions Center & Clinic)  
327, Near Old LIC Building, Kulkarni Plot, Behind Court, Behind Petrol Pump No. 2, Bhusawal, Maharashtra 425201, India

**Verified Helpline:** `+91 91434 30505` (`9143430505`)  
**Verified OPD Hours:** Daily 10:00 AM – 1:00 PM (Saturday & Tuesday Closed; call for evening appointments)

---

## 1. NAP Consistency (Name, Address, Phone)

Verified consistent NAP across the entire website (`constants.js`, `seoConfig.js`, `index.html`, `HomePage.jsx`, `AboutPage.jsx`, `DoctorProfilePage.jsx`, `ContactPage.jsx`, `Footer.jsx`, and all 4 Marathi pages):
- **Name:** Bharti Neuropsychiatry Clinic (The Mind Solutions Center & Clinic)
- **Address:** 327, Near Old LIC Building, Kulkarni Plot, Behind Court, Behind Petrol Pump No. 2, Bhusawal, Maharashtra 425201, India
- **Phone:** `+91 91434 30505` / `9143430505`
- **Website:** `https://bhartineuropsychiatryhospital.netlify.app`

---

## 2. Genuine Service Area Coverage (No Fake Branches)

- **Physical Clinic Location:** Exclusively Bhusawal, Maharashtra.
- **Nearby Areas Genuinely Served (In-Person Visits & Video Consultations):**
  - **Jalgaon** (~28 km)
  - **Varangaon** (~15 km)
  - **Savda** (~20 km)
  - **Raver** (~35 km)
  - **Yawal** (~22 km)
  - **Faizpur** (~24 km)
- **Structured Data Signal:** `areaServed` inside `MedicalClinic` JSON-LD accurately lists these Jalgaon district towns as served areas without claiming physical branch offices there.
- **Online Video Consultation Distinction:** Clearly separated from physical Bhusawal OPD hours and explicitly noted as subject to clinical suitability.

---

## 3. Google Maps & Local Discovery Integration

- Added clickable **Google Maps Directions** links constructed strictly from the verified Bhusawal postal address (no fabricated GPS latitude/longitude coordinates) in:
  1. **Homepage** (`HomePage.jsx` — Clinic Timings & Address section + Helpline card)
  2. **Contact Page** (`ContactPage.jsx` — primary Directions button)
  3. **Doctor Profile Page** (`DoctorProfilePage.jsx` — Hero & Sidebar)
  4. **About Page** (`AboutPage.jsx` — Clinic Location strip)
  5. **Footer** (`Footer.jsx` — Clinic Address column, while keeping Quick Links strictly labeled `Contact`)
  6. **Marathi Pages** (`MarathiClinicPage.jsx`)
- All Google Maps clicks trigger the `google_maps_directions_click` analytics event when GA4 is configured.

---

## 4. Bilingual Local Accessibility (English & Marathi)

Because a large share of patients in Bhusawal, Varangaon, Savda, Raver, Yawal, and Faizpur search in Marathi, Phase 11 provides:
- Dedicated Marathi URLs: `/mr`, `/mr/services`, `/mr/doctor/dr-parag-keshav-mahajan`, `/mr/contact`.
- Dedicated Marathi awareness article: `/health-info/mental-health-awareness-marathi`.
- Pure Marathi titles and meta descriptions on Marathi routes (never randomly mixed), with clean `hreflang="en-IN"` / `hreflang="mr-IN"` / `hreflang="x-default"` alternates.
- One-click EN ↔ मराठी language switcher buttons across paired routes.

---

## 5. Honest Owner Action Items for Off-Site Local SEO

Website code alone cannot claim or modify third-party listings. To build local Maps & Search authority safely:
1. Complete the **Google Business Profile Checklist** (`docs/PHASE_11_GOOGLE_BUSINESS_PROFILE_CHECKLIST.md`) and verify the exact Maps pin directly inside Google Business Profile.
2. Once the official Google Business Profile short URL / verified `maps.app.goo.gl` link and exact pin coordinates are confirmed by Dr. Parag Mahajan, optionally replace the address-search link in `frontend/src/config/seoConfig.js` with the verified GBP share URL.
3. Ensure identical NAP on genuine Indian healthcare directories (e.g., Practo, Justdial, Sulekha, Lybrate) only if officially managed by the clinic — never create duplicate listings or buy reviews.
4. Encourage satisfied real patients to leave honest Google reviews organically (never offer incentives or post fake reviews).
