// Define the gtag function globally
declare global {
  interface Window {
    dataLayer: any[];
    gtag: (...args: any[]) => void;
  }
}

// Check if user has consented to analytics
export const hasAnalyticsConsent = (): boolean => {
  const consent = localStorage.getItem('ga-consent');
  return consent === 'true';
};

// Initialize Google Analytics with consent check
export const initGA = () => {
  const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID;

  if (!measurementId) {
    console.warn('Missing required Google Analytics key: VITE_GA_MEASUREMENT_ID');
    return;
  }

  // Check if consent is given before initializing
  if (!hasAnalyticsConsent()) {
    console.log('Google Analytics not initialized - user has not consented to tracking');
    return;
  }

  // Add Google Analytics script to the head
  const script1 = document.createElement('script');
  script1.async = true;
  script1.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
  document.head.appendChild(script1);

  // Initialize gtag with privacy settings
  const script2 = document.createElement('script');
  script2.innerHTML = `
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', '${measurementId}', {
      'anonymize_ip': true,
      'cookie_flags': 'max-age=7776000;secure;samesite=lax'
    });
  `;
  document.head.appendChild(script2);
};

// Track page views - useful for single-page applications
export const trackPageView = (url: string) => {
  if (typeof window === 'undefined' || !window.gtag || !hasAnalyticsConsent()) {
    console.log('Google Analytics: Page view not tracked -', {
      hasWindow: typeof window !== 'undefined',
      hasGtag: typeof window !== 'undefined' && !!window.gtag,
      hasConsent: hasAnalyticsConsent(),
      url
    });
    return;
  }
  
  const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID;
  if (!measurementId) return;
  
  console.log('Google Analytics: Tracking page view -', url);
  window.gtag('config', measurementId, {
    page_path: url
  });
};

// Track events
export const trackEvent = (
  action: string, 
  category?: string, 
  label?: string, 
  value?: number
) => {
  if (typeof window === 'undefined' || !window.gtag || !hasAnalyticsConsent()) {
    console.log('Google Analytics: Event not tracked -', {
      hasWindow: typeof window !== 'undefined',
      hasGtag: typeof window !== 'undefined' && !!window.gtag,
      hasConsent: hasAnalyticsConsent(),
      action,
      category,
      label
    });
    return;
  }
  
  console.log('Google Analytics: Tracking event -', { action, category, label, value });
  window.gtag('event', action, {
    event_category: category,
    event_label: label,
    value: value,
  });
};

// Re-initialize analytics when consent is granted
export const enableAnalytics = () => {
  initGA();
};

// Disable analytics and clear existing data
export const disableAnalytics = () => {
  if (typeof window !== 'undefined' && window.gtag) {
    const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID;
    if (measurementId) {
      window.gtag('config', measurementId, {
        'client_storage': 'none'
      });
    }
  }
};