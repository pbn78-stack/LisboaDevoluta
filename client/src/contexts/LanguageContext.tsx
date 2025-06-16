
import React, { createContext, useContext, useState, ReactNode } from 'react';

type Language = 'pt' | 'en';

interface Translations {
  // Header and Navigation
  adminPortal: string;
  
  // Home Page
  projectTitle: string;
  projectSubtitle: string;
  contributeButton: string;
  ourData: string;
  totalBuildings: string;
  totalResidents: string;
  co2Saved: string;
  
  // Project Description
  carouselCaptions: {
    common: string;
    beautiful: string;
    businesses: string;
    walls: string;
    empty: string;
  };
  
  // Importance Section
  whyImportant: string;
  importanceText1: string;
  importanceText2: string;
  
  // Contact Section
  contactUs: string;
  followUs: string;
  followInstagram: string;
  
  // Building Modal
  address: string;
  addedOn: string;
  comments: string;
  reportBuilding: string;
  reportReason: string;
  submitReport: string;
  cancel: string;
  
  // Admin Page
  pendingAdditions: string;
  reportedBuildings: string;
  additions: string;
  reports: string;
  numberOfResidents: string;
  co2SavedTons: string;
  approve: string;
  delete: string;
  resolve: string;
  originalComments: string;
  
  // Success Modal
  successTitle: string;
  successMessage: string;
  successButton: string;
  
  // Building Submission
  markLocation: string;
  uploadPhotos: string;
  submitBuilding: string;
  dragPhotos: string;
  selectPhotos: string;
  addComments: string;
  submit: string;
  back: string;
  next: string;
  
  // Form Labels
  enterComments: string;
  enterResidents: string;
  enterCo2: string;
  
  // Common
  loading: string;
  noData: string;
}

