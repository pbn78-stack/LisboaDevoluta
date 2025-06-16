import React from 'react';
import { Button } from "@/components/ui/button";
import { useLanguage, Language } from '../contexts/LanguageContext';
import { Globe } from 'lucide-react';

export const LanguageSwitcher: React.FC = () => {
  const { language, setLanguage } = useLanguage();

  const toggleLanguage = () => {
    setLanguage(language === 'pt' ? 'en' : 'pt');
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={toggleLanguage}
      className="flex items-center gap-2 p-2 text-black hover:bg-white/20"
    >
      <Globe className="h-4 w-4" />
      <span className="text-sm font-semibold">
        {language === 'pt' ? 'PT' : 'EN'}
      </span>
    </Button>
  );
};