import React, { createContext, useContext, useState, useEffect } from 'react';

export type Language = 'pt' | 'en';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Translation keys - you'll provide the Portuguese translations
const translations: Record<Language, Record<string, string>> = {
  pt: {
    // Navigation and common
    'nav.home': 'Início',
    'nav.contribute': 'Contribuir',
    'nav.admin': 'Admin',
    'button.back': 'Voltar',
    'button.submit': 'Submeter',
    'button.save': 'Guardar',
    'button.delete': 'Eliminar',
    'button.approve': 'Aprovar',
    'button.reject': 'Rejeitar',
    'button.cancel': 'Cancelar',
    'loading': 'A carregar...',
    
    // Home page
    'home.title': 'Mapeamento das devolutas',
    'home.subtitle': 'Descubra e documente edifícios na sua área',
    'home.importance.text': 'Embora as rendas continuem a subir, existem milhares de edifícios vazios a desmoronar-se por toda a cidade de Lisboa.',
    'home.importance.highlight': 'Vamos mapeá-los para impulsionar a mudança!',
    
    // Carousel captions
    'carousel.some.common': 'ALGUNS SÃO COMUNS',
    'carousel.some.beautiful': 'ALGUNS SÃO BONITOS',
    'carousel.some.businesses': 'ALGUNS ERAM NEGÓCIOS',
    'carousel.some.walls': 'ALGUNS SÃO APENAS PAREDES',
    'carousel.all.empty': 'TODOS ESTÃO VAZIOS',
    
    // Data section
    'data.our.title': 'Os nossos dados',
    'data.marked.buildings': 'edifícios marcados',
    'data.potential.residents': 'residentes potenciais',
    'data.saved.co2': 'de CO2 poupado',
    'data.methodology': 'Metodologia',
    'data.tooltip.buildings.title': 'Utilizadores marcaram {count} edifícios',
    'data.tooltip.buildings.text': 'Cada edifício marcado requer verificação da nossa equipa do projeto para garantir dados precisos.',
    'data.tooltip.buildings.dismiss': 'Ok, entendi!',
    'data.tooltip.residents.title': 'Residentes Estimados',
    'data.tooltip.residents.text': '{count} residentes poderiam estar a viver nestes edifícios. Calculamos aproximando o tamanho das famílias e o número de apartamentos em cada edifício, usando médias locais e dados de edifícios próximos.',
    'data.tooltip.residents.dismiss': 'Ok, entendi!',
    'data.tooltip.co2.title': 'Porque é que a Restauração Poupa CO₂',
    'data.tooltip.co2.text': 'Restaurar edifícios, em vez de construir novos, pode poupar milhares de toneladas de CO₂ ao reutilizar materiais e infraestruturas. O total mostrado é a soma das poupanças de CO₂ estimadas pela nossa equipa de administração para cada edifício aprovado com base na sua condição e potencial de restauração.',
    'data.tooltip.co2.dismiss': 'Ok, entendi!',
    
    // Ruin criteria section
    'ruin.criteria.title': 'O que pode ser considerado uma devoluta?',
    'ruin.criteria.boarded': 'Janelas e portas tapadas',
    'ruin.criteria.no.warning': 'Sem aviso de construção',
    'ruin.criteria.one.wall': 'Às vezes apenas uma parede de pé',
    'ruin.criteria.no.residents': 'Sem residentes',
    
    // Contact section
    'contact.title': 'CONTACTE-NOS',
    'contact.email': 'info@lisboadevoluta.org',
    
    // Social section
    'social.instagram': 'Siga-nos no Instagram',
    
    // Partners section
    'partners.title': 'Os nossos parceiros',
    'partners.subtitle': 'Organizações que apoiam a nossa missão',
    'partners.just.change': 'JUST A CHANGE',
    
    // Contribute button
    'contribute.button': 'CONTRIBUIR DEVOLUTA',
    
    // Submit building page
    'submit.title': 'ADICIONA UMA DEVOLUTA',
    'submit.address': 'Morada',
    'submit.address.placeholder': 'Introduza a morada da devoluta',
    'submit.location': 'Localização',
    'submit.location.help': 'Toque para selecionar a localização',
    'submit.location.selected': 'Localização selecionada',
    'submit.comments': 'Comentários',
    'submit.comments.placeholder': 'Descreva a condição da devoluta, história ou outros detalhes relevantes',
    'submit.button': 'ADICIONA UMA DEVOLUTA',
    'submit.submitting': 'A submeter...',
    'submit.success': 'Devoluta submetida com sucesso! Será revista por um administrador.',
    'submit.error': 'Falha ao submeter devoluta. Tente novamente.',
    
    // Admin page
    'admin.title': 'PORTAL ADMIN',
    'admin.additions': 'Adições',
    'admin.reports': 'Relatórios',
    'admin.pending.additions': 'Adições Pendentes',
    'admin.pending.reports': 'Relatórios Pendentes',
    'admin.no.additions': 'Nenhuma adição pendente para rever',
    'admin.no.reports': 'Nenhum relatório para rever',
    'admin.address': 'Morada',
    'admin.added.on': 'Adicionado em',
    'admin.comments': 'Comentários',
    'admin.original.comments': 'Comentários Originais',
    'admin.residents': 'Nº de Residentes',
    'admin.co2.saved': 'CO2 Poupado (toneladas)',
    'admin.building.approved': 'Edifício aprovado com sucesso!',
    'admin.building.deleted': 'Edifício eliminado com sucesso!',
    'admin.approve.error': 'Falha ao aprovar edifício. Tente novamente.',
    'admin.delete.error': 'Falha ao eliminar edifício. Tente novamente.',
    
    // Photo upload page
    'photo.title': 'ADICIONAR FOTOS',
    'photo.upload': 'Carregue fotos para documentar este edifício',
    'photo.photos': 'Fotos',
    'photo.take': 'Tirar uma foto',
    'photo.gallery': 'Adicionar da galeria',
    'photo.comments': 'Comentários',
    'photo.comments.placeholder': 'Adicione comentários sobre o edifício...',
    'photo.upload.required': 'CARREGUE PELO MENOS UMA FOTO',
    'photo.uploading': 'A CARREGAR...',
    'photo.submit': 'SUBMETER DEVOLUTA',
    
    // Mark location page
    'location.title': 'MARCAR LOCALIZAÇÃO',
    'location.help': 'Mova o mapa para posicionar o pin na localização exata do edifício',
    'location.selected': 'Localização selecionada',
    'location.continue': 'CONFIRMAR LOCALIZAÇÃO',
    
    // Error messages
    'error.general': 'Ocorreu um erro. Tente novamente.',
    'error.network': 'Erro de rede. Verifique a sua ligação.',
    'error.not.found': 'Página não encontrada',
  },
  en: {
    // Navigation and common
    'nav.home': 'Home',
    'nav.contribute': 'Contribute',
    'nav.admin': 'Admin',
    'button.back': 'Back',
    'button.submit': 'Submit',
    'button.save': 'Save',
    'button.delete': 'Delete',
    'button.approve': 'Approve',
    'button.reject': 'Reject',
    'button.cancel': 'Cancel',
    'loading': 'Loading...',
    
    // Home page
    'home.title': 'Building Mapping',
    'home.subtitle': 'Discover and document buildings in your area',
    'home.importance.text': 'While rents keep rising, there are thousands of crumbling empty buildings across Lisbon city.',
    'home.importance.highlight': 'Let\'s map them to drive the change!',
    
    // Carousel captions
    'carousel.some.common': 'SOME ARE COMMON',
    'carousel.some.beautiful': 'SOME ARE BEAUTIFUL',
    'carousel.some.businesses': 'SOME WERE BUSINESSES',
    'carousel.some.walls': 'SOME ARE JUST WALLS',
    'carousel.all.empty': 'ALL ARE EMPTY',
    
    // Data section
    'data.our.title': 'Our data',
    'data.marked.buildings': 'marked buildings',
    'data.potential.residents': 'potential residents',
    'data.saved.co2': 'of saved CO2',
    'data.methodology': 'Methodology',
    'data.tooltip.buildings.title': 'Users marked {count} buildings',
    'data.tooltip.buildings.text': 'Each marked building requires verification by our project team to ensure accurate data.',
    'data.tooltip.buildings.dismiss': 'Okay, got it!',
    'data.tooltip.residents.title': 'Estimated Residents',
    'data.tooltip.residents.text': '{count} residents could be living in these buildings. We calculate it by approximating household size and the number of apartments in each building, using local averages and data from nearby buildings.',
    'data.tooltip.residents.dismiss': 'Okay, got it!',
    'data.tooltip.co2.title': 'Why Restoration Saves CO₂',
    'data.tooltip.co2.text': 'Restoring buildings, instead constructing new ones, can save thousands of tons of CO₂ by reusing materials and infrastructure. The total shown is the sum of CO₂ savings estimated by our admin team for each approved building based on its condition and restoration potential.',
    'data.tooltip.co2.dismiss': 'Okay, got it!',
    
    // Ruin criteria section
    'ruin.criteria.title': 'What can be considered a ruin?',
    'ruin.criteria.boarded': 'Boarded windows and doors',
    'ruin.criteria.no.warning': 'No construction warning',
    'ruin.criteria.one.wall': 'Sometimes just one wall standing',
    'ruin.criteria.no.residents': 'No residents',
    
    // Contact section
    'contact.title': 'CONTACT US',
    'contact.email': 'info@lisboadevoluta.org',
    
    // Social section
    'social.instagram': 'Follow us on Instagram',
    
    // Partners section
    'partners.title': 'Our partners',
    'partners.subtitle': 'Organizations supporting our mission',
    'partners.just.change': 'JUST A CHANGE',
    
    // Contribute button
    'contribute.button': 'CONTRIBUTE RUIN',
    
    // Submit building page
    'submit.title': 'SUBMIT BUILDING',
    'submit.address': 'Address',
    'submit.address.placeholder': 'Enter building address',
    'submit.location': 'Location',
    'submit.location.help': 'Tap to select location',
    'submit.location.selected': 'Location selected',
    'submit.comments': 'Comments',
    'submit.comments.placeholder': 'Describe the building condition, history, or other relevant details',
    'submit.button': 'Submit Building',
    'submit.submitting': 'Submitting...',
    'submit.success': 'Building submitted successfully! It will be reviewed by an admin.',
    'submit.error': 'Failed to submit building. Please try again.',
    
    // Admin page
    'admin.title': 'ADMIN PORTAL',
    'admin.additions': 'Additions',
    'admin.reports': 'Reports',
    'admin.pending.additions': 'Pending Additions',
    'admin.pending.reports': 'Pending Reports',
    'admin.no.additions': 'No pending additions to review',
    'admin.no.reports': 'No reports to review',
    'admin.address': 'Address',
    'admin.added.on': 'Added on',
    'admin.comments': 'Comments',
    'admin.original.comments': 'Original Comments',
    'admin.residents': 'Estimated Residents',
    'admin.co2.saved': 'CO2 Saved (tons)',
    'admin.building.approved': 'Building approved successfully!',
    'admin.building.deleted': 'Building deleted successfully!',
    'admin.approve.error': 'Failed to approve building. Please try again.',
    'admin.delete.error': 'Failed to delete building. Please try again.',
    
    // Photo upload page
    'photo.title': 'ADD PHOTOS',
    'photo.upload': 'Upload photos to document this building',
    'photo.photos': 'Photos',
    'photo.take': 'Take a photo',
    'photo.gallery': 'Add from gallery',
    'photo.comments': 'Comments',
    'photo.comments.placeholder': 'Add any comments about the building...',
    'photo.upload.required': 'UPLOAD AT LEAST ONE PHOTO',
    'photo.uploading': 'UPLOADING...',
    'photo.submit': 'SUBMIT RUIN',
    
    // Mark location page
    'location.title': 'MARK LOCATION',
    'location.help': 'Move the map to position the pin on the exact building location',
    'location.selected': 'Location selected',
    'location.continue': 'CONFIRM LOCATION',
    
    // Error messages
    'error.general': 'An error occurred. Please try again.',
    'error.network': 'Network error. Check your connection.',
    'error.not.found': 'Page not found',
  }
};

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>('pt'); // Default to Portuguese

  useEffect(() => {
    const savedLanguage = localStorage.getItem('language') as Language;
    if (savedLanguage && (savedLanguage === 'pt' || savedLanguage === 'en')) {
      setLanguageState(savedLanguage);
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('language', lang);
  };

  const t = (key: string): string => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};