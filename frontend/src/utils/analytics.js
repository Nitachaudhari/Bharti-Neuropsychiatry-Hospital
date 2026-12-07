/**
 * Privacy-safe Google Analytics 4 (GA4) & Conversion Event Tracking Helper
 * - Only activates GA4 if VITE_GA_MEASUREMENT_ID is configured by the clinic owner.
 * - Never logs patient medical data, answers, or PII.
 * - Tracks aggregate CTA interactions: phone clicks, directions clicks, WhatsApp chat opens,
 *   video consultation inquiries, and contact form submissions.
 */

const GA_MEASUREMENT_ID = import.meta.env.VITE_GA_MEASUREMENT_ID || '';
let gaInitialized = false;

export const initAnalytics = () => {
  if (gaInitialized || !GA_MEASUREMENT_ID || typeof window === 'undefined') {
    return;
  }
  gaInitialized = true;

  // Inject gtag.js asynchronously without blocking render
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`;
  document.head.appendChild(script);

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };
  window.gtag('js', new Date());
  window.gtag('config', GA_MEASUREMENT_ID, {
    anonymize_ip: true,
    send_page_view: false
  });
};

export const trackPageView = (path, title) => {
  if (typeof window === 'undefined' || !GA_MEASUREMENT_ID || typeof window.gtag !== 'function') {
    return;
  }
  window.gtag('event', 'page_view', {
    page_path: path,
    page_title: title || document.title
  });
};

export const trackSeoEvent = (eventName, params = {}) => {
  if (typeof window === 'undefined') return;
  if (GA_MEASUREMENT_ID && typeof window.gtag === 'function') {
    window.gtag('event', eventName, params);
  }
};

export const trackPhoneClick = (source = 'unknown') =>
  trackSeoEvent('phone_call_click', { event_category: 'conversion', source });

export const trackDirectionsClick = (source = 'unknown') =>
  trackSeoEvent('google_maps_directions_click', { event_category: 'local_seo', source });

export const trackVideoConsultationCta = (source = 'unknown') =>
  trackSeoEvent('video_consultation_cta_click', { event_category: 'conversion', source });

export const trackContactFormSubmit = (topic = 'general') =>
  trackSeoEvent('contact_form_submit', { event_category: 'conversion', topic });

export const trackWhatsAppChatOpen = (source = 'floating_widget') =>
  trackSeoEvent('whatsapp_chat_open', { event_category: 'conversion', source });
