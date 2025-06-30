import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { useLanguage } from '../contexts/LanguageContext';
import { enableAnalytics, disableAnalytics } from '../lib/analytics';

export const PrivacySettings: React.FC = () => {
  const [analyticsEnabled, setAnalyticsEnabled] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const { language } = useLanguage();

  const translations = {
    pt: {
      title: "Definições de Privacidade",
      analytics: "Cookies de Análise",
      analyticsDesc: "Permitem-nos compreender como os visitantes interagem com o site",
      necessary: "Cookies Necessários",
      necessaryDesc: "Essenciais para o funcionamento básico do site",
      save: "Guardar Alterações",
      updated: "Preferências atualizadas com sucesso"
    },
    en: {
      title: "Privacy Settings",
      analytics: "Analytics Cookies",
      analyticsDesc: "Help us understand how visitors interact with the website",
      necessary: "Necessary Cookies",
      necessaryDesc: "Essential for basic website functionality",
      save: "Save Changes",
      updated: "Preferences updated successfully"
    }
  };

  const t = translations[language] || translations.en;

  useEffect(() => {
    const consent = localStorage.getItem('ga-consent');
    setAnalyticsEnabled(consent === 'true');
    
    // Show settings if user has made a choice before
    setShowSettings(consent !== null);
  }, []);

  const handleAnalyticsToggle = (enabled: boolean) => {
    setAnalyticsEnabled(enabled);
  };

  const handleSave = () => {
    localStorage.setItem('ga-consent', analyticsEnabled ? 'true' : 'false');
    localStorage.setItem('ga-consent-timestamp', Date.now().toString());
    
    if (analyticsEnabled) {
      enableAnalytics();
    } else {
      disableAnalytics();
    }
    
    alert(t.updated);
  };

  if (!showSettings) return null;

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">{t.title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between p-3 border rounded-lg">
          <div className="flex-1">
            <h4 className="font-medium text-sm">{t.necessary}</h4>
            <p className="text-xs text-gray-600 mt-1">{t.necessaryDesc}</p>
          </div>
          <Switch checked disabled className="ml-3" />
        </div>
        
        <div className="flex items-center justify-between p-3 border rounded-lg">
          <div className="flex-1">
            <h4 className="font-medium text-sm">{t.analytics}</h4>
            <p className="text-xs text-gray-600 mt-1">{t.analyticsDesc}</p>
          </div>
          <Switch 
            checked={analyticsEnabled}
            onCheckedChange={handleAnalyticsToggle}
            className="ml-3"
          />
        </div>
        
        <Button 
          onClick={handleSave}
          className="w-full bg-[#ffbc12] hover:bg-[#e6a810] text-black font-medium"
        >
          {t.save}
        </Button>
      </CardContent>
    </Card>
  );
};