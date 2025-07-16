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
    'home.title': 'Mapeamento dos edifícios devolutos',
    'home.subtitle': 'Descubra e documente edifícios na sua área',
    'home.importance.text': 'Enquanto as rendas sobem, há milhares de edifícios devolutos a cair em Lisboa.',
    'home.importance.highlight': 'Vamos mapeá-los para impulsionar a mudança!',

    // Carousel captions
    'carousel.some.common': 'ALGUNS SÃO BANAIS',
    'carousel.some.beautiful': 'ALGUNS SÃO BELOS',
    'carousel.some.businesses': 'ALGUNS ERAM NEGÓCIOS',
    'carousel.some.walls': 'ALGUNS SÃO SÓ PAREDES',
    'carousel.all.empty': 'TODOS ESTÃO VAZIOS',

    // Data section
    'data.our.title': 'Os dados que recolhemos',
    'data.marked_buildings': 'edifícios marcados',
    'data.potential_residents': 'potenciais residentes',
    'data.saved_co2': 'de CO2 poupado',
    'data.methodology': 'Metodologia',
    'data.tooltip.buildings.title': 'Utilizadores marcaram {count} edifícios',
    'data.tooltip.buildings.text': 'Cada edifício marcado precisa ser verificado pela nossa equipa para garantir a precisão dos dados.',
    'data.tooltip.buildings.dismiss': 'Ok, entendi!',
    'data.tooltip.residents.title': 'Moradores estimados',
    'data.tooltip.residents.text': '{count} residentes poderiam viver nestes edifícios. Calculamos este número aproximando o tamanho médio dos agregados familiares e o número de apartamentos em cada edifício, com base em médias locais e dados de edifícios próximos.',
    'data.tooltip.residents.dismiss': 'Ok, entendi!',
    'data.tooltip.co2.title': 'Porque a reabilitação poupa CO₂',
    'data.tooltip.co2.text': 'Reabilitar edifícios, em vez de construir novos, pode poupar milhares de toneladas de CO₂ ao reutilizar materiais e infraestruturas. Isso evita emissões da construção nova e reduz a necessidade de estradas e redes adicionais. As estimativas baseiam-se no estado de cada edifício.',
    'data.tooltip.co2.dismiss': 'Ok, entendi!',

    // Ruin criteria section
    'ruin.criteria.title': 'O que pode ser considerado um edifício devoluto?',
    'ruin.criteria.boarded': 'Janelas e portas tapadas',
    'ruin.criteria.no.warning': 'Sem aviso de construção',
    'ruin.criteria.one.wall': 'Às vezes apenas uma parede de pé',
    'ruin.criteria.no.residents': 'Sem residentes',

    // Contact section
    'contact.title': 'CONTACTE-NOS',
    'contact.email': 'lisboadevolutainfo@gmail.com',

    // Social section
    'social.instagram': 'Siga-nos no Instagram',

    // Partners section
    'partners.title': 'Os nossos parceiros',
    'partners.subtitle': 'Organizações que apoiam a nossa missão',
    'partners.just.change': 'JUST A CHANGE',

    // Contribute button
    'contribute.button': 'ADICIONA UM EDIFÍCIO',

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
    'photo.submit': 'SUBMETER EDIFÍCIO',

    // Mark location page
    'location.title': 'MARCAR LOCALIZAÇÃO',
    'location.help': 'Mova o mapa para posicionar o pin na localização exata do edifício',
    'location.selected': 'Localização selecionada',
    'location.continue': 'CONFIRMAR LOCALIZAÇÃO',
    'location.existing.buildings': 'Edifícios existentes já submetidos',

    // MapSection (Why is this project important)
    'map.importance.title': 'Porque é importante este projeto?',
    'map.importance.para1': 'Lisboa Devoluta <strong>mapeia edifícios abandonados e em decadência</strong> na Área Metropolitana de Lisboa.',
    'map.importance.para2': 'Porquê? Porque acreditamos que a verdadeira escala deste problema ainda é invisível — <strong>e isso precisa de mudar</strong>.',
    'map.importance.para3': 'Ao recolher e publicar estes dados, <strong>pretendemos mostrar a cidadãos, municípios e decisores políticos</strong> quantos edifícios estão a ser perdidos por negligência — e quantas <strong>pessoas poderiam viver neles</strong>.',
    'map.importance.para4': '<strong>O nosso objetivo final</strong> é ajudar a <strong>moldar políticas urbanas e processos preventivos</strong> que impeçam os edifícios de chegar ao ponto de abandono — <strong>mantendo-os habitáveis, habitados e parte de uma Lisboa mais acessível e inclusiva</strong>.',
    'map.importance.para5': '<strong>A sua contribuição ajuda</strong> a transformar visibilidade em ação. Vamos parar de esconder esta crise à vista de todos!',

    // Building Modal
    'modal.building.address': 'Morada',
    'modal.building.added.on': 'Adicionado em',
    'modal.building.comments': 'Comentários',
    'modal.building.no.photos': 'Sem fotos disponíveis',
    'modal.building.report': 'Denunciar',
    'modal.building.got.it': 'Entendi',
    'modal.report.title': 'Denunciar Devoluta',
    'modal.report.reason': 'Motivo da denúncia',
    'modal.report.placeholder': 'Por favor descreva por que está a denunciar esta devoluta...',
    'modal.report.cancel': 'Cancelar',
    'modal.report.submit': 'Submeter Denúncia',
    'modal.report.submitting': 'A submeter...',
    'modal.report.success': 'Denúncia submetida com sucesso. Obrigado pelo seu feedback.',
    'modal.report.error.reason': 'Por favor introduza um motivo para denunciar esta devoluta.',
    'modal.report.error.failed': 'Falha ao submeter denúncia. Tente novamente.',
    'modal.report.error.general': 'Ocorreu um erro ao submeter a denúncia.',

    // Success Modal
    'success.title': 'Está a ajudar a melhorar Lisboa, obrigado!',
    'success.review': 'A nossa equipa irá rever a sua submissão e adicioná-la ao mapa assim que verificada.',
    'success.stay.updated': 'Mantenha-se atualizado com o nosso progresso:',
    'success.instagram': 'Siga-nos no Instagram',

    // Accordion sections
    'accordion.co2.title': 'Como se poupa CO2 ao reconstruir?',
    'accordion.co2.content': 'A reconstrução <strong>poupa muito CO2</strong> comparado com nova construção. <strong>Reutilizar infraestruturas existentes</strong> (estradas, canalização, sistemas elétricos) e <strong>materiais de construção</strong> elimina processos intensivos em carbono como a mineração e produção de cimento. As poupanças variam entre <strong>toneladas a centenas de toneladas</strong> por edifício. Além disso, localizações no centro da cidade <strong>reduzem emissões de deslocação</strong> graças aos melhores transportes públicos versus subúrbios distantes.',
    'accordion.regeneration.title': 'Regeneração: o elo perdido',
    'accordion.regeneration.content': '<strong>A rica história de Lisboa</strong> vem com <strong>edifícios envelhecidos</strong>. Sem processos de regeneração adequados, a nossa <strong>cidade torna-se em ruínas</strong>. Os edifícios passam por múltiplas fases antes de se tornarem ruínas - em cada etapa, <strong>incentivos direcionados poderiam ajudar</strong> os proprietários a manter ou reconstruir os edifícios. A situação atual prova que <strong>a regeneração está a falhar</strong>, e mais edifícios vão-se desmoronar anualmente <strong>sem intervenção</strong>. Esta diminuição da oferta habitacional <strong>aumenta as rendas e empurra os residentes para subúrbios caros</strong> com viagens mais longas até ao centro da cidade.',
    'accordion.floods.title': 'Cheias e ecossistemas em desaparecimento',
    'accordion.floods.content': '<strong>Sem regenerar edifícios envelhecidos</strong>, Lisboa expande-se para a periferia a 15-20km de distância, <strong>cobrindo planícies de inundação naturais</strong>. Isto força a água da chuva para os esgotos da cidade, que não foram projetados para este volume - <strong>causando inundações urbanas</strong>. Pavimentar habitats naturais <strong>destrói a biodiversidade</strong> e <strong>elimina serviços de ecossistema</strong> como controlo de inundações e purificação da água. <strong>Reconstruir</strong> edifícios da cidade <strong>preserva estas áreas naturais críticas</strong> que regulam o fluxo de água e apoiam a vida selvagem ao redor de Lisboa.',
    'accordion.data.title': 'Como aceder aos nossos dados?',
    'accordion.data.content': '<strong>Os nossos dados são publicamente acessíveis</strong>, mas estamos preocupados com o potencial uso indevido por promotores especulativos que poderiam piorar a situação habitacional. <strong>Organizações genuinamente comprometidas em resolver esta crise</strong> podem solicitar acesso aos dados contactando-nos em <strong>lisboadevolutainfo@gmail.com</strong>. Prioritizamos parcerias que se alinham com a nossa missão de revitalizar edifícios abandonados.',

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
    'data.marked_buildings': 'marked buildings',
    'data.potential_residents': 'potential residents',
    'data.saved_co2': 'of saved CO2',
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
    'contact.email': 'lisboadevolutainfo@gmail.com',

    // Social section
    'social.instagram': 'Follow us on Instagram',

    // Partners section
    'partners.title': 'Our partners',
    'partners.subtitle': 'Organizations supporting our mission',
    'partners.just.change': 'JUST A CHANGE',

    // Contribute button
    'contribute.button': 'MARK A RUIN',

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
    'location.existing.buildings': 'Existing buildings already submitted',

    // MapSection (Why is this project important)
    'map.importance.title': 'The purpose of this project',
    'map.importance.para1': 'Lisboa Devoluta <strong>maps abandoned and decaying buildings across</strong> the Lisbon Metropolitan Area.',
    'map.importance.para2': 'Why? Because we believe the true scale of this problem is still invisible — <strong>and that needs to change</strong>.',
    'map.importance.para3': 'By collecting and publishing this data, <strong>we aim to show citizens, municipalities, and policymakers</strong> just how many buildings are being lost to neglect — and how many <strong>people could live in them</strong>.',
    'map.importance.para4': '<strong>Our ultimate goal</strong> is to help <strong>shape urban policies and preventive processes</strong> that stop buildings from reaching the point of abandonment in the first place — <strong>keeping them habitable, lived-in, and part of a more affordable and inclusive Lisbon</strong>.',
    'map.importance.para5': '<strong>Your contribution helps</strong> turn visibility into action. Let\'s stop hiding this crisis in plain sight!',

    // Building Modal
    'modal.building.address': 'Address',
    'modal.building.added.on': 'Added on',
    'modal.building.comments': 'Comments',
    'modal.building.no.photos': 'No photos available',
    'modal.building.report': 'Report',
    'modal.building.got.it': 'Got it',
    'modal.report.title': 'Report Building',
    'modal.report.reason': 'Reason for reporting',
    'modal.report.placeholder': 'Please describe why you\'re reporting this building...',
    'modal.report.cancel': 'Cancel',
    'modal.report.submit': 'Submit Report',
    'modal.report.submitting': 'Submitting...',
    'modal.report.success': 'Report submitted successfully. Thank you for your feedback.',
    'modal.report.error.reason': 'Please enter a reason for reporting this building.',
    'modal.report.error.failed': 'Failed to submit report. Please try again.',
    'modal.report.error.general': 'An error occurred while submitting the report.',

    // Success Modal
    'success.title': 'You are helping to improve Lisbon, thank you!',
    'success.review': 'Our project team will review your submission and add it to the map once verified.',
    'success.stay.updated': 'Stay updated with our progress:',
    'success.instagram': 'Follow us on Instagram',

    // Accordion sections
    'accordion.co2.title': 'How reconstructing saves CO2?',
    'accordion.co2.content': 'Reconstructing <strong>saves massive CO2</strong> compared to new construction. <strong>Reusing existing infrastructure</strong> (roads, pipes, electrical systems) and <strong>building materials</strong> eliminates carbon-heavy processes like mining and cement production. Savings range from <strong>tons to hundreds of tons</strong> per building. Plus, city center locations <strong>reduce commuting emissions</strong> thanks to better public transport versus distant suburbs.',
    'accordion.regeneration.title': 'Regeneration: the missing link',
    'accordion.regeneration.content': '<strong>Lisbon\'s rich history</strong> comes with <strong>aging buildings</strong>. Without proper regeneration processes, our <strong>city becomes ruins</strong>. Buildings pass through multiple phases before becoming ruins - at each stage, <strong>targeted incentives could help</strong> owners maintain or rebuild. Current situation prove <strong>regeneration is failing</strong>, and more buildings will crumble yearly <strong>without intervention</strong>. This shrinking housing supply <strong>drives up rents and pushes residents toward expensive suburbs</strong> with longer commutes.',
    'accordion.floods.title': 'Floods and vanishing ecosystems',
    'accordion.floods.content': '<strong>Without regenerating aging buildings</strong>, Lisbon expands to outskirts 15-20km away, <strong>covering natural flood plains</strong>. This forces rainwater into city sewers that weren\'t designed for this volume - <strong>causing urban flooding</strong>. Paving over natural habitats <strong>destroys biodiversity</strong> and <strong>eliminates ecosystem</strong> services like flood control and water purification. <strong>Reconstructing</strong> city buildings <strong>preserves these critical natural areas</strong> that regulate water flow and support wildlife around Lisbon.',
    'accordion.data.title': 'How to get to our data?',
    'accordion.data.content': '<strong>Our data is publicly accessible</strong>, but we\'re concerned about potential misuse by speculative developers that could worsen the housing situation. <strong>Organizations genuinely committed to solving this crisis</strong> can request access by contacting us at <strong>lisboadevolutainfo@gmail.com</strong>. We prioritize partnerships that align with our mission to revitalize abandoned buildings.',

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