const translations: Record<Language, Translations> = {
  pt: {
    // Header and Navigation
    adminPortal: 'PORTAL ADMIN',
    
    // Home Page
    projectTitle: 'LISBOA DEVOLVIDA',
    projectSubtitle: 'Mapeamento de edifícios devolutos em Lisboa',
    contributeButton: 'CONTRIBUIR',
    ourData: 'Os nossos dados',
    totalBuildings: 'Total de edifícios',
    totalResidents: 'Total de residentes',
    co2Saved: 'CO₂ poupado',
    
    // Project Description
    carouselCaptions: {
      common: 'ALGUNS SÃO COMUNS',
      beautiful: 'ALGUNS SÃO BONITOS',
      businesses: 'ALGUNS ERAM NEGÓCIOS',
      walls: 'ALGUNS SÃO APENAS PAREDES',
      empty: 'TODOS ESTÃO VAZIOS'
    },
    
    // Importance Section
    whyImportant: 'Por que é que este projeto é importante?',
    importanceText1: 'Este projeto visa mapear todos os edifícios devolutos na cidade de Lisboa, estimar quantas pessoas poderiam viver neles e quanto CO₂ poderia ser poupado através da restauração. Todos os dados serão tornados públicos para apoiar ações de municípios e organizações.',
    importanceText2: 'Hoje, o município não tem uma imagem clara do problema e em vez disso promove construção em massa nos subúrbios—destruindo ecossistemas, aumentando riscos de inundação e oferecendo habitação cara que não serve os cidadãos comuns.',
    
    // Contact Section
    contactUs: 'CONTACTE-NOS',
    followUs: 'SIGA-NOS',
    followInstagram: 'Siga-nos no Instagram',
    
    // Building Modal
    address: 'Morada',
    addedOn: 'Adicionado em',
    comments: 'Comentários',
    reportBuilding: 'Reportar Edifício',
    reportReason: 'Motivo do relatório',
    submitReport: 'Enviar Relatório',
    cancel: 'Cancelar',
    
    // Admin Page
    pendingAdditions: 'Adições Pendentes',
    reportedBuildings: 'Edifícios Reportados',
    additions: 'Adições',
    reports: 'Relatórios',
    numberOfResidents: 'Número de Residentes',
    co2SavedTons: 'CO₂ Poupado (t)',
    approve: 'Aprovar',
    delete: 'Eliminar',
    resolve: 'Resolver',
    originalComments: 'Comentários Originais',
    
    // Success Modal
    successTitle: 'Está a ajudar a melhorar Lisboa, obrigado!',
    successMessage: 'A sua submissão será revista e adicionada ao mapa em breve.',
    successButton: 'Continuar a explorar',
    
    // Building Submission
    markLocation: 'Marcar Localização',
    uploadPhotos: 'Carregar Fotos',
    submitBuilding: 'Enviar Edifício',
    dragPhotos: 'Arraste fotos aqui ou',
    selectPhotos: 'selecione ficheiros',
    addComments: 'Adicionar comentários (opcional)',
    submit: 'Enviar',
    back: 'Voltar',
    next: 'Seguinte',
    
    // Form Labels
    enterComments: 'Insira comentários estimados',
    enterResidents: 'Insira residentes estimados',
    enterCo2: 'Insira CO₂ poupado em toneladas',
    
    // Common
    loading: 'A carregar...',
    noData: 'Sem dados para mostrar'
  },
  en: {
    // Header and Navigation
    adminPortal: 'ADMIN PORTAL',
    
    // Home Page
    projectTitle: 'LISBON RETURNED',
    projectSubtitle: 'Mapping derelict buildings in Lisbon',
    contributeButton: 'CONTRIBUTE',
    ourData: 'Our data',
    totalBuildings: 'Total buildings',
    totalResidents: 'Total residents',
    co2Saved: 'CO₂ saved',
    
    // Project Description
    carouselCaptions: {
      common: 'SOME ARE COMMON',
      beautiful: 'SOME ARE BEAUTIFUL',
      businesses: 'SOME WERE BUSINESSES',
      walls: 'SOME ARE JUST WALLS',
      empty: 'ALL ARE EMPTY'
    },
    
    // Importance Section
    whyImportant: 'Why is this project important?',
    importanceText1: 'This project aims at mapping all dilapidated buildings in Lisbon city, estimate how many people could live in them, and how much CO₂ could be saved through restoration. All data will be made public to support actions by municipalities and organizations.',
    importanceText2: 'Today, the municipality lacks a clear picture of the problem and instead promotes mass construction on the outskirts—destroying ecosystems, increasing flood risks, and offering high-priced housing that doesn\'t serve average citizens.',
    
    // Contact Section
    contactUs: 'CONTACT US',
    followUs: 'FOLLOW US',
    followInstagram: 'Follow us on Instagram',
    
    // Building Modal
    address: 'Address',
    addedOn: 'Added on',
    comments: 'Comments',
    reportBuilding: 'Report Building',
    reportReason: 'Report reason',
    submitReport: 'Submit Report',
    cancel: 'Cancel',
    
    // Admin Page
    pendingAdditions: 'Pending Additions',
    reportedBuildings: 'Reported Buildings',
    additions: 'Additions',
    reports: 'Reports',
    numberOfResidents: 'Number of Residents',
    co2SavedTons: 'CO₂ Saved (t)',
    approve: 'Approve',
    delete: 'Delete',
    resolve: 'Resolve',
    originalComments: 'Original Comments',
    
    // Success Modal
    successTitle: 'You are helping to improve Lisbon, thank you!',
    successMessage: 'Your submission will be reviewed and added to the map shortly.',
    successButton: 'Continue exploring',
    
    // Building Submission
    markLocation: 'Mark Location',
    uploadPhotos: 'Upload Photos',
    submitBuilding: 'Submit Building',
    dragPhotos: 'Drag photos here or',
    selectPhotos: 'select files',
    addComments: 'Add comments (optional)',
    submit: 'Submit',
    back: 'Back',
    next: 'Next',
    
    // Form Labels
    enterComments: 'Enter estimated comments',
    enterResidents: 'Enter estimated residents',
    enterCo2: 'Enter CO₂ saved in tons',
    
    // Common
    loading: 'Loading...',
    noData: 'No data to show'
  }
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Translations;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('pt');
  
  const value = {
    language,
    setLanguage,
    t: translations[language]
  };
  
  return (
    <LanguageContext.Provider value={value}>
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
