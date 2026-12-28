export type BlogCategoryKey = 'todas' | 'saude-adulto' | 'saude-mulher' | 'saude-crianca' | 'saude-idoso' | 'prevencao' | 'ouvido';

export interface ArticleData {
  id: string;
  categoryKey: BlogCategoryKey;
  category: string;
  badgeOverlay: string;
  title: string;
  alt: string;
  summary: string;
  readTime: string;
  ctaBookText: string;
  ctaBookUrl: string;
  serviceKey: string;
  servicePrompt: string;
  fullHtml: string;
}

export interface FeaturedHighlight {
  id: string;
  indexLabel: string;
  badge: string;
  title: string;
  desc: string;
  category: string;
  modalTitle: string;
  serviceKey: string;
  servicePrompt: string;
  fullHtml: string;
  whatsappCta: string;
  whatsappText: string;
  isPrimary?: boolean;
  procedureHighlight?: boolean;
}

export interface ServiceItem {
  id: string;
  indexLabel: string;
  tag: string;
  title: string;
  desc: string;
  isFeatured?: boolean;
  landingUrl?: string;
}

export interface PillarItem {
  id: string;
  indexLabel: string;
  title: string;
  desc: string;
}

export interface TimelineMilestone {
  id: string;
  period: string;
  place: string;
  summary: string;
}

export interface FAQItemData {
  id: string;
  question: string;
  answer: string;
}

const CLINIC_WHATSAPP_NUMBER = '5568992089559';

