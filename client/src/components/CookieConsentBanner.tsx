import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { X, Settings } from "lucide-react";
import { useLanguage } from '../contexts/LanguageContext';

interface CookieConsentBannerProps {
  onConsentChange: (hasConsent: boolean) => void;
}

export const CookieConsentBanner: React.FC<CookieConsentBannerProps> = ({ onConsentChange }) => {
  const [showBanner, setShowBanner] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const { t } = useLanguage();

  const translations = {
    pt: {
      title: "Preferências de Cookies",
      description: "Utilizamos cookies e análises para melhorar a sua experiência no nosso site e compreender como os utilizadores interagem com a nossa plataforma.",
      analytics: "Cookies de Análise",
      analyticsDesc: "Estes cookies ajudam-nos a compreender como os visitantes interagem com o site, fornecendo informações sobre métricas como número de visitantes, taxa de rejeição, fonte de tráfego, etc.",
      necessary: "Cookies Necessários",
      necessaryDesc: "Estes cookies são essenciais para o funcionamento básico do site e estão sempre ativos.",
      acceptAll: "Aceitar Todos",
      acceptNecessary: "Apenas Necessários",
      saveSettings: "Guardar Preferências",
      settings: "Definições"
    },
    en: {
      title: "Cookie Preferences",
      description: "We use cookies and analytics to improve your experience on our site and understand how users interact with our platform.",
      analytics: "Analytics Cookies",
      analyticsDesc: "These cookies help us understand how visitors interact with the website by providing information about metrics like number of visitors, bounce rate, traffic source, etc.",
      necessary: "Necessary Cookies",
      necessaryDesc: "These cookies are essential for the basic functionality of the website and are always active.",
      acceptAll: "Accept All",
      acceptNecessary: "Necessary Only",
      saveSettings: "Save Preferences",
      settings: "Settings"
    }
  };

  const currentLang = translations[useLanguage().language] || translations.en;

  useEffect(() => {
    const consent = localStorage.getItem('ga-consent');
    if (consent === null) {
      setShowBanner(true);
    } else {
      onConsentChange(consent === 'true');
    }
  }, [onConsentChange]);

  const handleAcceptAll = () => {
    localStorage.setItem('ga-consent', 'true');
    localStorage.setItem('ga-consent-timestamp', Date.now().toString());
    onConsentChange(true);
    setShowBanner(false);
    setShowSettings(false);
  };

  const handleAcceptNecessary = () => {
    localStorage.setItem('ga-consent', 'false');
    localStorage.setItem('ga-consent-timestamp', Date.now().toString());
    onConsentChange(false);
    setShowBanner(false);
    setShowSettings(false);
  };

  const handleSaveSettings = () => {
    const analyticsEnabled = (document.getElementById('analytics-checkbox') as HTMLInputElement)?.checked;
    localStorage.setItem('ga-consent', analyticsEnabled ? 'true' : 'false');
    localStorage.setItem('ga-consent-timestamp', Date.now().toString());
    onConsentChange(analyticsEnabled || false);
    setShowBanner(false);
    setShowSettings(false);
  };

  if (!showBanner) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end justify-center p-4">
      <Card className="w-full max-w-lg bg-white border-2 border-gray-200 shadow-lg">
        <CardContent className="p-6">
          <div className="flex justify-between items-start mb-4">
            <h3 className="font-bold text-lg text-gray-900">
              {currentLang.title}
            </h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowBanner(false)}
              className="p-1 h-auto"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {!showSettings ? (
            <>
              <p className="text-sm text-gray-600 mb-6">
                {currentLang.description}
              </p>

              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  onClick={handleAcceptAll}
                  className="bg-[#ffbc12] hover:bg-[#e6a810] text-black font-medium"
                >
                  {currentLang.acceptAll}
                </Button>
                <Button
                  onClick={handleAcceptNecessary}
                  variant="outline"
                  className="border-gray-300"
                >
                  {currentLang.acceptNecessary}
                </Button>
                <Button
                  onClick={() => setShowSettings(true)}
                  variant="outline"
                  className="border-gray-300 flex items-center gap-2"
                >
                  <Settings className="h-4 w-4" />
                  {currentLang.settings}
                </Button>
              </div>
            </>
          ) : (
            <>
              <div className="space-y-4 mb-6">
                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-gray-900">{currentLang.necessary}</h4>
                    <input
                      type="checkbox"
                      checked
                      disabled
                      className="rounded border-gray-300"
                    />
                  </div>
                  <p className="text-sm text-gray-600">{currentLang.necessaryDesc}</p>
                </div>

                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-gray-900">{currentLang.analytics}</h4>
                    <input
                      id="analytics-checkbox"
                      type="checkbox"
                      defaultChecked
                      className="rounded border-gray-300"
                    />
                  </div>
                  <p className="text-sm text-gray-600">{currentLang.analyticsDesc}</p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  onClick={handleSaveSettings}
                  className="bg-[#ffbc12] hover:bg-[#e6a810] text-black font-medium"
                >
                  {currentLang.saveSettings}
                </Button>
                <Button
                  onClick={() => setShowSettings(false)}
                  variant="outline"
                  className="border-gray-300"
                >
                  Back
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
};