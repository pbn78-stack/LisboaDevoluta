import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LanguageProvider } from "./contexts/LanguageContext";
import NotFound from "@/pages/not-found";
import { AutoLayout } from "./pages/AutoLayout";
import { MarkLocationPage } from "./pages/MarkLocationPage";
import { PhotoUploadPage } from "./pages/PhotoUploadPage";
import { SubmitBuildingPage } from "./pages/SubmitBuildingPage";
import { AdminPage } from "./pages/AdminPage";
import { useEffect, useState } from "react";
import { initGA, enableAnalytics, disableAnalytics } from "./lib/analytics";
import { useAnalytics } from "./hooks/use-analytics";
import { CookieConsentBanner } from "./components/CookieConsentBanner";

function Router() {
  // Track page views when routes change
  useAnalytics();
  
  return (
    <Switch>
      <Route path="/" component={AutoLayout} />
      <Route path="/contribute" component={SubmitBuildingPage} />
      <Route path="/mark-location" component={MarkLocationPage} />
      <Route path="/upload-photos" component={PhotoUploadPage} />
      <Route path="/admin" component={AdminPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [analyticsInitialized, setAnalyticsInitialized] = useState(false);

  // Handle consent changes
  const handleConsentChange = (hasConsent: boolean) => {
    if (hasConsent && !analyticsInitialized) {
      enableAnalytics();
      setAnalyticsInitialized(true);
    } else if (!hasConsent && analyticsInitialized) {
      disableAnalytics();
      setAnalyticsInitialized(false);
    }
  };

  // Initialize Google Analytics when app loads (only if consent exists)
  useEffect(() => {
    // Verify required environment variable is present
    if (!import.meta.env.VITE_GA_MEASUREMENT_ID) {
      console.warn('Missing required Google Analytics key: VITE_GA_MEASUREMENT_ID');
      return;
    }

    // Check if user has already given consent
    const consent = localStorage.getItem('ga-consent');
    if (consent === 'true') {
      initGA();
      setAnalyticsInitialized(true);
    }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <TooltipProvider>
          <Router />
          <Toaster />
          <CookieConsentBanner onConsentChange={handleConsentChange} />
        </TooltipProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}

export default App;