export function buildClinicWhatsAppUrl(message: string): string {
  return `https://wa.me/${CLINIC_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export const DOCTOR_INFO = {
  siteTitle: 'Clínica Elo - O Cuidado que cria vínculos',
  clinicName: 'Clínica Elo',
  clinicFullName: 'Clínica Elo - O Cuidado que cria vínculos',
  clinicSlogan: 'O Cuidado que cria vínculos',
  clinicSubSlogan: 'Cuidando de você, da sua história e de quem você ama.',
  name: 'Dra. Cibele Cristina',
  prefix: 'Dra.',
  fullName: 'Dra. Cibele Cristina Cunha Brígido',
  crm: 'CRM-AC 1810',
  rqe: 'RQE 1078',
  specialty: 'Medicina de Família e Comunidade',
  clinicLegalName: 'Clínica Elo — Medicina de Família e Comunidade',
  clinicCrmPj: '',
  technicalDirector: 'Dra. Cibele Cristina — CRM-AC 1810 / RQE 1078',
  phone: '(68) 99208-9559',
  phoneShort: '(68) 99208-9559',
  whatsappNumber: CLINIC_WHATSAPP_NUMBER,
  address: 'Rua Maria da Conceição, nº 66 – Conjunto Tangará, Rio Branco, Acre',
  addressShort: 'Rua Maria da Conceição, nº 66 — Conjunto Tangará, Rio Branco/AC',
  schedulingNote: 'Atendimento com hora marcada.',
  googleMapsUrl:
    'https://maps.google.com/?q=Rua+Maria+da+Concei%C3%A7%C3%A3o,+66+-+Conjunto+Tangar%C3%A1,+Rio+Branco+-+AC',
  logoImage:
    '/assets/aistudio/__Cl_nica_Elo_Rio_Branco__Dra._Cibele_Cristina__M_dica_de_Fam_lia_Rio_Branco_AC__Conjunto_Tangar__Rio_Branco__Medicina_de_Fam_lia_e_Comunidade__check-up_Rio_Branco__lavagem_otol_gica_Rio_Branco_68250274.jpeg',
  logoMarkImage:
    '/assets/aistudio/__Cl_nica_Elo_Rio_Branco__Dra._Cibele_Cristina__M_dica_de_Fam_lia_Rio_Branco_AC__Conjunto_Tangar__Rio_Branco__Medicina_de_Fam_lia_e_Comunidade__check-up_Rio_Branco__lavagem_otol_gica_Rio_Branco_68250274.jpeg',
  doctorImage: '/dra-cibele-cristina-medica-familia-rio-branco.webp',
  doctorImageFallback: '/dra-cibele-cristina-medica-familia-rio-branco.jpg',
};

export const DOCTOR_TIMELINE: TimelineMilestone[] = [
  {
    id: 't1',
    period: 'Início da Formação',
    place: 'Cuba',
    summary: 'Cursou os dois primeiros anos da faculdade de Medicina, dando início à vocação para o cuidado próximo às pessoas.',
  },
  {
    id: 't2',
    period: '2008',
    place: 'Espanha e Portugal',
    summary: 'Graduou-se médica em Cádiz (Espanha) em 2008 e atuou profissionalmente na Espanha e em Portugal.',
  },
  {
    id: 't3',
    period: '2012 – 2013',
    place: 'Retorno ao Brasil e SUS',
    summary: 'Retornou ao Brasil em 2012, revalidou o diploma e iniciou em 2013 sua trajetória no SUS, construindo vínculos com famílias e comunidades em Rio Branco.',
  },
  {
    id: 't4',
    period: 'Atualidade',
    place: 'Clínica ELO · Rio Branco, AC',
    summary: 'Realidade consolidada em Medicina de Família e Comunidade, unindo o compromisso com o SUS a atendimentos médicos com hora marcada no Conjunto Tangará e visão contínua de crescimento.',
  },
];

export const CLINIC_CONVENIOS: string[] = [
  'Particular',
  'Despachante Barros',
  'Sintesac',
  'Sintest',
  'PP Saúde',
  'Santa Juliana',
  'Medprev',
  'MedPop',
  'OAB',
  'Real',
];

export const PILLARS: PillarItem[] = [
  {
    id: 'p1',
    indexLabel: '01',
    title: 'Cuidado Biopsicossocial',
    desc: 'A saúde vai além do biológico. Consideramos seus hábitos, seu ambiente familiar, sua rotina e seu contexto emocional ao orientar cada decisão clínica.',
  },
  {
    id: 'p2',
    indexLabel: '02',
    title: 'Prevenção Baseada em Evidências',
    desc: 'Solicitação criteriosa de exames e condutas com respaldo científico, evitando excessos diagnósticos e intervenções sem indicação clínica.',
  },
  {
    id: 'p3',
    indexLabel: '03',
    title: 'Longitudinalidade e Vínculo',
    desc: 'O acompanhamento contínuo ao longo do tempo permite conhecer a sua história, ouvir com calma e coordenar seu cuidado com coerência.',
  },
  {
    id: 'p4',
    indexLabel: '04',
    title: 'Plano Individualizado',
    desc: 'Metas pactuadas em conjunto. Você participa ativamente das escolhas do seu cuidado, com orientações claras e sustentáveis no dia a dia.',
  },
];

export const SERVICES: ServiceItem[] = [
  {
    id: 'consulta',
    indexLabel: '01',
    tag: 'Presencial · Hora Marcada',
    title: 'Consulta Médica',
    desc: 'Atendimento presencial na Clínica ELO com a Dra. Cibele Cristina para adultos e crianças em Rio Branco. Escuta ativa, exame físico detalhado e plano terapêutico individualizado.',
  },
  {
    id: 'checkup',
    indexLabel: '02',
    tag: 'Prevenção Baseada em Evidências',
    title: 'Check-up Individualizado',
    desc: 'Avaliação individualizada do seu estado de saúde, estilo de vida e histórico familiar, com solicitação criteriosa de exames fundamentados em evidências científicas.',
  },
  {
    id: 'cronicos',
    indexLabel: '03',
    tag: 'Cuidado Contínuo',
    title: 'Doenças Crônicas',
    desc: 'Acompanhamento longitudinal para hipertensão, diabetes, colesterol e outras condições crônicas, pactuando metas possíveis adaptadas à sua rotina real.',
  },
  {
    id: 'lavagem',
    indexLabel: '04',
    tag: 'Procedimento em Consultório · Rio Branco - AC',
    title: 'Lavagem de Ouvido em Rio Branco - AC',
    desc: 'Avaliação médica otoscópica e, quando indicada, remoção cuidadosa do excesso de cerúmen no Conjunto Tangará, com orientações de preparo prévio adequado.',
    isFeatured: true,
    landingUrl: '/lavagem-de-ouvido-rio-branco',
  },
  {
    id: 'teleconsulta',
    indexLabel: '05',
    tag: 'Online · Todo o Brasil',
    title: 'Teleconsulta',
    desc: 'Atendimento médico por vídeo com a Dra. Cibele Cristina em conformidade com as normas do CFM, com emissão de receitas e pedidos de exames digitais válidos em todo o país.',
  },
  {
    id: 'domiciliar',
    indexLabel: '06',
    tag: 'No Conforto do Lar · Rio Branco',
    title: 'Visita Domiciliar',
    desc: 'Atendimento médico em domicílio em Rio Branco, voltado especialmente a idosos, pessoas acamadas ou com mobilidade reduzida que necessitam de cuidado próximo.',
  },
];

export interface OfficeProcedureItem {
  id: string;
  indexLabel: string;
  title: string;
  badge: string;
  summary: string;
  description: string;
  indications: string[];
  requiresEvaluation: boolean;
  ctaText: string;
  whatsappMessage: string;
  externalLink?: string;
  externalLinkText?: string;
}

export const OFFICE_PROCEDURES: OfficeProcedureItem[] = [
  {
    id: 'lavagem-otologica',
    indexLabel: '01',
    title: 'Lavagem Otológica (Remoção de Cerúmen)',
    badge: 'Saúde Auditiva',
    summary:
      'Avaliação otoscópica prévia e higienização cuidadosa com irrigação suave à temperatura corporal no atendimento em Rio Branco.',
    description:
      'Indicada após avaliação médica para pacientes com sensação de ouvido entupido, zumbido relacionado a rolha de cera ou redução auditiva por cerúmen impactado.',
    indications: [
      'Sensação de ouvido tampado ou som abafado',
      'Acúmulo comprovado de cerúmen no exame físico',
      'Após preparo prévio com gotas quando recomendado',
    ],
    requiresEvaluation: true,
    ctaText: 'Agendar Avaliação para Lavagem',
    whatsappMessage:
      'Olá, Clínica ELO! Gostaria de agendar uma avaliação com a Dra. Cibele Cristina para Lavagem Otológica.',
    externalLink: '/lavagem-de-ouvido-rio-branco',
    externalLinkText: 'Ler guia informativo sobre Lavagem de Ouvido em Rio Branco →',
  },
  {
    id: 'artrocentese',
    indexLabel: '02',
    title: 'Artrocentese Articular em Joelhos',
    badge: 'Cuidado Articular',
    summary:
      'Punção médica com agulha fina no joelho para aspiração e descompressão de derrame articular (acúmulo de líquido na articulação).',
    description:
      'Realizada no joelho sob técnica asséptica após avaliação clínica. Auxilia na redução da pressão articular e permite análise laboratorial do líquido sinovial quando indicada.',
    indications: [
      'Derrame articular no joelho com dor, edema ou restrição de mobilidade',
      'Avaliação diagnóstica de artrites e sinovites agudas do joelho',
      'Descompressão mecânica da distensão articular no joelho',
    ],
    requiresEvaluation: true,
    ctaText: 'Agendar Avaliação para Artrocentese',
    whatsappMessage:
      'Olá, Clínica ELO! Gostaria de agendar uma consulta com a Dra. Cibele Cristina para avaliação de Artrocentese Articular em Joelhos.',
  },
  {
    id: 'infiltracao-articular',
    indexLabel: '03',
    title: 'Infiltração Articular e Periarticular',
    badge: 'Controle de Dor e Reabilitação',
    summary:
      'Aplicação médica de substâncias terapêuticas na articulação, bursa ou tecidos periarticulares mediante indicação clínica.',
    description:
      'Indicada após avaliação médica para manejo de dor inflamatória em condições como osteoartrite de joelho, bursite trocantérica, bursite de ombro e tendinopatias selecionadas.',
    indications: [
      'Osteoartrite de joelho com dor inflamatória',
      'Tendinopatias e bursites com indicação de controle inflamatório local',
    ],
    requiresEvaluation: true,
    ctaText: 'Agendar Avaliação para Infiltração',
    whatsappMessage:
      'Olá, Clínica ELO! Gostaria de agendar uma consulta com a Dra. Cibele Cristina para avaliação de Infiltração Articular.',
  },
];

export const FEATURED_HIGHLIGHTS: FeaturedHighlight[] = [
  {
    id: 'destaque_checkup',
    indexLabel: 'Guia 01',
    badge: 'Prevenção · Check-up Individualizado',
    title: 'Check-up: quais exames realmente preciso fazer?',
    desc: 'Check-up não significa pedir todos os exames. Entenda quais avaliações fazem sentido para o seu perfil de saúde com base em evidências.',
    category: 'Check-up Individualizado · Prevenção',
    modalTitle: 'Check-up: quais exames realmente preciso fazer?',
    serviceKey: 'Check-up',
    servicePrompt: 'Check-up Individualizado',
    whatsappCta: 'Agendar Check-up Individualizado',
    whatsappText:
      'Olá, Clínica ELO! Li o artigo sobre Check-up e gostaria de agendar uma avaliação individualizada com a Dra. Cibele Cristina.',
    isPrimary: true,
    fullHtml:
      '<p>É comum pensar que um check-up completo signifique solicitar dezenas de exames de sangue, ultrassons e tomografias sem critério clínico.</p><p>A medicina baseada em evidências demonstra que o excesso de exames sem indicação pode identificar alterações sem repercussão clínica, gerando ansiedade, custos desnecessários e intervenções sem benefício comprovado.</p><p>Na Clínica ELO, em consulta com a Dra. Cibele Cristina, os exames são definidos conforme sua idade, histórico familiar, hábitos e riscos individuais.</p><p><strong>Deseja organizar sua prevenção com critério clínico? Agende seu Check-up Individualizado com hora marcada.</strong></p>',
  },
  {
    id: 'destaque_lavagem',
    indexLabel: 'Guia 02',
    badge: 'Saúde Auditiva · Consultório',
    title: 'Ouvido entupido por cera: quando é preciso fazer lavagem?',
    desc: 'Sensação de ouvido tampado ou som abafado? Entenda quando o excesso de cerúmen pode ser a causa e como funciona a avaliação otoscópica.',
    category: 'Lavagem Otológica · Rio Branco',
    modalTitle: 'Ouvido entupido por cera: quando é preciso fazer lavagem?',
    serviceKey: 'Lavagem Otológica',
    servicePrompt: 'Lavagem Otológica na Clínica ELO',
    whatsappCta: 'Agendar Lavagem Otológica',
    whatsappText:
      'Olá, Clínica ELO! Li sobre ouvido entupido e gostaria de agendar uma avaliação para Lavagem Otológica com a Dra. Cibele Cristina.',
    isPrimary: true,
    procedureHighlight: true,
    fullHtml:
      '<p>A sensação incômoda de ouvido tampado, som abafado ou eco da própria voz pode estar relacionada ao acúmulo e compactação de cerúmen no conduto auditivo.</p><p>A cera tem função protetora, mas o uso de hastes flexíveis (cotonetes), fones intra-auriculares ou características anatômicas podem favorecer a formação de rolha de cerúmen.</p><p>Na Clínica ELO, no Conjunto Tangará em Rio Branco, a Dra. Cibele Cristina realiza a avaliação completa com otoscópio e, quando clinicamente indicada, a remoção cuidadosa com água morna à temperatura corporal após preparo adequado.</p><p><strong>Está com o ouvido tampado? Evite usar hastes flexíveis e agende sua avaliação médica com hora marcada.</strong></p>',
  },
  {
    id: 'destaque_medico_familia',
    indexLabel: 'Guia 03',
    badge: 'Medicina de Família · Cuidado Integral',
    title: 'Médico de Família: o que ele trata?',
    desc: 'Um especialista preparado para acompanhar todas as fases da vida, olhando para a pessoa de forma integral e contínua.',
    category: 'Medicina de Família · Cuidado Integral',
    modalTitle: 'Médico de Família: o que ele trata?',
    serviceKey: 'Consulta Médica',
    servicePrompt: 'Consulta Médica em Medicina de Família',
    whatsappCta: 'Agendar com Médica de Família',
    whatsappText:
      'Olá, Clínica ELO! Gostaria de agendar uma consulta de Medicina de Família com a Dra. Cibele Cristina.',
    fullHtml:
      '<p>O Médico de Família e Comunidade é o especialista capacitado para cuidar da pessoa ao longo de todas as fases da vida: crianças, adultos, gestantes e idosos.</p><p>Mais do que olhar para um sintoma isolado, compreende o seu contexto de vida, trabalho, família e prioridades, atuando na resolução de grande parte das queixas de saúde e coordenando o cuidado com outros especialistas quando há indicação clínica.</p><p>Manter vínculo contínuo com um médico que conhece o seu histórico evita exames repetidos e atendimentos fragmentados.</p><p><strong>Agende sua consulta com hora marcada na Clínica ELO e inicie seu acompanhamento longitudinal.</strong></p>',
  },
];

export const ARTICLES: ArticleData[] = [
  {
    id: 'artigo_cronicas',
    categoryKey: 'saude-adulto',
    category: 'Saúde do Adulto · Doenças Crônicas',
    badgeOverlay: 'Saúde do Adulto',
    title: 'Diabetes e Hipertensão: acompanhamento contínuo em Rio Branco',
    alt: 'Acompanhamento de pressão arterial e diabetes na Clínica ELO',
    summary:
      'Pressão arterial e glicemia alteradas costumam evoluir de forma silenciosa. Um plano de metas reais pactuado em consulta auxilia na proteção cardiovascular e renal.',
    readTime: '4 min de leitura',
    ctaBookText: 'Agendar Acompanhamento →',
    ctaBookUrl: buildClinicWhatsAppUrl(
      'Olá, Clínica ELO! Gostaria de agendar acompanhamento de Hipertensão ou Diabetes com a Dra. Cibele Cristina.'
    ),
    serviceKey: 'Doenças Crônicas',
    servicePrompt: 'Acompanhamento de Doenças Crônicas',
    fullHtml:
      '<p>A pressão alta e as alterações na glicemia muitas vezes não causam sintomas aparentes no dia a dia. Esse caráter silencioso exige monitoramento regular para reduzir riscos ao coração, rins, olhos e vasos sanguíneos.</p><p>Na Medicina de Família, acompanhar doenças crônicas vai além de renovar receitas: pactuamos metas possíveis, adaptadas à sua alimentação e rotina, revisando medicações e prevenindo efeitos adversos.</p><p><strong>Agende seu acompanhamento contínuo na Clínica ELO com hora marcada.</strong></p>',
  },
  {
    id: 'artigo_ansiedade',
    categoryKey: 'saude-adulto',
    category: 'Saúde do Adulto · Saúde Mental',
    badgeOverlay: 'Saúde do Adulto',
    title: 'Ansiedade e Esgotamento: quando o corpo manifesta sobrecarga emocional',
    alt: 'Acolhimento médico para avaliação de ansiedade e esgotamento',
    summary:
      'Aperto no peito, noites maldormidas e cansaço persistente podem ser sinais físicos de sobrecarga. Uma avaliação biopsicossocial ajuda a investigar causas e orientar o cuidado.',
    readTime: '4 min de leitura',
    ctaBookText: 'Agendar Consulta →',
    ctaBookUrl: buildClinicWhatsAppUrl(
      'Olá, Clínica ELO! Li sobre Ansiedade e Esgotamento e gostaria de agendar uma consulta com a Dra. Cibele Cristina.'
    ),
    serviceKey: 'Consulta Médica',
    servicePrompt: 'Consulta Médica para Ansiedade e Esgotamento',
    fullHtml:
      '<p>Noites maldormidas, dores de cabeça tensionais, palpitações e sensação de aperto no peito podem refletir tanto questões orgânicas quanto esgotamento emocional.</p><p>Na consulta com a Dra. Cibele Cristina, investigamos possíveis causas clínicas (como alterações da tireoide ou carências nutricionais) e construímos um plano terapêutico individualizado e sem julgamentos.</p><p><strong>Agende sua consulta na Clínica ELO com escuta atenta e hora marcada.</strong></p>',
  },
  {
    id: 'artigo_sono',
    categoryKey: 'saude-adulto',
    category: 'Saúde do Adulto · Sono e Energia',
    badgeOverlay: 'Saúde do Adulto',
    title: 'Sono e Disposição: o impacto do descanso na sua saúde diária',
    alt: 'Qualidade do sono e avaliação médica de cansaço persistente',
    summary:
      'Acordar cansado frequentemente merece atenção. Avalie possíveis causas clínicas de fadiga persistente e receba orientações baseadas em evidências.',
    readTime: '3 min de leitura',
    ctaBookText: 'Agendar Consulta →',
    ctaBookUrl: buildClinicWhatsAppUrl(
      'Olá, Clínica ELO! Quero agendar uma avaliação médica para sono e disposição com a Dra. Cibele Cristina.'
    ),
    serviceKey: 'Consulta Médica',
    servicePrompt: 'Consulta Médica para Avaliação do Sono e Disposição',
    fullHtml:
      '<p>Sentir cansaço constante ao longo do dia não deve ser ignorado. Distúrbios do sono interferem na regulação da pressão arterial, no metabolismo, na concentração e no humor.</p><p>Em consulta, avaliamos hábitos noturnos, sinais de apneia do sono e alterações clínicas silenciosas para traçar medidas práticas de higiene do sono e conduta médica adequada.</p><p><strong>Agende sua avaliação na Clínica ELO com hora marcada.</strong></p>',
  },
  {
    id: 'artigo_colesterol',
    categoryKey: 'saude-adulto',
    category: 'Saúde do Adulto · Proteção Cardiovascular',
    badgeOverlay: 'Saúde do Adulto',
    title: 'Colesterol e Triglicerídeos: equilíbrio sem terrorismo nutricional',
    alt: 'Cuidado cardiovascular e controle do perfil lipídico',
    summary:
      'Alterações no perfil lipídico exigem análise do risco cardiovascular global, e não pânico. Saiba como ajustes possíveis e acompanhamento contínuo orientam o tratamento.',
    readTime: '4 min de leitura',
    ctaBookText: 'Agendar Acompanhamento →',
    ctaBookUrl: buildClinicWhatsAppUrl(
      'Olá, Clínica ELO! Gostaria de agendar acompanhamento para colesterol e triglicerídeos com a Dra. Cibele Cristina.'
    ),
    serviceKey: 'Doenças Crônicas',
    servicePrompt: 'Acompanhamento de Colesterol e Triglicerídeos',
    fullHtml:
      '<p>Receber um exame com colesterol ou triglicerídeos elevados costuma gerar preocupação. A interpretação correta depende da avaliação do risco cardiovascular global e não apenas de um número isolado.</p><p>Com acompanhamento médico contínuo na Clínica ELO, definimos ajustes alimentares sustentáveis, atividade física e tratamento medicamentoso quando houver indicação científica.</p><p><strong>Recebeu exames alterados? Agende sua avaliação com a Dra. Cibele Cristina.</strong></p>',
  },
  {
    id: 'artigo_mulher_prevencao',
    categoryKey: 'saude-mulher',
    category: 'Saúde da Mulher · Rastreamento Consciente',
    badgeOverlay: 'Saúde da Mulher',
    title: 'Prevenção Ginecológica Racional: exames recomendados em cada fase',
    alt: 'Rastreamento preventivo voltado à saúde da mulher',
    summary:
      'Preventivo, mamografia e exames laboratoriais: entenda a indicação de cada rastreamento conforme a faixa etária e o histórico clínico individual.',
    readTime: '3 min de leitura',
    ctaBookText: 'Agendar Consulta da Mulher →',
    ctaBookUrl: buildClinicWhatsAppUrl(
      'Olá, Clínica ELO! Gostaria de agendar uma consulta de Saúde da Mulher com a Dra. Cibele Cristina.'
    ),
    serviceKey: 'Consulta Médica',
    servicePrompt: 'Consulta de Saúde da Mulher',
    fullHtml:
      '<p>O cuidado com a saúde da mulher na Medicina de Família avalia idade, fatores de risco individuais e hábitos para orientar rastreamentos com respaldo científico, como preventivo do colo do útero e mamografia no momento adequado.</p><p><strong>Agende sua consulta com hora marcada na Clínica ELO em Rio Branco.</strong></p>',
  },
  {
    id: 'artigo_mulher_menopausa',
    categoryKey: 'saude-mulher',
    category: 'Saúde da Mulher · Climatério',
    badgeOverlay: 'Saúde da Mulher',
    title: 'Climatério e Menopausa: acompanhamento dos sintomas e saúde óssea',
    alt: 'Acompanhamento individualizado no climatério e menopausa',
    summary:
      'Ondas de calor, alterações de sono e oscilações de humor podem ser avaliadas em consulta para definir condutas seguras e individualizadas.',
    readTime: '4 min de leitura',
    ctaBookText: 'Agendar Consulta →',
    ctaBookUrl: buildClinicWhatsAppUrl(
      'Olá, Clínica ELO! Gostaria de agendar atendimento para climatério e menopausa com a Dra. Cibele Cristina.'
    ),
    serviceKey: 'Consulta Médica',
    servicePrompt: 'Consulta de Climatério e Menopausa',
    fullHtml:
      '<p>A transição para a menopausa envolve mudanças hormonais que podem trazer ondas de calor, alterações no sono e mudanças de humor. Em consulta, avaliamos riscos, contraindicações e opções terapêuticas baseadas em evidências para cada mulher.</p><p><strong>Agende sua consulta na Clínica ELO para um acompanhamento individualizado.</strong></p>',
  },
  {
    id: 'artigo_puericultura',
    categoryKey: 'saude-crianca',
    category: 'Saúde da Criança · Puericultura',
    badgeOverlay: 'Saúde da Criança',
    title: 'Saúde da Criança: a importância do acompanhamento longitudinal',
    alt: 'Puericultura e acompanhamento do desenvolvimento infantil',
    summary:
      'Crescimento, marcos do desenvolvimento, sono, alimentação e calendário vacinal acompanhados de perto por uma médica que conhece a história da família.',
    readTime: '3 min de leitura',
    ctaBookText: 'Agendar Consulta Infantil →',
    ctaBookUrl: buildClinicWhatsAppUrl(
      'Olá, Clínica ELO! Gostaria de agendar uma consulta de puericultura para meu filho com a Dra. Cibele Cristina.'
    ),
    serviceKey: 'Consulta Médica',
    servicePrompt: 'Consulta de Cuidado Familiar (Saúde da Criança)',
    fullHtml:
      '<p>O desenvolvimento infantil é dinâmico. Acompanhar a criança com regularidade permite observar marcos motores, fala, sono, introdução alimentar e vacinação com calma e espaço para esclarecer dúvidas dos pais.</p><p><strong>Agende a consulta infantil com hora marcada na Clínica ELO.</strong></p>',
  },
  {
    id: 'artigo_crianca_febre',
    categoryKey: 'saude-crianca',
    category: 'Saúde da Criança · Dúvidas dos Pais',
    badgeOverlay: 'Saúde da Criança',
    title: 'Febre na Criança: o que observar e quando buscar avaliação médica',
    alt: 'Orientação médica sobre febre infantil e sinais de alerta',
    summary:
      'A febre é uma resposta de defesa do organismo. Saiba observar o estado geral da criança e identificar sinais de alerta que exigem avaliação médica.',
    readTime: '3 min de leitura',
    ctaBookText: 'Agendar Consulta →',
    ctaBookUrl: buildClinicWhatsAppUrl(
      'Olá, Clínica ELO! Gostaria de agendar uma avaliação médica infantil com a Dra. Cibele Cristina.'
    ),
    serviceKey: 'Consulta Médica',
    servicePrompt: 'Consulta de Saúde da Criança',
    fullHtml:
      '<p>A febre na infância costuma preocupar pais e responsáveis, mas representa uma resposta natural do sistema imunológico frente a infecções comuns.</p><p>Observar o estado geral, hidratação, respiração e presença de sinais de alerta ajuda a decidir o momento adequado de avaliação médica.</p><p><strong>Conte com o acompanhamento da Dra. Cibele Cristina na Clínica ELO.</strong></p>',
  },
  {
    id: 'artigo_longevidade',
    categoryKey: 'saude-idoso',
    category: 'Saúde do Idoso · Autonomia',
    badgeOverlay: 'Saúde do Idoso',
    title: 'Longevidade com Qualidade: revisão de medicações e prevenção de quedas',
    alt: 'Cuidado longitudinal voltado à autonomia da pessoa idosa',
    summary:
      'Revisão de polifarmácia, avaliação do risco de quedas e cuidado cognitivo são aspectos centrais para preservar a autonomia na maturidade.',
    readTime: '4 min de leitura',
    ctaBookText: 'Agendar Consulta →',
    ctaBookUrl: buildClinicWhatsAppUrl(
      'Olá, Clínica ELO! Gostaria de agendar uma consulta de cuidado para idoso com a Dra. Cibele Cristina.'
    ),
    serviceKey: 'Consulta Médica',
    servicePrompt: 'Consulta de Cuidado Familiar (Saúde do Idoso)',
    fullHtml:
      '<p>O acompanhamento voltado à pessoa idosa prioriza funcionalidade, independência e segurança: revisamos a lista de medicamentos em uso (evitando interações desnecessárias), avaliamos risco de quedas, mobilidade e memória.</p><p><strong>Agende a consulta presencial ou domiciliar na Clínica ELO.</strong></p>',
  },
  {
    id: 'artigo_visita_domiciliar',
    categoryKey: 'saude-idoso',
    category: 'Saúde do Idoso · Visita Domiciliar',
    badgeOverlay: 'Saúde do Idoso',
    title: 'Atendimento Domiciliar ao Idoso: consulta médica no ambiente do lar',
    alt: 'Visita domiciliar médica em Rio Branco - AC',
    summary:
      'Para idosos ou pacientes com mobilidade reduzida em Rio Branco: avaliação clínica completa realizada no próprio domicílio.',
    readTime: '3 min de leitura',
    ctaBookText: 'Agendar Visita Domiciliar →',
    ctaBookUrl: buildClinicWhatsAppUrl(
      'Olá, Clínica ELO! Gostaria de solicitar informações sobre Visita Domiciliar em Rio Branco com a Dra. Cibele Cristina.'
    ),
    serviceKey: 'Visita Domiciliar',
    servicePrompt: 'Visita Domiciliar',
    fullHtml:
      '<p>Para idosos, pessoas em recuperação pós-operatória ou com mobilidade reduzida, o deslocamento até o consultório pode gerar grande desgaste.</p><p>Na visita domiciliar em Rio Branco, a Dra. Cibele Cristina realiza anamnese, exame físico e orientações diretamente no lar, observando também o ambiente e a rotina de cuidados da família.</p><p><strong>Solicite disponibilidade de Visita Domiciliar pelo WhatsApp da Clínica ELO.</strong></p>',
  },
  {
    id: 'artigo_checkup_prevencao',
    categoryKey: 'prevencao',
    category: 'Prevenção · Check-up Individualizado',
    badgeOverlay: 'Prevenção',
    title: 'Check-up Individualizado: prevenção baseada em evidências sem excessos',
    alt: 'Planejamento individualizado de exames preventivos',
    summary:
      'Exames solicitados sem critério clínico podem gerar alarmes falsos. A prevenção baseada em evidências foca no que realmente tem benefício comprovado.',
    readTime: '4 min de leitura',
    ctaBookText: 'Agendar Check-up →',
    ctaBookUrl: buildClinicWhatsAppUrl(
      'Olá, Clínica ELO! Gostaria de agendar um Check-up Individualizado com a Dra. Cibele Cristina.'
    ),
    serviceKey: 'Check-up',
    servicePrompt: 'Check-up Individualizado',
    fullHtml:
      '<p>O check-up começa com uma boa conversa e exame físico. Avaliamos idade, histórico familiar, vacinação e hábitos para solicitar exclusivamente os exames recomendados pelas diretrizes médicas atuais.</p><p><strong>Agende seu Check-up Individualizado com hora marcada na Clínica ELO.</strong></p>',
  },
  {
    id: 'artigo_imunidade',
    categoryKey: 'prevencao',
    category: 'Prevenção · Defesas Naturais',
    badgeOverlay: 'Prevenção',
    title: 'Imunidade e Prevenção no Clima Amazônico: cuidados com base científica',
    alt: 'Prevenção respiratória e cuidados no clima amazônico',
    summary:
      'Calor intenso e umidade favorecem quadros respiratórios. Entenda o que a ciência recomenda sobre vacinação, sono e rastreio de deficiências reais.',
    readTime: '3 min de leitura',
    ctaBookText: 'Agendar Consulta →',
    ctaBookUrl: buildClinicWhatsAppUrl(
      'Olá, Clínica ELO! Gostaria de agendar uma consulta preventiva com a Dra. Cibele Cristina.'
    ),
    serviceKey: 'Check-up',
    servicePrompt: 'Consulta Preventiva',
    fullHtml:
      '<p>As variações de temperatura, chuva e umidade na região amazônica favorecem a circulação de vírus respiratórios.</p><p>Cuidar das defesas do organismo depende de sono regular, vacinação atualizada, alimentação equilibrada e investigação clínica de possíveis deficiências — sem fórmulas milagrosas.</p><p><strong>Agende sua avaliação preventiva na Clínica ELO.</strong></p>',
  },
  {
    id: 'artigo_atividade_fisica',
    categoryKey: 'prevencao',
    category: 'Prevenção · Vida Ativa',
    badgeOverlay: 'Prevenção',
    title: 'Atividade Física com Segurança: avaliação médica pré-participação',
    alt: 'Avaliação médica pré-participação para atividade física',
    summary:
      'Antes de iniciar treinos ou corridas, uma avaliação clínica responsável analisa pressão arterial, histórico familiar e sinais de alerta.',
    readTime: '3 min de leitura',
    ctaBookText: 'Agendar Avaliação →',
    ctaBookUrl: buildClinicWhatsAppUrl(
      'Olá, Clínica ELO! Quero agendar uma avaliação médica para iniciar atividade física com a Dra. Cibele Cristina.'
    ),
    serviceKey: 'Check-up',
    servicePrompt: 'Avaliação Médica para Atividade Física',
    fullHtml:
      '<p>Iniciar musculação, caminhadas ou corridas é uma decisão importante para a saúde física e mental. A consulta pré-participação avalia pressão arterial, ausculta cardiopulmonar, histórico familiar e sintomas durante o esforço.</p><p><strong>Agende sua avaliação de check-up na Clínica ELO com hora marcada.</strong></p>',
  },
  {
    id: 'artigo_plano_cuidado',
    categoryKey: 'prevencao',
    category: 'Prevenção · Cuidado Transparente',
    badgeOverlay: 'Prevenção',
    title: 'Plano de Cuidado Escrito: orientações claras após a consulta',
    alt: 'Plano de cuidado individualizado entregue após a consulta',
    summary:
      'Receber recomendações claras por escrito ajuda você e sua família a conduzir o tratamento domiciliar com segurança e clareza.',
    readTime: '3 min de leitura',
    ctaBookText: 'Agendar Consulta →',
    ctaBookUrl: buildClinicWhatsAppUrl(
      'Olá, Clínica ELO! Gostaria de agendar uma consulta com a Dra. Cibele Cristina.'
    ),
    serviceKey: 'Consulta Médica',
    servicePrompt: 'Consulta Médica com Plano de Cuidado Escrito',
    fullHtml:
      '<p>Sair do consultório com dúvidas sobre horários de medicamentos ou próximos passos dificulta a adesão ao tratamento.</p><p>Na Clínica ELO, o <strong>Plano de Cuidado Escrito</strong> é um pilar de respeito ao paciente: cada orientação, ajuste de hábito e prazo de reavaliação é entregue em linguagem clara e acessível.</p><p><strong>Agende sua consulta presencial ou por teleconsulta com hora marcada.</strong></p>',
  },
  {
    id: 'artigo_lavagem_ouvido',
    categoryKey: 'ouvido',
    category: 'Ouvido · Lavagem Otológica em Rio Branco',
    badgeOverlay: 'Ouvido / Lavagem',
    title: 'Ouvido entupido por cera: quando fazer a lavagem otológica?',
    alt: 'Avaliação otoscópica para cerúmen em Rio Branco - AC',
    summary:
      'Sensação de som abafado ou ouvido tampado? Entenda quando a avaliação otoscópica confirma a indicação de lavagem com preparo prévio.',
    readTime: '3 min de leitura',
    ctaBookText: 'Agendar Lavagem Otológica →',
    ctaBookUrl: buildClinicWhatsAppUrl(
      'Olá, Clínica ELO! Gostaria de agendar uma avaliação para Lavagem Otológica com a Dra. Cibele Cristina.'
    ),
    serviceKey: 'Lavagem Otológica',
    servicePrompt: 'Lavagem Otológica',
    fullHtml:
      '<p>Som abafado, zumbido leve ou sensação de eco podem ocorrer quando o cerúmen forma uma rolha no canal auditivo.</p><p><strong>Quando a lavagem é indicada?</strong> Quando a otoscopia médica confirma o acúmulo de cerúmen com membrana timpânica íntegra e ausência de contraindicações. O preparo prévio com gotas amolecedoras facilita uma remoção cuidadosa e suave.</p><p><strong>Agende sua avaliação otológica na Clínica ELO com hora marcada.</strong></p>',
  },
  {
    id: 'artigo_aviao',
    categoryKey: 'ouvido',
    category: 'Ouvido · Cuidados antes de Viagens',
    badgeOverlay: 'Ouvido / Lavagem',
    title: 'Ouvido tampado e viagem de avião: cuidados antes do voo',
    alt: 'Cuidados preventivos com saúde auditiva antes de voar',
    summary:
      'Variações de pressão na cabine podem intensificar o desconforto quando há cerúmen impactado ou inflamação no conduto auditivo.',
    readTime: '3 min de leitura',
    ctaBookText: 'Agendar Avaliação →',
    ctaBookUrl: buildClinicWhatsAppUrl(
      'Olá, Clínica ELO! Vou viajar em breve e gostaria de agendar uma avaliação dos ouvidos com a Dra. Cibele Cristina.'
    ),
    serviceKey: 'Lavagem Otológica',
    servicePrompt: 'Avaliação Otológica antes de Viagem',
    fullHtml:
      '<p>Durante subidas e descidas de voo, a variação de pressão na cabine exige bom funcionamento da tuba auditiva e conduto livre.</p><p>Quando há cerúmen impactado ou inflamação prévia, o desconforto pode se agravar. Uma avaliação otoscópica prévia orienta se há necessidade de remoção ou cuidado específico antes da viagem.</p><p><strong>Agende sua avaliação na Clínica ELO com hora marcada.</strong></p>',
  },
  {
    id: 'artigo_mergulho',
    categoryKey: 'ouvido',
    category: 'Ouvido · Sintomas Pós-Banho',
    badgeOverlay: 'Ouvido / Lavagem',
    title: 'Ouvido tampado após banho de rio ou piscina: o que fazer?',
    alt: 'Cuidados com ouvido tampado após contato com água',
    summary:
      'A água pode hidratar o cerúmen acumulado e expandir a rolha, obstruindo o canal. Evite hastes flexíveis e busque avaliação médica.',
    readTime: '3 min de leitura',
    ctaBookText: 'Agendar Avaliação →',
    ctaBookUrl: buildClinicWhatsAppUrl(
      'Olá, Clínica ELO! Estou com o ouvido tampado após contato com água e gostaria de agendar avaliação com a Dra. Cibele Cristina.'
    ),
    serviceKey: 'Lavagem Otológica',
    servicePrompt: 'Avaliação Otológica pós-banho',
    fullHtml:
      '<p>Após banhos de rio, igarapé ou piscina, a água pode entrar em contato com cera já acumulada, fazendo-a expandir e obstruir o canal auditivo.</p><p>Se o desconforto persistir ou surgir dor ao tocar a orelha, evite cotonetes ou receitas caseiras. A otoscopia define se é caso de lavagem otológica ou tratamento clínico para otite externa.</p><p><strong>Agende sua avaliação médica na Clínica ELO.</strong></p>',
  },
  {
    id: 'artigo_medico_familia_integral',
    categoryKey: 'saude-adulto',
    category: 'Saúde do Adulto · Medicina de Família',
    badgeOverlay: 'Saúde do Adulto',
    title: 'Medicina de Família na Clínica ELO: cuidado contínuo para todas as idades',
    alt: 'Atendimento em Medicina de Família e Comunidade em Rio Branco - AC',
    summary:
      'Construa vínculo com uma médica que acompanha sua história ao longo do tempo, com decisões compartilhadas e foco no cuidado integral.',
    readTime: '3 min de leitura',
    ctaBookText: 'Agendar Consulta →',
    ctaBookUrl: buildClinicWhatsAppUrl(
      'Olá, Clínica ELO! Gostaria de agendar uma consulta familiar com a Dra. Cibele Cristina.'
    ),
    serviceKey: 'Consulta Médica',
    servicePrompt: 'Consulta com a Médica de Família',
    fullHtml:
      '<p>O Médico de Família e Comunidade acompanha crianças, adultos e idosos em diferentes momentos da vida — da prevenção ao manejo de condições agudas e crônicas.</p><p>Na Clínica ELO, o objetivo é criar vínculo duradouro, oferecendo escuta atenta, plano de cuidado claro e coordenação clínica sempre que houver necessidade de outros especialistas.</p><p><strong>Agende sua consulta com hora marcada pelo WhatsApp da Clínica ELO.</strong></p>',
  },
];

export const FAQ_ITEMS: FAQItemData[] = [
  {
    id: 'faq1',
    question: 'Como funcionam os atendimentos na Clínica ELO em Rio Branco?',
    answer:
      'A Clínica ELO realiza atendimentos médicos presenciais com a Dra. Cibele Cristina mediante agendamento prévio (hora marcada), na Rua Maria da Conceição, nº 66 — Conjunto Tangará, Rio Branco, Acre, além de teleconsultas para todo o Brasil e visitas domiciliares em Rio Branco.',
  },
  {
    id: 'faq2',
    question: 'A Clínica ELO e a Dra. Cibele atendem convênios ou somente particular?',
    answer:
      'Os atendimentos são particulares e por meio dos seguintes convênios e parcerias: Despachante Barros, Sintesac, Sintest, PP Saúde, Santa Juliana, Medprev, MedPop, OAB e Real.',
  },
  {
    id: 'faq3',
    question: 'Como funciona a lavagem de ouvido em Rio Branco?',
    answer:
      'O procedimento é realizado pela Dra. Cibele Cristina no Conjunto Tangará, sempre com prévia avaliação otoscópica para confirmar a presença de cerúmen e a integridade do tímpano. Frequentemente orientamos o preparo prévio de 3 a 5 dias com gotas ceruminolíticas para amolecer a cera e tornar a higienização mais suave e segura.',
  },
  {
    id: 'faq4',
    question: 'A teleconsulta tem a mesma validade de uma consulta presencial?',
    answer:
      'Sim. As teleconsultas seguem a regulamentação do Conselho Federal de Medicina (CFM). Durante o atendimento por vídeo, receitas digitais, pedidos de exames e atestados podem ser emitidos com assinatura digital certificada pela ICP-Brasil, válidos em farmácias e laboratórios de todo o Brasil.',
  },
  {
    id: 'faq5',
    question: 'Como posso agendar minha consulta ou tirar dúvidas?',
    answer:
      'O atendimento na Clínica ELO é realizado com hora marcada. Basta clicar em qualquer botão de WhatsApp do site ou enviar uma mensagem para (68) 99208-9559 para consultar os horários disponíveis com a Dra. Cibele Cristina.',
  },
  {
    id: 'faq6',
    question: 'Como funciona a política de retorno para avaliação de exames?',
    answer:
      'Quando houver indicação clínica para avaliação de exames solicitados ou reavaliação de conduta terapêutica, os prazos, orientações e condições de retorno são combinados com clareza diretamente com a Dra. Cibele Cristina durante o atendimento.',
  },
  {
    id: 'faq7',
    question: 'Quais procedimentos médicos são realizados em consultório?',
    answer:
      'Além da consulta clínica abrangente, a Dra. Cibele Cristina realiza procedimentos ambulatoriais como Lavagem Otológica (remoção de rolha de cerúmen) e, sempre mediante avaliação médica prévia e indicação clínica, Artrocentese Articular em Joelhos e Infiltração articular ou periarticular.',
  },
];
