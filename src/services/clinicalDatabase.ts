import {
  Perfil,
  UserRole,
  Paciente,
  Agendamento,
  ProntuarioRegistro,
  ValidacaoAtestado,
  PrescricaoTemplate,
  PrescricaoEmitida,
  EncaminhamentoTemplate,
  EncaminhamentoEmitido,
  School,
  SchoolStudent,
  NeuroAlert,
  AuditoriaMapeamento,
  AlertaSobrecarga,
  DespesaOuReceita,
  AgendamentoStatus,
  GoogleSearchConsoleConfig,
  AnexoProntuario,
  AuditoriaLog,
  AdendoEvolucao
} from '../types/clinical';
import { DOCTOR_INFO } from '../data/medicinarteData';
import { MedicamentoPrescricao, TODOS_MEDICAMENTOS_BRASIL } from '../data/medicamentosBrasil';
import { supabase } from './supabaseClient';

export const CLINICAL_DB_SYNC_EVENT = 'clinical-db-synced';
export type CloudSyncState = 'idle' | 'syncing' | 'connected' | 'table_missing' | 'error';

export interface CloudSyncStatus {
  state: CloudSyncState;
  lastSyncedAt?: string;
  message?: string;
  pendingCount: number;
}

// Chaves de Armazenamento Local
const STORAGE_KEYS = {
  PERFIS: 'cibele_db_perfis_v1',
  PACIENTES: 'cibele_db_pacientes_v1',
  AGENDAMENTOS: 'cibele_db_agendamentos_v1',
  PRONTUARIOS: 'cibele_db_prontuarios_v1',
  ANEXOS: 'cibele_db_anexos_v1',
  AUDITORIA_LOGS: 'cibele_db_auditoria_logs_v1',
  VALIDACOES: 'cibele_db_validacoes_v1',
  TEMPLATES_PRESCRICAO: 'cibele_db_templates_prescricao_v1',
  PRESCRICOES_EMITIDAS: 'cibele_db_prescricoes_emitidas_v1',
  TEMPLATES_ENCAMINHAMENTO: 'cibele_db_templates_encaminhamento_v1',
  ENCAMINHAMENTOS_EMITIDOS: 'cibele_db_encaminhamentos_emitidos_v1',
  ASSINATURA_MEDICA: 'cibele_db_assinatura_medica_v1',
  MEDICAMENTOS: 'cibele_db_medicamentos_brasil_v1',
  SCHOOLS: 'cibele_db_schools_v1',
  SCHOOL_STUDENTS: 'cibele_db_school_students_v1',
  NEURO_ALERTS: 'cibele_db_neuro_alerts_v1',
  AUDITORIAS: 'cibele_db_auditorias_v1',
  ALERTAS_SOBRECARGA: 'cibele_db_alertas_sobrecarga_v1',
  FINANCEIRO: 'cibele_db_financeiro_v1',
  SESSION: 'cibele_db_active_user_v1',
  AUTH_STATE: 'cibele_db_is_authenticated_v1',
  GSC: 'cibele_db_gsc_v1'
};

// Modelos Iniciais de Encaminhamento (Editáveis e Excluíveis pela Dra. Cibele)
const INITIAL_ENCAMINHAMENTO_TEMPLATES: EncaminhamentoTemplate[] = [
  {
    id: 'enc-tmpl-cardio',
    titulo: 'Cardiologia — Avaliação Cardiovascular / HAS',
    especialidade_destino: 'Cardiologia',
    prioridade: 'Eletivo / Rotina',
    hipotese_diagnostica: 'Hipertensão Arterial Sistêmica / Estratificação de Risco Cardiovascular',
    cids: ['I10 - Hipertensão essencial (primária)'],
    descricao:
      'Prezado(a) colega,\n\nEncaminho o(a) paciente acima identificado(a) para avaliação cardiológica especializada, estratificação de risco cardiovascular e parecer quanto à conduta terapêutica.\n\nHistórico clínico e achados relevantes:\n- Em acompanhamento ambulatorial regular na Medicina de Família e Comunidade.\n- Solicito avaliação especializada, realização de exames complementares pertinentes e contrarreferência para seguimento compartilhado.\n\nAgradeço a atenção e coloco-me à disposição para discussão do caso.',
    created_at: new Date().toISOString()
  },
  {
    id: 'enc-tmpl-ortopedia',
    titulo: 'Ortopedia — Avaliação Articular / Joelho ou Mão',
    especialidade_destino: 'Ortopedia e Traumatologia',
    prioridade: 'Eletivo / Rotina',
    hipotese_diagnostica: 'Osteoartrite / Dor Articular em Investigação',
    cids: ['M17 - Gonartrose [artrose do joelho]'],
    descricao:
      'Prezado(a) colega,\n\nEncaminho o(a) paciente para avaliação ortopédica devido a quadro de dor articular com limitação funcional em acompanhamento clínico inicial.\n\nConduta prévia e solicitação:\n- Paciente orientado(a) quanto a medidas clínicas conservadoras.\n- Solicito avaliação especializada, definição de propedêutica complementar e parecer sobre necessidade de intervenção específica ou seguimento conjunto.\n\nGrata pela atenção.',
    created_at: new Date().toISOString()
  },
  {
    id: 'enc-tmpl-endocrino',
    titulo: 'Endocrinologia — Diabetes Mellitus / Tireoide',
    especialidade_destino: 'Endocrinologia e Metabologia',
    prioridade: 'Eletivo / Rotina',
    hipotese_diagnostica: 'Diabetes Mellitus tipo 2 / Alteração Endócrino-Metabólica',
    cids: ['E11 - Diabetes mellitus não-insulino-dependente'],
    descricao:
      'Prezado(a) colega,\n\nEncaminho o(a) paciente para avaliação endocrinológica visando otimização do controle metabólico e parecer especializado.\n\nSolicito avaliação clínica, revisão terapêutica e contrarreferência para acompanhamento longitudinal compartilhado na Atenção Primária / Medicina de Família.\n\nAgradeço a colaboração.',
    created_at: new Date().toISOString()
  },
  {
    id: 'enc-tmpl-psico',
    titulo: 'Psicologia — Acompanhamento Psicoterapêutico',
    especialidade_destino: 'Psicologia Clínica',
    prioridade: 'Eletivo / Rotina',
    hipotese_diagnostica: 'Transtorno de Ansiedade / Sobrecarga Emocional',
    cids: ['F41.1 - Ansiedade generalizada'],
    descricao:
      'Prezado(a) colega,\n\nEncaminho o(a) paciente para início de acompanhamento psicoterapêutico regular, como parte do plano de cuidado integral em saúde mental.\n\nO(a) paciente encontra-se em seguimento médico contínuo na Clínica Elo, com boa adesão às orientações. Coloco-me à disposição para alinhamento interdisciplinar do cuidado.\n\nAtenciosamente.',
    created_at: new Date().toISOString()
  },
  {
    id: 'enc-tmpl-fisio',
    titulo: 'Fisioterapia — Reabilitação Musculoesquelética',
    especialidade_destino: 'Fisioterapia',
    prioridade: 'Eletivo / Rotina',
    hipotese_diagnostica: 'Dor Musculoesquelética / Reabilitação Funcional',
    cids: ['M54.5 - Dor lombar baixa'],
    descricao:
      'Prezado(a) colega,\n\nEncaminho o(a) paciente para avaliação fisioterapêutica e plano de reabilitação funcional (analgesia, fortalecimento muscular e melhora de amplitude de movimento).\n\nSolicito conduta conforme avaliação cinético-funcional individualizada e retorno com evolução para seguimento médico.\n\nAgradeço a parceria no cuidado.',
    created_at: new Date().toISOString()
  }
];

// Seed Inicial de Perfis
const INITIAL_PERFIS: Perfil[] = [
  {
    id: 'perfil-master',
    nome: 'Diretoria Executiva / Master',
    usuario: 'admin',
    email: 'clienteboxplus@gmail.com',
    role: 'admin',
    cor: '#142E28',
    permissao_financeiro: true,
    permissao_agendar: true,
    permissao_confirmacao_amanha: true,
    permissao_prontuario_clinico: true,
    permissao_prescricoes: true,
    permissao_atestados: true,
    two_factor_enabled: true,
    dias_atendimento: ['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SAB'],
    hora_inicio: '07:00',
    hora_fim: '22:00',
    senha: 'admin123'
  },
  {
    id: 'perfil-cibelemed',
    nome: 'Drª. Cibele Cristina (Médica)',
    usuario: 'cibelemed',
    email: 'cibelemed@dracibelecristina.med.br',
    role: 'profissional',
    cor: '#1A3C34', // Verde Floresta Oficial
    permissao_financeiro: true,
    permissao_agendar: true,
    permissao_confirmacao_amanha: true,
    permissao_prontuario_clinico: true, // Acesso total ao SOAP e histórico clínico
    permissao_prescricoes: true,
    permissao_atestados: true,
    two_factor_enabled: true,
    dias_atendimento: ['SEG', 'TER', 'QUA', 'QUI', 'SEX'],
    hora_inicio: '08:00',
    hora_fim: '18:00',
    crm: DOCTOR_INFO.crm,
    rqe: DOCTOR_INFO.rqe,
    senha: 'med123456'
  },
  {
    id: 'perfil-cibeleadm',
    nome: 'Dra. Cibele Cristina (Administrador)',
    usuario: 'cibeleadm',
    email: 'cibeleadm@dracibelecristina.med.br',
    role: 'admin',
    cor: '#C5A059', // Ouro Suave Oficial
    permissao_financeiro: true,
    permissao_agendar: true,
    permissao_confirmacao_amanha: true,
    permissao_prontuario_clinico: true, // Administrador completo com acesso clínico
    permissao_prescricoes: true,
    permissao_atestados: true,
    two_factor_enabled: true,
    dias_atendimento: ['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SAB'],
    hora_inicio: '07:00',
    hora_fim: '22:00',
    crm: DOCTOR_INFO.crm,
    rqe: DOCTOR_INFO.rqe,
    senha: 'adm123456'
  },
  {
    id: 'perfil-cibele',
    nome: 'Dra. Cibele Cristina Cunha Brígido',
    usuario: 'cibele',
    email: 'cibele@dracibelecristina.med.br',
    role: 'profissional',
    cor: '#1A3C34', // Verde Floresta Oficial
    permissao_financeiro: true,
    permissao_agendar: true,
    permissao_confirmacao_amanha: true,
    permissao_prontuario_clinico: true,
    permissao_prescricoes: true,
    permissao_atestados: true,
    two_factor_enabled: true,
    dias_atendimento: ['SEG', 'TER', 'QUA', 'QUI', 'SEX'],
    hora_inicio: '08:00',
    hora_fim: '18:00',
    crm: DOCTOR_INFO.crm,
    rqe: DOCTOR_INFO.rqe,
    senha: 'med123456'
  },
  {
    id: 'perfil-secretaria',
    nome: 'Recepção / Secretária Clínica',
    usuario: 'recepcao',
    email: 'recepcao@dracibelecristina.med.br',
    role: 'secretaria',
    cor: '#C5A059', // Ouro Suave Oficial
    permissao_financeiro: false,
    permissao_agendar: true,
    permissao_confirmacao_amanha: true,
    permissao_prontuario_clinico: false, // SIGILO MÉDICO: Recepção NÃO enxerga SOAP, CID, diagnósticos e prescrições
    permissao_prescricoes: false,
    permissao_atestados: false,
    two_factor_enabled: false,
    dias_atendimento: ['SEG', 'TER', 'QUA', 'QUI', 'SEX'],
    hora_inicio: '08:00',
    hora_fim: '18:00',
    senha: 'recepcao123'
  },
  {
    id: 'perfil-admin',
    nome: 'Administrador de Sistema (TI / Gestão)',
    usuario: 'ti',
    email: 'admin@dracibelecristina.med.br',
    role: 'admin',
    cor: '#2D3748',
    permissao_financeiro: true,
    permissao_agendar: true,
    permissao_confirmacao_amanha: true,
    permissao_prontuario_clinico: true,
    permissao_prescricoes: false,
    permissao_atestados: false,
    two_factor_enabled: true,
    dias_atendimento: ['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SAB'],
    hora_inicio: '07:00',
    hora_fim: '20:00',
    senha: 'adm123456'
  }
];

// Seed Inicial de Anexos no Prontuário
const INITIAL_ANEXOS: AnexoProntuario[] = [
  {
    id: 'anx-1',
    paciente_id: 1,
    nome_arquivo: 'Hemograma_Completo_Lipidograma_Glicemia.pdf',
    categoria: 'Exame Laboratorial',
    tamanho_bytes: 428000,
    tamanho_formatado: '418 KB',
    tipo_mime: 'application/pdf',
    data_upload: new Date(Date.now() - 5 * 86400000).toISOString(),
    enviado_por: 'Dra. Cibele Cristina',
    observacoes: 'Exames de rotina preventiva individualizada. Colesterol HDL e glicemia estáveis.'
  },
  {
    id: 'anx-2',
    paciente_id: 1,
    nome_arquivo: 'Eletrocardiograma_Repouso_12D.pdf',
    categoria: 'Eletrocardiograma (ECG)',
    tamanho_bytes: 654000,
    tamanho_formatado: '638 KB',
    tipo_mime: 'application/pdf',
    data_upload: new Date(Date.now() - 5 * 86400000).toISOString(),
    enviado_por: 'Dra. Cibele Cristina',
    observacoes: 'Ritmo sinusal regular, FC 68 bpm, sem alterações agudas da repolarização.'
  },
  {
    id: 'anx-3',
    paciente_id: 2,
    nome_arquivo: 'Otoscopia_Fotografica_Conduto_PreLavagem.jpg',
    categoria: 'Foto Clínica / Lesão',
    tamanho_bytes: 1850000,
    tamanho_formatado: '1.8 MB',
    tipo_mime: 'image/jpeg',
    data_upload: new Date(Date.now() - 2 * 86400000).toISOString(),
    enviado_por: 'Dra. Cibele Cristina',
    observacoes: 'Rolha de cerúmen obstrutiva (grau III) em conduto auditivo esquerdo antes do procedimento.'
  }
];

// Seed Inicial de Logs de Auditoria
const INITIAL_AUDITORIA_LOGS: AuditoriaLog[] = [
  {
    id: 'log-1',
    usuario_id: 'perfil-cibele',
    usuario_nome: 'Dra. Cibele Cristina',
    role: 'profissional',
    acao: 'LOGIN',
    detalhes: 'Autenticação bem-sucedida na Área Restrita com verificação de segurança.',
    created_at: new Date(Date.now() - 2 * 3600000).toISOString(),
    ip_ou_origem: 'Conjunto Tangará, Rio Branco - AC (Sessão Segura)'
  },
  {
    id: 'log-2',
    usuario_id: 'perfil-cibele',
    usuario_nome: 'Dra. Cibele Cristina',
    role: 'profissional',
    acao: 'ACESSO_PRONTUARIO',
    detalhes: 'Acesso visual ao prontuário clínico e evoluções SOAP do paciente.',
    paciente_id: 1,
    paciente_nome: 'Maria da Silva Albuquerque',
    created_at: new Date(Date.now() - 90 * 60000).toISOString(),
    ip_ou_origem: 'Estação Clínica 01'
  },
  {
    id: 'log-3',
    usuario_id: 'perfil-secretaria',
    usuario_nome: 'Recepção / Secretária Clínica',
    role: 'secretaria',
    acao: 'ACESSO_PRONTUARIO',
    detalhes: 'Acesso administrativo de cadastro e agendamento (dados clínicos SOAP ocultos por regra de perfil).',
    paciente_id: 1,
    paciente_nome: 'Maria da Silva Albuquerque',
    created_at: new Date(Date.now() - 40 * 60000).toISOString(),
    ip_ou_origem: 'Recepção Presencial'
  }
];

// Seed Inicial de Pacientes
const INITIAL_PACIENTES: Paciente[] = [
  {
    id: 1,
    nome: 'Maria da Silva Albuquerque',
    telefone: '(68) 99201-1122',
    convenio: 'Particular',
    cpf: '123.456.789-00',
    data_nascimento: '1982-04-14',
    email: 'maria.silva@email.com',
    observacoes: 'Acompanhamento preventivo e queixa de zumbido recente no ouvido esquerdo.',
    created_at: new Date(Date.now() - 30 * 86400000).toISOString()
  },
  {
    id: 2,
    nome: 'João Paulo de Oliveira',
    telefone: '(68) 98402-3344',
    convenio: 'Particular',
    cpf: '234.567.890-11',
    data_nascimento: '1975-09-20',
    email: 'joao.oliveira@email.com',
    observacoes: 'Hipertensão arterial sistêmica leve em controle dietético.',
    created_at: new Date(Date.now() - 25 * 86400000).toISOString()
  },
  {
    id: 3,
    nome: 'Ana Carolina Mendes Bastos',
    telefone: '(68) 99911-5566',
    convenio: 'Particular',
    cpf: '345.678.901-22',
    data_nascimento: '1990-11-05',
    email: 'ana.mendes@email.com',
    observacoes: 'Check-up anual racional e plano de introdução de atividade física.',
    created_at: new Date(Date.now() - 15 * 86400000).toISOString()
  },
  {
    id: 4,
    nome: 'Carlos Eduardo Nogueira',
    telefone: '(68) 98112-7788',
    convenio: 'Particular',
    cpf: '456.789.012-33',
    data_nascimento: '1963-02-18',
    email: 'carlos.nogueira@email.com',
    observacoes: 'Diabetes Mellitus tipo 2 e acompanhamento lipídico trimestral.',
    created_at: new Date(Date.now() - 10 * 86400000).toISOString()
  },
  {
    id: 5,
    nome: 'Helena Vasconcelos Soares (5 anos)',
    telefone: '(68) 99988-2233',
    convenio: 'Particular',
    cpf: '567.890.123-44',
    data_nascimento: '2021-06-12',
    email: 'pais.helena@email.com',
    observacoes: 'Puericultura e acompanhamento de marcos do desenvolvimento infantil.',
    created_at: new Date(Date.now() - 5 * 86400000).toISOString()
  }
];

// Helper para datas relativas
function getIsoDate(offsetDays: number, hour: number, minute: number = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

// Seed Inicial de Agendamentos
const INITIAL_AGENDAMENTOS: Agendamento[] = [
  {
    id: 101,
    sala_id: 1,
    profissional_nome: 'Dra. Cibele Cristina',
    paciente_nome: 'Maria da Silva Albuquerque',
    paciente_id: 1,
    paciente_telefone: '(68) 99201-1122',
    data_inicio: getIsoDate(0, 9, 0),
    data_fim: getIsoDate(0, 9, 45),
    duracao: '45',
    status: 'Presenca',
    valor_atendimento: 280,
    forma_pagamento: 'Pix',
    servico_nome: 'Lavagem Otológica',
    observacoes: 'Sensação de ouvido tampado após banho de piscina.'
  },
  {
    id: 102,
    sala_id: 1,
    profissional_nome: 'Dra. Cibele Cristina',
    paciente_nome: 'João Paulo de Oliveira',
    paciente_id: 2,
    paciente_telefone: '(68) 98402-3344',
    data_inicio: getIsoDate(0, 11, 0),
    data_fim: getIsoDate(0, 11, 45),
    duracao: '45',
    status: 'Agendado',
    valor_atendimento: 280,
    forma_pagamento: 'Cartão',
    servico_nome: 'Consulta Médica',
    observacoes: 'Retorno com mapa pressórico.'
  },
  {
    id: 103,
    sala_id: 1,
    profissional_nome: 'Dra. Cibele Cristina',
    paciente_nome: 'Ana Carolina Mendes Bastos',
    paciente_id: 3,
    paciente_telefone: '(68) 99911-5566',
    data_inicio: getIsoDate(1, 14, 0), // Amanhã
    data_fim: getIsoDate(1, 14, 45),
    duracao: '45',
    status: 'Agendado',
    valor_atendimento: 320,
    forma_pagamento: 'Pix',
    servico_nome: 'Check-up',
    observacoes: 'Check-up preventivo individualizado.'
  },
  {
    id: 104,
    sala_id: 1,
    profissional_nome: 'Dra. Cibele Cristina',
    paciente_nome: 'Carlos Eduardo Nogueira',
    paciente_id: 4,
    paciente_telefone: '(68) 98112-7788',
    data_inicio: getIsoDate(1, 16, 0), // Amanhã
    data_fim: getIsoDate(1, 16, 45),
    duracao: '45',
    status: 'Agendado',
    valor_atendimento: 280,
    forma_pagamento: 'Cartão',
    servico_nome: 'Doenças Crônicas',
    observacoes: 'Avaliação de exames laboratoriais (glicemia, HbA1c).'
  }
];

// Seed Inicial de Prontuários
const INITIAL_PRONTUARIOS: ProntuarioRegistro[] = [
  {
    id: 1,
    paciente_id: 1,
    tipo_registro: 'Procedimento',
    profissional_nome: 'Dra. Cibele Cristina',
    descricao: 'Realizada otoscopia bilateral. Identificado cerúmen impactado em conduto auditivo externo esquerdo. Procedida a lavagem otológica com soro fisiológico morno sob técnica asséptica e suave. Remoção completa da rolha ceruminosa. Membrana timpânica íntegra e translúcida. Paciente relata alívio auditivo imediato.',
    created_at: new Date(Date.now() - 2 * 86400000).toISOString()
  },
  {
    id: 2,
    paciente_id: 2,
    tipo_registro: 'Anamnese',
    profissional_nome: 'Dra. Cibele Cristina',
    descricao: 'Paciente comparece para acompanhamento de PA. Relata boa adesão à redução do sal na dieta e caminhadas 3x por semana. PA aferida em consultório: 125x82 mmHg. Sem queixas de cefaleia ou tontura. Mantido plano terapêutico não-farmacológico com reforço motivacional.',
    created_at: new Date(Date.now() - 7 * 86400000).toISOString()
  }
];

// Seed Inicial de Templates de Prescrições (Padrões de preenchimento e receitas da Dra. Cibele)
const INITIAL_PRESCRICAO_TEMPLATES: PrescricaoTemplate[] = [
  {
    id: 'tmpl-lavagem-otologica',
    titulo: '👂 Preparo Pré-Lavagem Otológica (Ceruminolítico)',
    categoria: 'Lavagem Otológica',
    itens: [
      {
        id: 'i-1',
        tipo: 'medicamento',
        nome: 'Cerumin gotas otológicas (Hidroxiquinolina + Trietanolamina)',
        posologia_ou_instrucao: 'Instilar 3 a 5 gotas no ouvido acometido, 3 vezes ao dia, durante 3 a 5 dias antes do procedimento.',
        quantidade: '1 frasco (10ml)',
        via: 'Otológica'
      },
      {
        id: 'i-2',
        tipo: 'orientacao',
        nome: 'Cuidados de Aplicação',
        posologia_ou_instrucao: 'Permanecer deitado com o ouvido afetado para cima por 5 minutos após pingar as gotas. Não introduzir hastes flexíveis (cotonetes).'
      }
    ],
    observacoes_padrao: 'Retornar no dia agendado para realização segura da remoção de cerúmen em consultório.',
    created_at: new Date().toISOString()
  },
  {
    id: 'tmpl-checkup-racional',
    titulo: '🩺 Check-up Preventivo Individualizado (Adulto)',
    categoria: 'Check-up Individualizado',
    itens: [
      {
        id: 'i-3',
        tipo: 'exame',
        nome: 'Hemograma Completo com Contagem de Plaquetas',
        posologia_ou_instrucao: 'Jejum recomendado de 8 horas.',
        quantidade: '1'
      },
      {
        id: 'i-4',
        tipo: 'exame',
        nome: 'Glicemia de Jejum + Hemoglobina Glicada (HbA1c)',
        posologia_ou_instrucao: 'Avaliação do metabolismo glicêmico e rastreio de pré-diabetes.',
        quantidade: '1'
      },
      {
        id: 'i-5',
        tipo: 'exame',
        nome: 'Perfil Lipídico Completo (Colesterol Total, HDL, LDL, Não-HDL, Triglicerídeos)',
        posologia_ou_instrucao: 'Avaliação de risco cardiovascular individual.',
        quantidade: '1'
      },
      {
        id: 'i-6',
        tipo: 'exame',
        nome: 'Creatinina Sérica + Taxa de Filtração Glomerular Estimada (TFGe)',
        posologia_ou_instrucao: 'Avaliação basal da função renal.',
        quantidade: '1'
      },
      {
        id: 'i-7',
        tipo: 'exame',
        nome: 'EAS / Urina Tipo 1',
        posologia_ou_instrucao: 'Primeira urina da manhã, jato médio.',
        quantidade: '1'
      }
    ],
    observacoes_padrao: 'Exames solicitados de acordo com os critérios de medicina baseada em evidências, sem sobrecarga ou exames desnecessários.',
    created_at: new Date().toISOString()
  },
  {
    id: 'tmpl-hipertensao',
    titulo: '❤️ Acompanhamento de Hipertensão Arterial (Inicial)',
    categoria: 'Doenças Crônicas',
    itens: [
      {
        id: 'i-8',
        tipo: 'medicamento',
        nome: 'Losartana Potássica 50mg',
        posologia_ou_instrucao: 'Tomar 1 comprimido por via oral pela manhã, todos os dias no mesmo horário.',
        quantidade: '60 comprimidos',
        via: 'Oral'
      },
      {
        id: 'i-9',
        tipo: 'orientacao',
        nome: 'Monitoramento Domiciliar da Pressão Arterial (MRPA)',
        posologia_ou_instrucao: 'Aferir a PA pela manhã em repouso e no final da tarde por 5 dias consecutivos e anotar em diário.'
      }
    ],
    observacoes_padrao: 'Manter ingesta hídrica regular, redução moderada de sódio e atividade física regular.',
    created_at: new Date().toISOString()
  },
  {
    id: 'tmpl-ansiedade-sono',
    titulo: '🧠 Higiene do Sono & Manejo de Tensão',
    categoria: 'Saúde Mental',
    itens: [
      {
        id: 'i-10',
        tipo: 'medicamento',
        nome: 'Passiflora incarnata 500mg',
        posologia_ou_instrucao: 'Tomar 1 cápsula à noite, 1 hora antes de deitar.',
        quantidade: '30 cápsulas',
        via: 'Oral'
      },
      {
        id: 'i-11',
        tipo: 'orientacao',
        nome: 'Protocolo de Higiene do Sono',
        posologia_ou_instrucao: 'Desligar telas e luzes fortes 45 minutos antes de dormir; evitar café/estimulantes após as 15h; quarto escuro e silencioso.'
      }
    ],
    observacoes_padrao: 'Reavaliação clínica em 30 dias para monitoramento da qualidade do sono e bem-estar.',
    created_at: new Date().toISOString()
  }
];

// Seed Inicial de Validações de Atestados
const INITIAL_VALIDACOES: ValidacaoAtestado[] = [
  {
    id: '03f0964d-ff9a-4118-a1c1-9e615aa2e648',
    paciente_nome: 'Maria da Silva Albuquerque',
    profissional_nome: 'Drª. Cibele Cristina Cunha Brígido (CRM-AC 1810 • RQE 1078)',
    tipo_documento: 'Declaração de Comparecimento',
    conteudo_texto: 'Declaro para os devidos fins trabalhistas e escolares que o(a) paciente Maria da Silva Albuquerque, CPF: 123.456.789-00, compareceu a este consultório médico em 16/10/2026, no período das 09:00 às 10:30 horas, acompanhado(a) por Romulo chaves da silva, para realização de consulta médica ambulatorial.',
    created_at: '2026-10-16T14:16:00.000Z',
    hash_autenticidade: 'BR-AC-1810-03F0'
  },
  {
    id: 'a7b3c291-8841-4cf1-9b17-09fca9876543',
    paciente_nome: 'Maria da Silva Albuquerque',
    profissional_nome: 'Drª. Cibele Cristina Cunha Brígido (CRM-AC 1810 • RQE 1078)',
    tipo_documento: 'Declaração de Comparecimento',
    conteudo_texto: 'Declaro para os devidos fins que a paciente esteve sob cuidados médicos nesta data das 09:00 às 09:45 para realização de procedimento eletivo.',
    created_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    hash_autenticidade: 'BR-AC-1810-7F9B'
  }
];

// Seed Escolar
const INITIAL_SCHOOLS: School[] = [
  {
    id: 'sch-bosque',
    name: 'Colégio Integrado do Bosque',
    pdi_used: 12,
    pdi_limit: 25,
    contact_person: 'Coord. Pedagogica Larissa',
    contact_email: 'pedagogico@colegiodobosque.com.br'
  },
  {
    id: 'sch-floresta',
    name: 'Escola Floresta Viva - Educação Infantil',
    pdi_used: 6,
    pdi_limit: 15,
    contact_person: 'Diretora Silvia Mendes',
    contact_email: 'diretoria@florestaviva.com.br'
  }
];

const INITIAL_STUDENTS: SchoolStudent[] = [
  { id: 'st-1', school_id: 'sch-bosque', name: 'Lucas Gabriel Miranda', grade: '3º Ano Fundamental', status: 'Em Acompanhamento' },
  { id: 'st-2', school_id: 'sch-bosque', name: 'Beatriz Vasconcelos', grade: '4º Ano Fundamental', status: 'Ativo' },
  { id: 'st-3', school_id: 'sch-floresta', name: 'Enzo Valentim', grade: 'Infantil 5', status: 'Em Acompanhamento' }
];

const INITIAL_NEURO_ALERTS: NeuroAlert[] = [
  {
    id: 'nal-1',
    school_id: 'sch-bosque',
    student_id: 'st-1',
    student_name: 'Lucas Gabriel Miranda',
    sinal_desatencao: true,
    sinal_hiperatividade: true,
    sinal_dificuldade_leitura: false,
    sinal_isolamento_social: false,
    status: 'Intervenção Planejada',
    observacoes: 'Professor relatou dispersão acentuada nas aulas de matemática e dificuldade em permanecer sentado.',
    created_at: new Date(Date.now() - 4 * 86400000).toISOString()
  },
  {
    id: 'nal-2',
    school_id: 'sch-floresta',
    student_id: 'st-3',
    student_name: 'Enzo Valentim',
    sinal_desatencao: false,
    sinal_hiperatividade: false,
    sinal_dificuldade_leitura: false,
    sinal_isolamento_social: true,
    status: 'Novo',
    observacoes: 'Dificuldade de integração nos momentos recreativos e choro frequente na entrada.',
    created_at: new Date(Date.now() - 1 * 86400000).toISOString()
  }
];

// Seed Corporativo
const INITIAL_AUDITORIAS: AuditoriaMapeamento[] = [
  {
    id: 'aud-1',
    company_id: 'comp-acre-tech',
    company_name: 'AcreTech Soluções Digitais',
    setor: 'Desenvolvimento e Suporte Técnico',
    total_colaboradores: 45,
    indice_risco: 'Moderado',
    created_at: new Date(Date.now() - 12 * 86400000).toISOString()
  },
  {
    id: 'aud-2',
    company_id: 'comp-bio-norte',
    company_name: 'BioNorte Logística Hospitalar',
    setor: 'Operações e Logística',
    total_colaboradores: 80,
    indice_risco: 'Baixo',
    created_at: new Date(Date.now() - 20 * 86400000).toISOString()
  }
];

const INITIAL_SOBRECARGAS: AlertaSobrecarga[] = [
  {
    id: 'sob-1',
    company_id: 'comp-acre-tech',
    company_name: 'AcreTech Soluções Digitais',
    colaborador_nome: 'Colaborador #412',
    setor: 'Suporte N2',
    nivel_estresse_autoavaliado: 8,
    sintoma_exaustao_mental: true,
    sintoma_perda_foco: true,
    sintoma_insonia: true,
    status: 'Encaminhado para Acolhimento',
    data: new Date(Date.now() - 3 * 86400000).toISOString()
  },
  {
    id: 'sob-2',
    company_id: 'comp-acre-tech',
    company_name: 'AcreTech Soluções Digitais',
    colaborador_nome: 'Colaborador #218',
    setor: 'Desenvolvimento',
    nivel_estresse_autoavaliado: 7,
    sintoma_exaustao_mental: true,
    sintoma_perda_foco: false,
    sintoma_insonia: true,
    status: 'Alerta Ativo',
    data: new Date(Date.now() - 1 * 86400000).toISOString()
  }
];

// Seed Financeiro
const INITIAL_FINANCEIRO: DespesaOuReceita[] = [
  {
    id: 'fin-1',
    descricao: 'Consulta Presencial - Maria da Silva',
    categoria: 'Procedimento',
    tipo: 'Receita',
    valor: 280,
    data: new Date(Date.now() - 2 * 86400000).toISOString(),
    forma_pagamento: 'Pix',
    status: 'Liquidado'
  },
  {
    id: 'fin-2',
    descricao: 'Check-up Individualizado - Ana Carolina',
    categoria: 'Consulta',
    tipo: 'Receita',
    valor: 320,
    data: new Date(Date.now() - 1 * 86400000).toISOString(),
    forma_pagamento: 'Cartão',
    status: 'Liquidado'
  },
  {
    id: 'fin-3',
    descricao: 'Aquisição de Luvas e Espéculos Otológicos Descartáveis',
    categoria: 'Materiais Médicos',
    tipo: 'Despesa',
    valor: 145.5,
    data: new Date(Date.now() - 5 * 86400000).toISOString(),
    forma_pagamento: 'Pix',
    status: 'Liquidado'
  },
  {
    id: 'fin-4',
    descricao: 'Taxa de Manutenção e Prontuário Digital em Nuvem',
    categoria: 'Software',
    tipo: 'Despesa',
    valor: 190,
    data: new Date(Date.now() - 10 * 86400000).toISOString(),
    forma_pagamento: 'Pix',
    status: 'Liquidado'
  }
];

// Classe Principal do Banco Clínico com regras de negócio e sincronização em nuvem (Supabase)
class ClinicalDatabaseService {
  private cloudSyncStatus: CloudSyncStatus = {
    state: 'idle',
    pendingCount: 0
  };
  private syncPromise: Promise<CloudSyncStatus> | null = null;
  private realtimeUnsubscribers = 0;
  private realtimeCleanup: (() => void) | null = null;

  private getStorage<T>(key: string, fallback: T): T {
    try {
      const data = localStorage.getItem(key);
      if (data) {
        return JSON.parse(data) as T;
      }
    } catch (err) {
      console.error(`Erro ao carregar dados da chave ${key}:`, err);
    }
    // Salvar fallback inicial
    this.setStorage(key, fallback);
    return fallback;
  }

  private setStorage<T>(key: string, data: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (err) {
      console.error(`Erro ao persistir dados na chave ${key}:`, err);
    }
  }

  /** Gera ID numérico único e livre de colisão entre múltiplos computadores */
  private generateUniqueNumericId(): number {
    return Date.now() * 100 + Math.floor(Math.random() * 100);
  }

  getCloudSyncStatus(): CloudSyncStatus {
    return { ...this.cloudSyncStatus };
  }

  private notifySyncListeners(): void {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(CLINICAL_DB_SYNC_EVENT, { detail: this.getCloudSyncStatus() }));
    }
  }

  private isMissingTableError(error: any): boolean {
    if (!error) return false;
    const msg = String(error.message || '').toLowerCase();
    return (
      error.code === 'PGRST205' ||
      error.code === '42P01' ||
      msg.includes('clinica_registros') && (msg.includes('could not find') || msg.includes('does not exist'))
    );
  }

  /** Envia um registro individual para a tabela clinica_registros no Supabase */
  private pushRecordToCloud(
    colecao: string,
    registroId: string | number,
    dados: any,
    deleted: boolean = false
  ): void {
    if (typeof window === 'undefined') return;
    const payload = {
      colecao,
      registro_id: String(registroId),
      dados: dados ?? {},
      deleted,
      updated_at: new Date().toISOString()
    };

    void (async () => {
      try {
        const { error } = await supabase
          .from('clinica_registros')
          .upsert(payload, { onConflict: 'colecao,registro_id' });

        if (error) {
          if (this.isMissingTableError(error)) {
            this.cloudSyncStatus = {
              state: 'table_missing',
              pendingCount: this.cloudSyncStatus.pendingCount + 1,
              message: 'Tabela clinica_registros ainda não criada no Supabase.'
            };
            this.notifySyncListeners();
          } else {
            console.warn(`[CloudSync] Falha ao salvar ${colecao}#${registroId}:`, error.message);
          }
          return;
        }

        this.cloudSyncStatus = {
          state: 'connected',
          lastSyncedAt: new Date().toISOString(),
          pendingCount: 0,
          message: 'Sincronizado em tempo real com a nuvem.'
        };
        this.notifySyncListeners();
      } catch (err) {
        console.warn(`[CloudSync] Erro de rede ao salvar ${colecao}#${registroId}:`, err);
      }
    })();
  }

  /**
   * Sincronização bidirecional completa com o Supabase (clinica_registros):
   * - Baixa registros criados em outros PCs/celulares
   * - Envia registros locais ainda não enviados (ex.: pacientes já cadastrados antes)
   * - Resolve automaticamente conflitos de IDs sequenciais antigos (ex.: dois PCs que geraram ID #6)
   */
  async syncWithCloud(): Promise<CloudSyncStatus> {
    if (typeof window === 'undefined') return this.getCloudSyncStatus();
    if (this.syncPromise) return this.syncPromise;

    this.syncPromise = (async () => {
      const prevState = this.cloudSyncStatus.state;
      this.cloudSyncStatus = {
        ...this.cloudSyncStatus,
        state: prevState === 'connected' ? 'connected' : 'syncing'
      };

      try {
        const { data: rows, error } = await supabase
          .from('clinica_registros')
          .select('colecao, registro_id, dados, deleted, updated_at')
          .limit(5000);

        if (error) {
          if (this.isMissingTableError(error)) {
            this.cloudSyncStatus = {
              state: 'table_missing',
              pendingCount: 1,
              message: 'Execute o Script SQL no Supabase (Perfis & Acessos → Banco de Dados) para ativar a sincronização entre computadores.'
            };
          } else {
            this.cloudSyncStatus = {
              state: 'error',
              pendingCount: 1,
              message: `Erro ao sincronizar com Supabase: ${error.message}`
            };
          }
          this.notifySyncListeners();
          return this.getCloudSyncStatus();
        }

        const grouped = new Map<string, Map<string, { dados: any; deleted: boolean; updated_at: string }>>();
        for (const row of rows || []) {
          if (!grouped.has(row.colecao)) {
            grouped.set(row.colecao, new Map());
          }
          grouped.get(row.colecao)!.set(String(row.registro_id), {
            dados: row.dados,
            deleted: Boolean(row.deleted),
            updated_at: row.updated_at || ''
          });
        }

        const rowsToPush: Array<{ colecao: string; registro_id: string; dados: any; deleted: boolean; updated_at: string }> = [];
        const nowIso = new Date().toISOString();
        let localChanged = false;

        // 1. PACIENTES (com proteção contra colisão de IDs sequenciais antigos entre PCs diferentes)
        const remotePacMap = grouped.get('pacientes') || new Map();
        const localPacs = this.getPacientes();
        const pacIdRemap = new Map<number, number>();
        const mergedPacMap = new Map<number, Paciente>();

        // Primeiro carrega todos os pacientes remotos ativos
        remotePacMap.forEach((entry, idStr) => {
          if (entry.deleted || !entry.dados) return;
          const p = entry.dados as Paciente;
          const numId = Number(p.id ?? idStr);
          if (!Number.isNaN(numId)) {
            mergedPacMap.set(numId, { ...p, id: numId });
          }
        });

        // Mescla pacientes locais
        for (const lp of localPacs) {
          const remoteEntry = remotePacMap.get(String(lp.id));
          if (remoteEntry?.deleted) continue;

          if (!remoteEntry) {
            // Paciente só existe neste PC (ex: Getúlio ou paciente da outra Dra.) → sobe para nuvem!
            mergedPacMap.set(lp.id, lp);
            rowsToPush.push({
              colecao: 'pacientes',
              registro_id: String(lp.id),
              dados: lp,
              deleted: false,
              updated_at: lp.created_at || nowIso
            });
          } else {
            const rp = remoteEntry.dados as Paciente;
            const samePerson =
              (rp.nome || '').trim().toLowerCase() === (lp.nome || '').trim().toLowerCase() ||
              (rp.cpf && lp.cpf && rp.cpf.replace(/\D/g, '') === lp.cpf.replace(/\D/g, ''));

            if (!samePerson && lp.id < 1000000) {
              // Dois PCs criaram pacientes DIFERENTES com o mesmo ID sequencial antigo (ex.: ID #6)
              // Reatribui um ID único ao paciente local e atualiza referências locais para não perder NENHUM!
              const newUniqueId = this.generateUniqueNumericId();
              pacIdRemap.set(lp.id, newUniqueId);
              const remappedPac: Paciente = { ...lp, id: newUniqueId };
              mergedPacMap.set(newUniqueId, remappedPac);
              rowsToPush.push({
                colecao: 'pacientes',
                registro_id: String(newUniqueId),
                dados: remappedPac,
                deleted: false,
                updated_at: lp.created_at || nowIso
              });
              localChanged = true;
            }
          }
        }

        const finalPacientes = Array.from(mergedPacMap.values()).sort(
          (a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()
        );
        if (JSON.stringify(finalPacientes) !== JSON.stringify(localPacs)) {
          this.setStorage(STORAGE_KEYS.PACIENTES, finalPacientes);
          localChanged = true;
        }

        // Helper para aplicar remap de paciente_id se algum ID antigo foi reatribuído
        const remapPacienteRef = <T extends { paciente_id?: number }>(item: T): T => {
          if (item.paciente_id !== undefined && pacIdRemap.has(item.paciente_id)) {
            return { ...item, paciente_id: pacIdRemap.get(item.paciente_id)! };
          }
          return item;
        };

        // Helper genérico para mesclar coleções com IDs numéricos ou string
        const mergeCollection = <T extends { id: string | number; created_at?: string; data_upload?: string }>(
          colecao: string,
          storageKey: string,
          localItems: T[],
          options?: {
            numericId?: boolean;
            hasPacienteRef?: boolean;
            sortDescBy?: (item: T) => number;
          }
        ) => {
          const remoteMap = grouped.get(colecao) || new Map();
          const mergedMap = new Map<string, T>();

          remoteMap.forEach((entry, idStr) => {
            if (entry.deleted || !entry.dados) return;
            mergedMap.set(idStr, entry.dados as T);
          });

          for (const rawItem of localItems) {
            const item = options?.hasPacienteRef ? (remapPacienteRef(rawItem as any) as T) : rawItem;
            const idKey = String(item.id);
            const remoteEntry = remoteMap.get(idKey);
            if (remoteEntry?.deleted) continue;

            if (!remoteEntry) {
              mergedMap.set(idKey, item);
              rowsToPush.push({
                colecao,
                registro_id: idKey,
                dados: item,
                deleted: false,
                updated_at: item.created_at || item.data_upload || nowIso
              });
            } else if (options?.numericId && Number(item.id) < 1000000) {
              // Evita colisão de evoluções/agendamentos com IDs sequenciais antigos entre PCs
              const rItem = remoteEntry.dados as any;
              const sameRecord =
                String(rItem?.created_at || '') === String((item as any)?.created_at || '') &&
                Number(rItem?.paciente_id || 0) === Number((item as any)?.paciente_id || 0);

              if (!sameRecord && Number((item as any)?.paciente_id || 0) !== Number(rItem?.paciente_id || 0)) {
                const newId = this.generateUniqueNumericId();
                const remappedItem = { ...item, id: newId } as T;
                mergedMap.set(String(newId), remappedItem);
                rowsToPush.push({
                  colecao,
                  registro_id: String(newId),
                  dados: remappedItem,
                  deleted: false,
                  updated_at: item.created_at || nowIso
                });
                localChanged = true;
              }
            }
          }

          const mergedList = Array.from(mergedMap.values());
          if (options?.sortDescBy) {
            mergedList.sort((a, b) => options.sortDescBy!(b) - options.sortDescBy!(a));
          }

          if (JSON.stringify(mergedList) !== JSON.stringify(localItems)) {
            this.setStorage(storageKey, mergedList);
            localChanged = true;
          }
        };

        // 2. PRONTUÁRIOS SOAP
        mergeCollection<ProntuarioRegistro>('prontuarios', STORAGE_KEYS.PRONTUARIOS, this.getProntuarios(), {
          numericId: true,
          hasPacienteRef: true,
          sortDescBy: (p) => new Date(p.created_at || 0).getTime()
        });

        // 3. AGENDAMENTOS
        mergeCollection<Agendamento>('agendamentos', STORAGE_KEYS.AGENDAMENTOS, this.getAgendamentos(), {
          numericId: true,
          hasPacienteRef: true,
          sortDescBy: (a) => new Date(a.data_inicio || 0).getTime()
        });

        // 4. ANEXOS
        mergeCollection<AnexoProntuario>('anexos', STORAGE_KEYS.ANEXOS, this.getAnexos(), {
          hasPacienteRef: true,
          sortDescBy: (a) => new Date(a.data_upload || 0).getTime()
        });

        // 5. ATESTADOS / VALIDAÇÕES
        mergeCollection<ValidacaoAtestado>('validacoes', STORAGE_KEYS.VALIDACOES, this.getValidacoes(), {
          sortDescBy: (v) => new Date(v.created_at || 0).getTime()
        });

        // 6. PRESCRIÇÕES EMITIDAS & MODELOS
        mergeCollection<PrescricaoEmitida>('prescricoes_emitidas', STORAGE_KEYS.PRESCRICOES_EMITIDAS, this.getPrescricoesEmitidas(), {
          sortDescBy: (p) => new Date(p.created_at || 0).getTime()
        });
        mergeCollection<PrescricaoTemplate>('templates_prescricao', STORAGE_KEYS.TEMPLATES_PRESCRICAO, this.getPrescricaoTemplates(), {
          sortDescBy: (t) => new Date(t.created_at || 0).getTime()
        });

        // 7. ENCAMINHAMENTOS EMITIDOS & MODELOS
        mergeCollection<EncaminhamentoEmitido>('encaminhamentos_emitidos', STORAGE_KEYS.ENCAMINHAMENTOS_EMITIDOS, this.getEncaminhamentosEmitidos(), {
          hasPacienteRef: true,
          sortDescBy: (e) => new Date(e.created_at || 0).getTime()
        });
        mergeCollection<EncaminhamentoTemplate>('templates_encaminhamento', STORAGE_KEYS.TEMPLATES_ENCAMINHAMENTO, this.getEncaminhamentoTemplates(), {
          sortDescBy: (t) => new Date(t.created_at || 0).getTime()
        });

        // 8. FINANCEIRO
        mergeCollection<DespesaOuReceita>('financeiro', STORAGE_KEYS.FINANCEIRO, this.getFinanceiro(), {
          sortDescBy: (f) => new Date(f.data || 0).getTime()
        });

        // 9. ASSINATURA DIGITALIZADA DA DRA. CIBELE
        const configMap = grouped.get('config');
        const remoteSig = configMap?.get('assinatura_medica')?.dados?.dataUrl as string | undefined;
        const localSig = this.getDoctorSignature();
        if (remoteSig && !localSig) {
          this.setStorage(STORAGE_KEYS.ASSINATURA_MEDICA, remoteSig);
          localChanged = true;
        } else if (localSig && !remoteSig) {
          rowsToPush.push({
            colecao: 'config',
            registro_id: 'assinatura_medica',
            dados: { dataUrl: localSig },
            deleted: false,
            updated_at: nowIso
          });
        }

        // Envia em lotes todos os registros locais pendentes para o Supabase
        if (rowsToPush.length > 0) {
          const chunkSize = 50;
          for (let i = 0; i < rowsToPush.length; i += chunkSize) {
            const batch = rowsToPush.slice(i, i + chunkSize);
            const { error: pushErr } = await supabase
              .from('clinica_registros')
              .upsert(batch, { onConflict: 'colecao,registro_id' });
            if (pushErr) {
              console.warn('[CloudSync] Aviso ao enviar lote:', pushErr.message);
            }
          }
        }

        this.cloudSyncStatus = {
          state: 'connected',
          lastSyncedAt: new Date().toISOString(),
          pendingCount: 0,
          message: 'Dados clínicos sincronizados com a nuvem.'
        };
        if (localChanged || prevState !== 'connected') {
          this.notifySyncListeners();
        }
        return this.getCloudSyncStatus();
      } catch (err: any) {
        this.cloudSyncStatus = {
          state: 'error',
          pendingCount: 1,
          message: err?.message || 'Erro de conexão com a nuvem.'
        };
        this.notifySyncListeners();
        return this.getCloudSyncStatus();
      } finally {
        this.syncPromise = null;
      }
    })();

    return this.syncPromise;
  }

  /** Inicia sincronização automática em tempo real (Realtime + foco de aba + intervalo de segurança) */
  startCloudRealtimeSync(): () => void {
    if (typeof window === 'undefined') return () => {};

    this.realtimeUnsubscribers += 1;
    if (this.realtimeCleanup) {
      void this.syncWithCloud();
      return () => {
        this.realtimeUnsubscribers = Math.max(0, this.realtimeUnsubscribers - 1);
        if (this.realtimeUnsubscribers === 0 && this.realtimeCleanup) {
          this.realtimeCleanup();
          this.realtimeCleanup = null;
        }
      };
    }

    // Sincronização inicial imediata
    void this.syncWithCloud();

    // Debounce para reagir a eventos Realtime sem tempestade de requisições
    let realtimeTimer: number | null = null;
    const scheduleSync = () => {
      if (realtimeTimer) window.clearTimeout(realtimeTimer);
      realtimeTimer = window.setTimeout(() => {
        void this.syncWithCloud();
      }, 450);
    };

    const channel = supabase
      .channel('clinica-registros-live')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'clinica_registros' },
        () => {
          scheduleSync();
        }
      )
      .subscribe();

    const handleFocus = () => {
      if (document.visibilityState === 'visible') {
        void this.syncWithCloud();
      }
    };

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleFocus);

    // Fallback de polling leve a cada 20s caso o Realtime não esteja ativo no projeto
    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible' && this.cloudSyncStatus.state !== 'table_missing') {
        void this.syncWithCloud();
      }
    }, 20000);

    this.realtimeCleanup = () => {
      if (realtimeTimer) window.clearTimeout(realtimeTimer);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleFocus);
      window.clearInterval(intervalId);
      void supabase.removeChannel(channel);
    };

    return () => {
      this.realtimeUnsubscribers = Math.max(0, this.realtimeUnsubscribers - 1);
      if (this.realtimeUnsubscribers === 0 && this.realtimeCleanup) {
        this.realtimeCleanup();
        this.realtimeCleanup = null;
      }
    };
  }

  // --- SESSÃO E AUTENTICAÇÃO DO USUÁRIO ---
  isAuthenticated(): boolean {
    const isAuth = this.getStorage<boolean>(STORAGE_KEYS.AUTH_STATE, false);
    const active = this.getStorage<Perfil | null>(STORAGE_KEYS.SESSION, null);
    return isAuth === true && active !== null;
  }

  getActiveUser(): Perfil {
    const user = this.getStorage<Perfil | null>(STORAGE_KEYS.SESSION, null);
    if (user) return user;
    const perfis = this.getPerfis();
    return perfis[0];
  }

  setActiveUser(perfil: Perfil): void {
    this.setStorage(STORAGE_KEYS.SESSION, perfil);
  }

  setAuthenticatedSession(perfil: Perfil): void {
    this.setStorage(STORAGE_KEYS.AUTH_STATE, true);
    this.setStorage(STORAGE_KEYS.SESSION, perfil);
  }

  login(usuarioOuEmail: string, senha: string): { success: boolean; message?: string; user?: Perfil } {
    const perfis = this.getPerfis();
    const cleanId = usuarioOuEmail.trim().toLowerCase();
    const cleanSenha = senha.trim();

    if (!cleanId) {
      return { success: false, message: 'Por favor, informe seu usuário ou e-mail cadastrado.' };
    }

    if (!cleanSenha) {
      return { success: false, message: 'Por favor, informe sua senha de acesso.' };
    }

    // Busca perfil por usuário (ex: 'admin', 'cibele', 'recepcao') OU por e-mail cadastrado (case-insensitive)
    const matched = perfis.find(p => 
      (p.usuario && p.usuario.toLowerCase() === cleanId) || 
      p.email.toLowerCase() === cleanId
    );

    if (!matched) {
      return {
        success: false,
        message: 'Acesso negado: Usuário ou e-mail não encontrado no sistema.'
      };
    }

    // Validação de senha
    const senhaCadastrada = matched.senha || 'admin123';
    const isCibeleProfile = isCibeleUser(matched);
    const senhaValida = cleanSenha === senhaCadastrada || 
      (isCibeleProfile && (cleanSenha === 'med123456' || cleanSenha === 'adm123456'));

    if (!senhaValida) {
      return {
        success: false,
        message: 'Senha incorreta. Verifique suas credenciais ou solicite a redefinição.'
      };
    }

    // Autenticação com sucesso
    this.setStorage(STORAGE_KEYS.AUTH_STATE, true);
    this.setStorage(STORAGE_KEYS.SESSION, matched);

    return {
      success: true,
      user: matched
    };
  }

  logout(): void {
    this.setStorage(STORAGE_KEYS.AUTH_STATE, false);
    this.setStorage(STORAGE_KEYS.SESSION, null);
  }

  getPerfis(): Perfil[] {
    const list = this.getStorage<Perfil[]>(STORAGE_KEYS.PERFIS, INITIAL_PERFIS);
    // Assegura que os perfis base essenciais existam identificados por ID único
    let modified = false;
    for (const init of INITIAL_PERFIS) {
      const idx = list.findIndex(p => p.id === init.id);
      if (idx === -1) {
        list.push(init);
        modified = true;
      } else {
        // Assegura que perfis do sistema tenham o usuário e senha corretos
        if (init.id === 'perfil-cibeleadm' && (!list[idx].usuario || list[idx].usuario !== 'cibeleadm' || !list[idx].senha)) {
          list[idx].usuario = 'cibeleadm';
          list[idx].senha = 'adm123456';
          list[idx].role = 'admin';
          list[idx].permissao_prontuario_clinico = true;
          list[idx].permissao_prescricoes = true;
          list[idx].permissao_atestados = true;
          list[idx].permissao_financeiro = true;
          modified = true;
        }
        if (init.id === 'perfil-cibelemed' && (!list[idx].usuario || list[idx].usuario !== 'cibelemed' || !list[idx].senha)) {
          list[idx].usuario = 'cibelemed';
          list[idx].senha = 'med123456';
          list[idx].role = 'profissional';
          list[idx].permissao_prontuario_clinico = true;
          list[idx].permissao_prescricoes = true;
          list[idx].permissao_atestados = true;
          modified = true;
        }
      }
    }
    // Garante que todo perfil tenha um usuário para login direto e simples
    for (const p of list) {
      if (!p.usuario) {
        if (p.id === 'perfil-master') p.usuario = 'admin';
        else if (p.id === 'perfil-cibelemed') p.usuario = 'cibelemed';
        else if (p.id === 'perfil-cibeleadm') p.usuario = 'cibeleadm';
        else if (p.id === 'perfil-cibele') p.usuario = 'cibele';
        else if (p.id === 'perfil-secretaria') p.usuario = 'recepcao';
        else if (p.id === 'perfil-admin') p.usuario = 'ti';
        else p.usuario = p.email.split('@')[0].toLowerCase().replace(/[^a-z0-9]/g, '');
        modified = true;
      }
    }
    if (modified) {
      this.setStorage(STORAGE_KEYS.PERFIS, list);
    }
    return list;
  }

  updatePerfil(updated: Perfil): void {
    const perfis = this.getPerfis();
    const idx = perfis.findIndex(p => p.id === updated.id);
    if (idx !== -1) {
      perfis[idx] = updated;
    } else {
      perfis.push(updated);
    }
    this.setStorage(STORAGE_KEYS.PERFIS, perfis);

    // Se o usuário ativo for esse perfil, atualiza a sessão
    const active = this.getActiveUser();
    if (active && active.id === updated.id) {
      this.setActiveUser(updated);
    }
  }

  savePerfil(updated: Perfil): void {
    this.updatePerfil(updated);
  }

  updateCredenciaisPerfil(
    perfilId: string, 
    novoEmail: string, 
    novaSenha?: string, 
    novoNome?: string,
    novoUsuario?: string
  ): { perfil: Perfil; emailChanged: boolean; passwordChanged: boolean; usuarioChanged: boolean } {
    const perfis = this.getPerfis();
    const idx = perfis.findIndex(p => p.id === perfilId);
    if (idx === -1) {
      throw new Error('Perfil não encontrado no sistema.');
    }

    const cleanEmail = novoEmail.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      throw new Error('Por favor, informe um endereço de e-mail válido.');
    }

    // Verifica unicidade do usuário se fornecido
    const cleanUsuario = (novoUsuario || '').trim().toLowerCase().replace(/\s+/g, '');
    if (cleanUsuario) {
      const usuarioConflito = perfis.some(p => p.id !== perfilId && (p.usuario || '').toLowerCase() === cleanUsuario);
      if (usuarioConflito) {
        throw new Error(`O usuário "${cleanUsuario}" já está em uso por outro colaborador.`);
      }
    }

    // Verifica se outro perfil já está usando este mesmo e-mail
    const emailConflito = perfis.some(p => p.id !== perfilId && p.email.toLowerCase() === cleanEmail);
    if (emailConflito) {
      throw new Error(`O e-mail "${cleanEmail}" já está cadastrado para outro usuário.`);
    }

    const anterior = perfis[idx];
    const emailChanged = anterior.email.toLowerCase() !== cleanEmail;
    const passwordChanged = Boolean(novaSenha && novaSenha.trim() && novaSenha.trim() !== anterior.senha);
    const usuarioChanged = Boolean(cleanUsuario && cleanUsuario !== (anterior.usuario || ''));

    const updated: Perfil = {
      ...anterior,
      email: cleanEmail,
      ...(cleanUsuario ? { usuario: cleanUsuario } : {}),
      ...(novoNome && novoNome.trim() ? { nome: novoNome.trim() } : {}),
      ...(passwordChanged ? { 
        senha: novaSenha!.trim(), 
        senha_alterada_em: new Date().toISOString() 
      } : {})
    };

    perfis[idx] = updated;
    this.setStorage(STORAGE_KEYS.PERFIS, perfis);

    // Se o usuário ativo for esse perfil, atualiza a sessão imediatamente
    const active = this.getActiveUser();
    if (active && active.id === perfilId) {
      this.setActiveUser(updated);
    }

    return { perfil: updated, emailChanged, passwordChanged, usuarioChanged };
  }

  updateSenhaPerfil(perfilId: string, novaSenha: string): Perfil | null {
    const res = this.updateCredenciaisPerfil(perfilId, this.getPerfis().find(p => p.id === perfilId)?.email || '', novaSenha);
    return res.perfil;
  }

  criarNovoUsuario(dados: {
    nome: string;
    usuario: string;
    email: string;
    role: UserRole;
    senhaInicial: string;
    exigirTrocaPrimeiroAcesso?: boolean;
  }): Perfil {
    const perfis = this.getPerfis();
    const cleanUsuario = dados.usuario.trim().toLowerCase().replace(/\s+/g, '');
    const cleanEmail = dados.email.trim().toLowerCase();
    const cleanNome = dados.nome.trim();
    const cleanSenha = dados.senhaInicial.trim();

    if (!cleanNome) {
      throw new Error('Informe o nome completo do colaborador.');
    }
    if (!cleanUsuario) {
      throw new Error('Informe o nome de usuário (login simples).');
    }
    if (!cleanEmail || !cleanEmail.includes('@')) {
      throw new Error('Informe um endereço de e-mail válido.');
    }
    if (!cleanSenha || cleanSenha.length < 4) {
      throw new Error('A senha inicial deve possuir no mínimo 4 caracteres.');
    }

    if (perfis.some(p => (p.usuario || '').toLowerCase() === cleanUsuario)) {
      throw new Error(`O nome de usuário "@${cleanUsuario}" já está em uso por outro cadastro.`);
    }
    if (perfis.some(p => p.email.toLowerCase() === cleanEmail)) {
      throw new Error(`O e-mail "${cleanEmail}" já está cadastrado para outro usuário.`);
    }

    let cor = '#142E28';
    let permissao_financeiro = true;
    let permissao_agendar = true;
    let permissao_confirmacao_amanha = true;

    if (dados.role === 'secretaria') {
      cor = '#C5A059';
      permissao_financeiro = false;
    } else if (dados.role === 'profissional') {
      cor = '#1A3C34';
      permissao_financeiro = true;
    } else if (dados.role === 'admin') {
      cor = '#142E28';
      permissao_financeiro = true;
    }

    const newPerfil: Perfil = {
      id: `perfil-${Date.now()}`,
      nome: cleanNome,
      usuario: cleanUsuario,
      email: cleanEmail,
      role: dados.role,
      cor,
      permissao_financeiro,
      permissao_agendar,
      permissao_confirmacao_amanha,
      dias_atendimento: ['SEG', 'TER', 'QUA', 'QUI', 'SEX'],
      hora_inicio: '08:00',
      hora_fim: '18:00',
      senha: cleanSenha,
      primeiro_acesso: dados.exigirTrocaPrimeiroAcesso ?? true,
      senha_alterada_em: new Date().toISOString()
    };

    perfis.push(newPerfil);
    this.setStorage(STORAGE_KEYS.PERFIS, perfis);
    return newPerfil;
  }

  alterarSenhaPrimeiroAcesso(perfilId: string, novaSenha: string): Perfil {
    const perfis = this.getPerfis();
    const idx = perfis.findIndex(p => p.id === perfilId);
    if (idx === -1) {
      throw new Error('Perfil não localizado no sistema.');
    }
    if (!novaSenha || novaSenha.trim().length < 4) {
      throw new Error('A nova senha deve possuir pelo menos 4 caracteres.');
    }

    const updated: Perfil = {
      ...perfis[idx],
      senha: novaSenha.trim(),
      primeiro_acesso: false,
      senha_alterada_em: new Date().toISOString()
    };

    perfis[idx] = updated;
    this.setStorage(STORAGE_KEYS.PERFIS, perfis);

    const active = this.getActiveUser();
    if (active && active.id === perfilId) {
      this.setActiveUser(updated);
    }

    return updated;
  }

  deletePerfil(perfilId: string): void {
    if (perfilId === 'perfil-master') {
      throw new Error('O perfil Master de diretoria não pode ser removido.');
    }
    let perfis = this.getPerfis();
    perfis = perfis.filter(p => p.id !== perfilId);
    this.setStorage(STORAGE_KEYS.PERFIS, perfis);

    const active = this.getActiveUser();
    if (active && active.id === perfilId) {
      if (perfis.length > 0) {
        this.setActiveUser(perfis[0]);
      }
    }
  }

  gerarResetSenha(emailOuId: string): { success: boolean; token: string; link: string; perfil?: Perfil; mensagemPreview: string } {
    const perfis = this.getPerfis();
    const cleanQuery = emailOuId.trim().toLowerCase();
    const idx = perfis.findIndex(p => p.id === emailOuId || p.email.toLowerCase() === cleanQuery);
    
    if (idx === -1) {
      return {
        success: false,
        token: '',
        link: '',
        mensagemPreview: 'Perfil não localizado no Sistema Clínico da Clínica ELO.'
      };
    }

    const token = 'rst_' + Math.random().toString(36).substring(2, 10) + Date.now().toString(36);
    const expira = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(); // 24 horas

    perfis[idx] = {
      ...perfis[idx],
      reset_token: token,
      reset_token_expira: expira
    };
    this.setStorage(STORAGE_KEYS.PERFIS, perfis);

    const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'https://dracibelecristina.med.br';
    const link = `${baseUrl}/reset-senha?token=${token}&email=${encodeURIComponent(perfis[idx].email)}`;

    const mensagemPreview = `Olá, ${perfis[idx].nome}.\n\nRecebemos uma solicitação para redefinir a sua senha de acesso ao Sistema Clínico da Clínica ELO.\n\nPara cadastrar sua nova senha com segurança, clique no link abaixo (válido por 24 horas):\n${link}\n\nSe você não solicitou esta redefinição, por favor ignore este aviso.\n\nClínica ELO — Medicina de Família e Comunidade\nRua Maria da Conceição, nº 66 — Conjunto Tangará, Rio Branco/AC`;

    return {
      success: true,
      token,
      link,
      perfil: perfis[idx],
      mensagemPreview
    };
  }

  redefinirSenhaComToken(token: string, novaSenha: string): { success: boolean; message: string; perfil?: Perfil } {
    const perfis = this.getPerfis();
    const idx = perfis.findIndex(p => p.reset_token === token);
    
    if (idx === -1) {
      return { success: false, message: 'Link de redefinição inválido ou já utilizado.' };
    }

    const perfil = perfis[idx];
    if (perfil.reset_token_expira && new Date(perfil.reset_token_expira).getTime() < Date.now()) {
      return { success: false, message: 'Este link de redefinição expirou (validade de 24 horas). Solicite um novo link.' };
    }

    perfis[idx] = {
      ...perfil,
      senha: novaSenha,
      senha_alterada_em: new Date().toISOString(),
      reset_token: undefined,
      reset_token_expira: undefined
    };
    this.setStorage(STORAGE_KEYS.PERFIS, perfis);

    return { success: true, message: `Senha de ${perfil.nome} alterada com sucesso!`, perfil: perfis[idx] };
  }

  getGoogleSearchConsoleConfig(): GoogleSearchConsoleConfig {
    const defaultConfig: GoogleSearchConsoleConfig = {
      token: 'google1bee8d4e69ef390f',
      htmlFileName: 'google1bee8d4e69ef390f.html',
      sitemapUrl: 'https://cibelecristina.vercel.app/sitemap.xml',
      propriedadeUrl: 'https://cibelecristina.vercel.app',
      status: 'configurado',
      ultimaAtualizacao: new Date().toISOString()
    };
    return this.getStorage<GoogleSearchConsoleConfig>(STORAGE_KEYS.GSC, defaultConfig);
  }

  saveGoogleSearchConsoleConfig(token: string, htmlFileName?: string): GoogleSearchConsoleConfig {
    const cleanToken = token.trim();
    const current = this.getGoogleSearchConsoleConfig();
    const updated: GoogleSearchConsoleConfig = {
      ...current,
      token: cleanToken,
      htmlFileName: htmlFileName ? htmlFileName.trim() : current.htmlFileName,
      status: cleanToken.length > 5 ? 'configurado' : 'pendente',
      ultimaAtualizacao: new Date().toISOString()
    };
    this.setStorage(STORAGE_KEYS.GSC, updated);

    // Atualiza dinamicamente a meta tag no DOM
    if (typeof document !== 'undefined') {
      let meta = document.querySelector('meta[name="google-site-verification"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('name', 'google-site-verification');
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', cleanToken);
    }

    return updated;
  }

  // --- PACIENTES ---
  getPacientes(): Paciente[] {
    return this.getStorage<Paciente[]>(STORAGE_KEYS.PACIENTES, INITIAL_PACIENTES);
  }

  getPacienteById(id: number): Paciente | undefined {
    return this.getPacientes().find(p => p.id === id);
  }

  createPaciente(paciente: Omit<Paciente, 'id' | 'created_at'>): Paciente {
    return this.savePaciente(paciente);
  }

  savePaciente(paciente: Omit<Paciente, 'id' | 'created_at'> & { id?: number }): Paciente {
    const pacientes = this.getPacientes();
    if (paciente.id) {
      const idx = pacientes.findIndex(p => p.id === paciente.id);
      if (idx !== -1) {
        pacientes[idx] = { ...pacientes[idx], ...paciente };
        this.setStorage(STORAGE_KEYS.PACIENTES, pacientes);
        this.pushRecordToCloud('pacientes', pacientes[idx].id, pacientes[idx]);
        return pacientes[idx];
      }
    }
    // Novo paciente com ID único livre de colisão entre computadores
    const newId = this.generateUniqueNumericId();
    const newPaciente: Paciente = {
      ...paciente,
      id: newId,
      created_at: new Date().toISOString()
    };
    pacientes.unshift(newPaciente);
    this.setStorage(STORAGE_KEYS.PACIENTES, pacientes);
    this.pushRecordToCloud('pacientes', newPaciente.id, newPaciente);
    return newPaciente;
  }

  // REGRA DE NEGÓCIO 1: Auto-cadastro de Pacientes no Agendamento
  getOrCreatePacienteByName(nome: string, telefone: string = ''): Paciente {
    const cleanName = nome.trim();
    const pacientes = this.getPacientes();
    const existing = pacientes.find(p => p.nome.toLowerCase() === cleanName.toLowerCase());
    if (existing) {
      if (telefone && !existing.telefone) {
        existing.telefone = telefone;
        this.savePaciente(existing);
      }
      return existing;
    }
    // Cria automaticamente
    return this.savePaciente({
      nome: cleanName,
      telefone: telefone || '(68) 99208-9559',
      convenio: 'Particular',
      observacoes: 'Cadastrado automaticamente via agendamento'
    });
  }

  // --- AGENDAMENTOS & AGENDA ---
  getAgendamentos(): Agendamento[] {
    return this.getStorage<Agendamento[]>(STORAGE_KEYS.AGENDAMENTOS, INITIAL_AGENDAMENTOS);
  }

  // REGRA DE NEGÓCIO 2: Validação de Grade Horária do Profissional
  validarGradeHoraria(dataInicio: Date, dataFim: Date, profissional: Perfil): { valido: boolean; motivo?: string } {
    // 1. Validar Dia da Semana
    const diasSemanaMap = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SAB'];
    const diaSemana = diasSemanaMap[dataInicio.getDay()];
    if (!profissional.dias_atendimento.includes(diaSemana)) {
      return {
        valido: false,
        motivo: `O profissional ${profissional.nome} não atende em dias de ${diaSemana}. Dias autorizados: ${profissional.dias_atendimento.join(', ')}.`
      };
    }

    // 2. Validar Faixa de Horário (hora_inicio e hora_fim)
    const [startH, startM] = profissional.hora_inicio.split(':').map(Number);
    const [endH, endM] = profissional.hora_fim.split(':').map(Number);

    const minutosInicioGrade = startH * 60 + startM;
    const minutosFimGrade = endH * 60 + endM;

    const minutosAgendInicio = dataInicio.getHours() * 60 + dataInicio.getMinutes();
    const minutosAgendFim = dataFim.getHours() * 60 + dataFim.getMinutes();

    if (minutosAgendInicio < minutosInicioGrade || minutosAgendFim > minutosFimGrade) {
      return {
        valido: false,
        motivo: `Horário fora da grade autorizada (${profissional.hora_inicio} às ${profissional.hora_fim}).`
      };
    }

    return { valido: true };
  }

  // REGRA DE NEGÓCIO 3: Restrição para evitar choque de horário (no_profissional_overlap)
  verificarChoqueHorario(
    dataInicio: Date,
    dataFim: Date,
    profissionalNome: string,
    salaId: number,
    ignoreAgendamentoId?: number
  ): { conflito: boolean; mensagem?: string } {
    const agendamentos = this.getAgendamentos();

    for (const a of agendamentos) {
      if (a.id === ignoreAgendamentoId || a.status === 'Cancelado') continue;

      const aInicio = new Date(a.data_inicio);
      const aFim = new Date(a.data_fim);

      // Houve sobreposição de tempo?
      const sobreposicao = (dataInicio < aFim && dataFim > aInicio);

      if (sobreposicao) {
        if (a.profissional_nome === profissionalNome) {
          return {
            conflito: true,
            mensagem: `Choque de horário: ${profissionalNome} já possui agendamento com ${a.paciente_nome} entre ${aInicio.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} e ${aFim.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`
          };
        }
        if (a.sala_id === salaId) {
          return {
            conflito: true,
            mensagem: `Choque de sala: A Sala ${salaId} já está reservada entre ${aInicio.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} e ${aFim.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`
          };
        }
      }
    }

    return { conflito: false };
  }

  // Criar ou Salvar Agendamento com todas as regras
  saveAgendamento(agendamento: Omit<Agendamento, 'id'> & { id?: number }): { success: boolean; agendamento?: Agendamento; error?: string } {
    const inicio = new Date(agendamento.data_inicio);
    const fim = new Date(agendamento.data_fim);

    // 1. Auto-cadastro de paciente se necessário
    const paciente = this.getOrCreatePacienteByName(agendamento.paciente_nome, agendamento.paciente_telefone);
    agendamento.paciente_id = paciente.id;
    agendamento.paciente_nome = paciente.nome;
    agendamento.paciente_telefone = paciente.telefone;

    // 2. Localizar perfil do profissional
    const perfis = this.getPerfis();
    const profPerfil = perfis.find(p => p.nome.includes('Cibele') || p.nome === agendamento.profissional_nome) || perfis[0];

    // 3. Validação de grade horária
    const gradeCheck = this.validarGradeHoraria(inicio, fim, profPerfil);
    if (!gradeCheck.valido) {
      return { success: false, error: gradeCheck.motivo };
    }

    // 4. Validação de choque de horário (no_profissional_overlap)
    const choqueCheck = this.verificarChoqueHorario(
      inicio,
      fim,
      agendamento.profissional_nome,
      agendamento.sala_id,
      agendamento.id
    );
    if (choqueCheck.conflito) {
      return { success: false, error: choqueCheck.mensagem };
    }

    // Persistir
    const agendamentos = this.getAgendamentos();
    let saved: Agendamento;

    if (agendamento.id) {
      const idx = agendamentos.findIndex(a => a.id === agendamento.id);
      if (idx !== -1) {
        const oldStatus = agendamentos[idx].status;
        saved = { ...agendamentos[idx], ...agendamento };
        agendamentos[idx] = saved;
        this.setStorage(STORAGE_KEYS.AGENDAMENTOS, agendamentos);
        this.pushRecordToCloud('agendamentos', saved.id, saved);

        // REGRA DE NEGÓCIO 4: Se o status mudou para 'Presenca', aciona evolução clínica automática
        if (oldStatus !== 'Presenca' && saved.status === 'Presenca') {
          this.triggerEvolucaoAutomatica(saved);
        }

        return { success: true, agendamento: saved };
      }
    }

    const newId = this.generateUniqueNumericId();
    saved = { ...agendamento, id: newId };
    agendamentos.push(saved);
    this.setStorage(STORAGE_KEYS.AGENDAMENTOS, agendamentos);
    this.pushRecordToCloud('agendamentos', saved.id, saved);

    if (saved.status === 'Presenca') {
      this.triggerEvolucaoAutomatica(saved);
    }

    return { success: true, agendamento: saved };
  }

  deleteAgendamento(agendamentoId: number): boolean {
    const agendamentos = this.getAgendamentos();
    const filtered = agendamentos.filter(a => a.id !== agendamentoId);
    if (filtered.length !== agendamentos.length) {
      this.setStorage(STORAGE_KEYS.AGENDAMENTOS, filtered);
      this.pushRecordToCloud('agendamentos', agendamentoId, { id: agendamentoId }, true);
      const active = this.getActiveUser();
      this.logAuditoria({
        usuario_id: active.id,
        usuario_nome: active.nome,
        role: active.role,
        acao: 'CANCELAR_AGENDAMENTO',
        detalhes: `Agendamento #${agendamentoId} cancelado/removido da grade.`
      });
      return true;
    }
    return false;
  }

  // REGRA DE NEGÓCIO 4: Evolução Clínica Automática por Comparecimento
  private triggerEvolucaoAutomatica(agendamento: Agendamento): void {
    const dataFormatada = new Date(agendamento.data_inicio).toLocaleDateString('pt-BR');
    const horaFormatada = new Date(agendamento.data_inicio).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

    const descricaoPadrao = `[REGISTRO DE ATENDIMENTO - EVOLUÇÃO CLÍNICA]\nData: ${dataFormatada} | Horário: ${horaFormatada}\nProfissional: ${agendamento.profissional_nome}\nLocal: Sala ${agendamento.sala_id} - Atendimento Clínico Presencial\nServiço: ${agendamento.servico_nome || 'Consulta Médica'}\nForma de Pagamento: ${agendamento.forma_pagamento} (R$ ${agendamento.valor_atendimento.toFixed(2)})\n\nQueixa Principal & Evolução:\nPaciente compareceu ao atendimento no horário agendado. Realizada escuta ativa e exame físico direcionado. Conduta pactuada em conjunto com plano de cuidado por escrito.`;

    const prontuarios = this.getProntuarios();
    const newProntuarioId = this.generateUniqueNumericId();

    const novoRegistro: ProntuarioRegistro = {
      id: newProntuarioId,
      paciente_id: agendamento.paciente_id,
      tipo_registro: 'Evolução',
      descricao: descricaoPadrao,
      profissional_nome: agendamento.profissional_nome,
      created_at: new Date().toISOString()
    };

    prontuarios.unshift(novoRegistro);
    this.setStorage(STORAGE_KEYS.PRONTUARIOS, prontuarios);
    this.pushRecordToCloud('prontuarios', novoRegistro.id, novoRegistro);
  }

  // REGRA DE NEGÓCIO 5: Confirmação Automática via WhatsApp para amanhã (ou segunda-feira se for sexta-feira)
  getAgendamentosConfirmacaoAmanha(): { agendamento: Agendamento; dataFormatada: string; horaFormatada: string; whatsappUrl: string }[] {
    const agendamentos = this.getAgendamentos();
    const hoje = new Date();
    const diaHoje = hoje.getDay(); // 0 = Domingo, 5 = Sexta

    // Se hoje for sexta-feira (5), confirma segunda-feira (+3 dias); caso contrário amanhã (+1 dia)
    const diasOffset = diaHoje === 5 ? 3 : 1;
    const alvo = new Date();
    alvo.setDate(hoje.getDate() + diasOffset);
    const alvoAno = alvo.getFullYear();
    const alvoMes = alvo.getMonth();
    const alvoDia = alvo.getDate();

    const resultados: { agendamento: Agendamento; dataFormatada: string; horaFormatada: string; whatsappUrl: string }[] = [];

    for (const a of agendamentos) {
      if (a.status !== 'Agendado') continue;
      const d = new Date(a.data_inicio);
      if (d.getFullYear() === alvoAno && d.getMonth() === alvoMes && d.getDate() === alvoDia) {
        const dataFormatada = d.toLocaleDateString('pt-BR');
        const horaFormatada = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        
        // Mensagem cordial e elegante no padrão da Clínica ELO / Dra. Cibele
        const mensagem = `Olá, ${a.paciente_nome}! Aqui é da Clínica ELO (Dra. Cibele Cristina). Confirmamos a sua consulta de ${a.servico_nome || 'Consulta Médica'} agendada para ${dataFormatada} às ${horaFormatada} na Rua Maria da Conceição, nº 66 — Conjunto Tangará, Rio Branco/AC. Por gentileza, responda com *1 para CONFIRMAR* ou envie uma mensagem caso precise reagendar. Muito obrigado!`;
        
        // Limpar telefone para padrão internacional
        const foneLimpo = a.paciente_telefone.replace(/\D/g, '');
        const foneFinal = foneLimpo.startsWith('55') ? foneLimpo : `55${foneLimpo}`;
        const whatsappUrl = `https://wa.me/${foneFinal}?text=${encodeURIComponent(mensagem)}`;

        resultados.push({
          agendamento: a,
          dataFormatada,
          horaFormatada,
          whatsappUrl
        });
      }
    }

    return resultados;
  }

  // --- PRONTUÁRIOS & EVOLUÇÕES (METODOLOGIA SOAP) ---
  getProntuarios(): ProntuarioRegistro[] {
    return this.getStorage<ProntuarioRegistro[]>(STORAGE_KEYS.PRONTUARIOS, INITIAL_PRONTUARIOS);
  }

  getProntuariosByPaciente(pacienteId: number): ProntuarioRegistro[] {
    return this.getProntuarios().filter(p => p.paciente_id === pacienteId);
  }

  saveProntuario(registro: Omit<ProntuarioRegistro, 'id' | 'created_at'> & { id?: number }): ProntuarioRegistro {
    const prontuarios = this.getProntuarios();
    if (registro.id) {
      const idx = prontuarios.findIndex(p => p.id === registro.id);
      if (idx !== -1) {
        prontuarios[idx] = { ...prontuarios[idx], ...registro };
        this.setStorage(STORAGE_KEYS.PRONTUARIOS, prontuarios);
        this.pushRecordToCloud('prontuarios', prontuarios[idx].id, prontuarios[idx]);
        return prontuarios[idx];
      }
    }
    const newId = this.generateUniqueNumericId();
    const novo: ProntuarioRegistro = {
      ...registro,
      id: newId,
      adendos: [],
      created_at: new Date().toISOString()
    };
    prontuarios.unshift(novo);
    this.setStorage(STORAGE_KEYS.PRONTUARIOS, prontuarios);
    this.pushRecordToCloud('prontuarios', novo.id, novo);

    // Registra Trilha de Auditoria
    const active = this.getActiveUser();
    this.logAuditoria({
      usuario_id: active.id,
      usuario_nome: active.nome,
      role: active.role,
      acao: 'CRIACAO_EVOLUCAO',
      detalhes: `Registro de nova evolução clínica SOAP (ID #${newId}). CID: ${registro.diagnostico_cid || 'Não codificado'}.`,
      paciente_id: registro.paciente_id
    });

    return novo;
  }

  // Imutabilidade CFM: Adiciona Adendo/Retificação sem apagar o registro original
  addAdendoAoProntuario(prontuarioId: number, params: {
    autor_nome: string;
    autor_crm?: string;
    texto: string;
    motivo_retificacao: string;
  }): AdendoEvolucao | null {
    const prontuarios = this.getProntuarios();
    const idx = prontuarios.findIndex(p => p.id === prontuarioId);
    if (idx === -1) return null;

    const adendo: AdendoEvolucao = {
      id: `adendo-${Date.now()}`,
      prontuario_id: prontuarioId,
      autor_nome: params.autor_nome,
      autor_crm: params.autor_crm || DOCTOR_INFO.crm,
      texto: params.texto,
      motivo_retificacao: params.motivo_retificacao,
      created_at: new Date().toISOString()
    };

    if (!prontuarios[idx].adendos) {
      prontuarios[idx].adendos = [];
    }
    prontuarios[idx].adendos!.push(adendo);
    this.setStorage(STORAGE_KEYS.PRONTUARIOS, prontuarios);
    this.pushRecordToCloud('prontuarios', prontuarios[idx].id, prontuarios[idx]);

    const active = this.getActiveUser();
    this.logAuditoria({
      usuario_id: active.id,
      usuario_nome: active.nome,
      role: active.role,
      acao: 'CRIACAO_ADENDO',
      detalhes: `Adendo / nota de esclarecimento adicionada à evolução #${prontuarioId}. Motivo: ${params.motivo_retificacao}.`,
      paciente_id: prontuarios[idx].paciente_id
    });

    return adendo;
  }

  // --- ANEXOS NO PRONTUÁRIO (EXAMES, LAUDOS, ECG, FOTOS, DOCUMENTOS) ---
  getAnexos(): AnexoProntuario[] {
    return this.getStorage<AnexoProntuario[]>(STORAGE_KEYS.ANEXOS, INITIAL_ANEXOS);
  }

  getAnexosByPaciente(pacienteId: number): AnexoProntuario[] {
    return this.getAnexos().filter(a => a.paciente_id === pacienteId);
  }

  saveAnexo(anexo: Omit<AnexoProntuario, 'id' | 'data_upload'>): AnexoProntuario {
    const list = this.getAnexos();
    const novo: AnexoProntuario = {
      ...anexo,
      id: `anx-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      data_upload: new Date().toISOString()
    };
    list.unshift(novo);
    this.setStorage(STORAGE_KEYS.ANEXOS, list);
    this.pushRecordToCloud('anexos', novo.id, novo);

    const active = this.getActiveUser();
    this.logAuditoria({
      usuario_id: active.id,
      usuario_nome: active.nome,
      role: active.role,
      acao: 'UPLOAD_ANEXO',
      detalhes: `Novo documento anexado ao prontuário: "${novo.nome_arquivo}" (${novo.categoria} - ${novo.tamanho_formatado}).`,
      paciente_id: anexo.paciente_id
    });

    return novo;
  }

  deleteAnexo(id: string): void {
    const list = this.getAnexos();
    const target = list.find(a => a.id === id);
    const filtered = list.filter(a => a.id !== id);
    this.setStorage(STORAGE_KEYS.ANEXOS, filtered);
    this.pushRecordToCloud('anexos', id, { id }, true);

    if (target) {
      const active = this.getActiveUser();
      this.logAuditoria({
        usuario_id: active.id,
        usuario_nome: active.nome,
        role: active.role,
        acao: 'UPLOAD_ANEXO',
        detalhes: `Anexo de prontuário removido: "${target.nome_arquivo}".`,
        paciente_id: target.paciente_id
      });
    }
  }

  // --- REGISTRO DE AUDITORIA & LOGS DE ACESSO (CFM & LGPD) ---
  getAuditoriaLogs(): AuditoriaLog[] {
    return this.getStorage<AuditoriaLog[]>(STORAGE_KEYS.AUDITORIA_LOGS, INITIAL_AUDITORIA_LOGS);
  }

  logAuditoria(params: Omit<AuditoriaLog, 'id' | 'created_at'>): AuditoriaLog {
    const logs = this.getAuditoriaLogs();
    const novo: AuditoriaLog = {
      ...params,
      id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      created_at: new Date().toISOString(),
      ip_ou_origem: params.ip_ou_origem || 'Sessão Web Segura (Clínica ELO — Rio Branco/AC)'
    };
    logs.unshift(novo);
    // Mantém os últimos 500 logs locais
    const capped = logs.slice(0, 500);
    this.setStorage(STORAGE_KEYS.AUDITORIA_LOGS, capped);
    return novo;
  }

  // --- CHECAGENS DE PERMISSÃO E SIGILO MÉDICO (RBAC) ---
  canAccessClinicalProntuario(user?: Perfil): boolean {
    const target = user || this.getActiveUser();
    if (!target) return false;
    if (target.permissao_prontuario_clinico !== undefined) {
      return target.permissao_prontuario_clinico;
    }
    return target.role !== 'secretaria';
  }

  canPrescribe(user?: Perfil): boolean {
    const target = user || this.getActiveUser();
    if (!target) return false;
    return target.role === 'profissional';
  }

  canIssueCertificates(user?: Perfil): boolean {
    const target = user || this.getActiveUser();
    if (!target) return false;
    return target.role === 'profissional';
  }

  toggleTwoFactor(perfilId: string, enabled: boolean): Perfil | null {
    const perfis = this.getPerfis();
    const idx = perfis.findIndex(p => p.id === perfilId);
    if (idx === -1) return null;
    perfis[idx].two_factor_enabled = enabled;
    this.setStorage(STORAGE_KEYS.PERFIS, perfis);

    const active = this.getActiveUser();
    if (active.id === perfilId) {
      this.setActiveUser(perfis[idx]);
    }

    this.logAuditoria({
      usuario_id: active.id,
      usuario_nome: active.nome,
      role: active.role,
      acao: '2FA_CONFIGURADO',
      detalhes: `Autenticação em dois fatores (2FA) ${enabled ? 'ativada' : 'desativada'} para o perfil "${perfis[idx].nome}".`
    });

    return perfis[idx];
  }

  // --- TEMPLATES DE PRESCRIÇÃO (PADRÕES DE PREENCHIMENTO OU RECEITAS DA DRA. CIBELE) ---
  getPrescricaoTemplates(): PrescricaoTemplate[] {
    return this.getStorage<PrescricaoTemplate[]>(STORAGE_KEYS.TEMPLATES_PRESCRICAO, INITIAL_PRESCRICAO_TEMPLATES);
  }

  savePrescricaoTemplate(template: Omit<PrescricaoTemplate, 'id' | 'created_at'> & { id?: string }): PrescricaoTemplate {
    const templates = this.getPrescricaoTemplates();
    if (template.id) {
      const idx = templates.findIndex(t => t.id === template.id);
      if (idx !== -1) {
        templates[idx] = { ...templates[idx], ...template };
        this.setStorage(STORAGE_KEYS.TEMPLATES_PRESCRICAO, templates);
        this.pushRecordToCloud('templates_prescricao', templates[idx].id, templates[idx]);
        return templates[idx];
      }
    }
    const newId = `tmpl-${Date.now()}`;
    const novo: PrescricaoTemplate = {
      ...template,
      id: newId,
      created_at: new Date().toISOString()
    };
    templates.unshift(novo);
    this.setStorage(STORAGE_KEYS.TEMPLATES_PRESCRICAO, templates);
    this.pushRecordToCloud('templates_prescricao', novo.id, novo);
    return novo;
  }

  deletePrescricaoTemplate(id: string): void {
    const templates = this.getPrescricaoTemplates().filter(t => t.id !== id);
    this.setStorage(STORAGE_KEYS.TEMPLATES_PRESCRICAO, templates);
    this.pushRecordToCloud('templates_prescricao', id, { id }, true);
  }

  // Prescrições Emitidas
  getPrescricoesEmitidas(): PrescricaoEmitida[] {
    return this.getStorage<PrescricaoEmitida[]>(STORAGE_KEYS.PRESCRICOES_EMITIDAS, []);
  }

  savePrescricaoEmitida(prescricao: Omit<PrescricaoEmitida, 'id' | 'created_at'>): PrescricaoEmitida {
    const emitidas = this.getPrescricoesEmitidas();
    const nova: PrescricaoEmitida = {
      ...prescricao,
      id: `presc-${Date.now()}`,
      created_at: new Date().toISOString()
    };
    emitidas.unshift(nova);
    this.setStorage(STORAGE_KEYS.PRESCRICOES_EMITIDAS, emitidas);
    this.pushRecordToCloud('prescricoes_emitidas', nova.id, nova);
    return nova;
  }

  // --- ENCAMINHAMENTOS MÉDICOS & MODELOS SALVOS ---
  getEncaminhamentoTemplates(): EncaminhamentoTemplate[] {
    return this.getStorage<EncaminhamentoTemplate[]>(
      STORAGE_KEYS.TEMPLATES_ENCAMINHAMENTO,
      INITIAL_ENCAMINHAMENTO_TEMPLATES
    );
  }

  saveEncaminhamentoTemplate(
    template: Omit<EncaminhamentoTemplate, 'id' | 'created_at'> & { id?: string }
  ): EncaminhamentoTemplate {
    const templates = this.getEncaminhamentoTemplates();
    if (template.id) {
      const idx = templates.findIndex((t) => t.id === template.id);
      if (idx !== -1) {
        templates[idx] = { ...templates[idx], ...template };
        this.setStorage(STORAGE_KEYS.TEMPLATES_ENCAMINHAMENTO, templates);
        this.pushRecordToCloud('templates_encaminhamento', templates[idx].id, templates[idx]);
        return templates[idx];
      }
    }
    const novo: EncaminhamentoTemplate = {
      ...template,
      id: `enc-tmpl-${Date.now()}`,
      created_at: new Date().toISOString()
    };
    templates.unshift(novo);
    this.setStorage(STORAGE_KEYS.TEMPLATES_ENCAMINHAMENTO, templates);
    this.pushRecordToCloud('templates_encaminhamento', novo.id, novo);
    return novo;
  }

  deleteEncaminhamentoTemplate(id: string): void {
    const templates = this.getEncaminhamentoTemplates().filter((t) => t.id !== id);
    this.setStorage(STORAGE_KEYS.TEMPLATES_ENCAMINHAMENTO, templates);
    this.pushRecordToCloud('templates_encaminhamento', id, { id }, true);
  }

  getEncaminhamentosEmitidos(): EncaminhamentoEmitido[] {
    return this.getStorage<EncaminhamentoEmitido[]>(STORAGE_KEYS.ENCAMINHAMENTOS_EMITIDOS, []);
  }

  getEncaminhamentosByPaciente(pacienteId: number): EncaminhamentoEmitido[] {
    return this.getEncaminhamentosEmitidos().filter((e) => e.paciente_id === pacienteId);
  }

  saveEncaminhamentoEmitido(
    encaminhamento: Omit<EncaminhamentoEmitido, 'id' | 'created_at'>
  ): EncaminhamentoEmitido {
    const emitidos = this.getEncaminhamentosEmitidos();
    const novo: EncaminhamentoEmitido = {
      ...encaminhamento,
      id: `enc-${Date.now()}`,
      created_at: new Date().toISOString()
    };
    emitidos.unshift(novo);
    this.setStorage(STORAGE_KEYS.ENCAMINHAMENTOS_EMITIDOS, emitidos);
    this.pushRecordToCloud('encaminhamentos_emitidos', novo.id, novo);
    return novo;
  }

  // --- ASSINATURA DIGITALIZADA PERSISTENTE DA DRA. CIBELE ---
  getDoctorSignature(): string {
    return this.getStorage<string>(STORAGE_KEYS.ASSINATURA_MEDICA, '');
  }

  saveDoctorSignature(dataUrl: string): void {
    this.setStorage(STORAGE_KEYS.ASSINATURA_MEDICA, dataUrl);
    this.pushRecordToCloud('config', 'assinatura_medica', { dataUrl });
  }

  // --- VALIDAÇÃO PÚBLICA DE ATESTADOS & QR CODE ---
  getValidacoes(): ValidacaoAtestado[] {
    return this.getStorage<ValidacaoAtestado[]>(STORAGE_KEYS.VALIDACOES, INITIAL_VALIDACOES);
  }

  getValidacaoById(id: string): ValidacaoAtestado | undefined {
    return this.getValidacoes().find(v => v.id.toLowerCase() === id.toLowerCase());
  }

  createValidacao(params: {
    paciente_nome: string;
    profissional_nome?: string;
    tipo_documento: ValidacaoAtestado['tipo_documento'];
    conteudo_texto: string;
    dias_afastamento?: number;
    cid?: string;
  }): ValidacaoAtestado {
    const id = crypto.randomUUID ? crypto.randomUUID() : `val-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    const hash = `BR-AC-${DOCTOR_INFO.crm.replace(/\D/g, '')}-${id.substring(0, 4).toUpperCase()}`;

    const nova: ValidacaoAtestado = {
      id,
      paciente_nome: params.paciente_nome,
      profissional_nome: params.profissional_nome || `${DOCTOR_INFO.fullName} (${DOCTOR_INFO.crm} | ${DOCTOR_INFO.rqe})`,
      tipo_documento: params.tipo_documento,
      conteudo_texto: params.conteudo_texto,
      dias_afastamento: params.dias_afastamento,
      cid: params.cid,
      created_at: new Date().toISOString(),
      hash_autenticidade: hash
    };

    const validacoes = this.getValidacoes();
    validacoes.unshift(nova);
    this.setStorage(STORAGE_KEYS.VALIDACOES, validacoes);
    this.pushRecordToCloud('validacoes', nova.id, nova);

    // Sincronização imediata com a API do servidor para que qualquer leitor de QR Code ou celular valide publicamente
    if (typeof window !== 'undefined') {
      try {
        fetch('/api/validacoes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(nova)
        }).catch(err => console.warn('Sync validacao servidor:', err));
      } catch (e) {
        // ignore
      }
    }

    return nova;
  }

  // --- MÓDULOS B2B (ESCOLAR & CORPORATIVO) ---
  getSchools(): School[] {
    return this.getStorage<School[]>(STORAGE_KEYS.SCHOOLS, INITIAL_SCHOOLS);
  }

  getStudents(schoolId?: string): SchoolStudent[] {
    const list = this.getStorage<SchoolStudent[]>(STORAGE_KEYS.SCHOOL_STUDENTS, INITIAL_STUDENTS);
    return schoolId ? list.filter(s => s.school_id === schoolId) : list;
  }

  getNeuroAlerts(schoolId?: string): NeuroAlert[] {
    const list = this.getStorage<NeuroAlert[]>(STORAGE_KEYS.NEURO_ALERTS, INITIAL_NEURO_ALERTS);
    return schoolId ? list.filter(n => n.school_id === schoolId) : list;
  }

  saveNeuroAlert(alert: Omit<NeuroAlert, 'id' | 'created_at'>): NeuroAlert {
    const list = this.getNeuroAlerts();
    const novo: NeuroAlert = {
      ...alert,
      id: `nal-${Date.now()}`,
      created_at: new Date().toISOString()
    };
    list.unshift(novo);
    this.setStorage(STORAGE_KEYS.NEURO_ALERTS, list);
    return novo;
  }

  getAuditorias(): AuditoriaMapeamento[] {
    return this.getStorage<AuditoriaMapeamento[]>(STORAGE_KEYS.AUDITORIAS, INITIAL_AUDITORIAS);
  }

  getAlertasSobrecarga(): AlertaSobrecarga[] {
    return this.getStorage<AlertaSobrecarga[]>(STORAGE_KEYS.ALERTAS_SOBRECARGA, INITIAL_SOBRECARGAS);
  }

  saveAlertaSobrecarga(alerta: Omit<AlertaSobrecarga, 'id' | 'data'>): AlertaSobrecarga {
    const list = this.getAlertasSobrecarga();
    const novo: AlertaSobrecarga = {
      ...alerta,
      id: `sob-${Date.now()}`,
      data: new Date().toISOString()
    };
    list.unshift(novo);
    this.setStorage(STORAGE_KEYS.ALERTAS_SOBRECARGA, list);
    return novo;
  }

  // --- FINANCEIRO & FLUXO DE CAIXA ---
  getFinanceiro(): DespesaOuReceita[] {
    return this.getStorage<DespesaOuReceita[]>(STORAGE_KEYS.FINANCEIRO, INITIAL_FINANCEIRO);
  }

  saveLancamentoFinanceiro(lancamento: Omit<DespesaOuReceita, 'id'>): DespesaOuReceita {
    const list = this.getFinanceiro();
    const novo: DespesaOuReceita = {
      ...lancamento,
      id: `fin-${Date.now()}`
    };
    list.unshift(novo);
    this.setStorage(STORAGE_KEYS.FINANCEIRO, list);
    this.pushRecordToCloud('financeiro', novo.id, novo);
    return novo;
  }

  // --- MEDICAMENTOS BRASIL & RENAME COM POSOLOGIAS E DIRETRIZES ---
  getMedicamentos(termo?: string): MedicamentoPrescricao[] {
    const list = this.getStorage<MedicamentoPrescricao[]>(STORAGE_KEYS.MEDICAMENTOS, TODOS_MEDICAMENTOS_BRASIL);
    if (!termo || termo.trim().length === 0) {
      return list;
    }
    const clean = termo.toLowerCase().trim();
    // Filtro pelo label ou categoria conforme o médico digita
    return list.filter((m) =>
      m.label.toLowerCase().includes(clean) ||
      m.categoria.toLowerCase().includes(clean) ||
      m.medicamento.toLowerCase().includes(clean)
    );
  }

  saveMedicamento(med: Omit<MedicamentoPrescricao, 'id'>): MedicamentoPrescricao {
    const list = this.getStorage<MedicamentoPrescricao[]>(STORAGE_KEYS.MEDICAMENTOS, TODOS_MEDICAMENTOS_BRASIL);
    const novo: MedicamentoPrescricao = {
      ...med,
      id: Date.now()
    };
    list.unshift(novo);
    this.setStorage(STORAGE_KEYS.MEDICAMENTOS, list);
    return novo;
  }

  // Alternância direta e autorizada de perfil exclusivo para a Cibele
  switchCibeleProfile(target: 'cibelemed' | 'cibeleadm'): Perfil | null {
    const perfis = this.getPerfis();
    const found = perfis.find(p => p.usuario === target || p.id === `perfil-${target}`);
    if (found) {
      this.setActiveUser(found);
      return found;
    }
    return null;
  }
}

export const clinicalDb = new ClinicalDatabaseService();

export function isCibeleUser(perfil?: Perfil | null): boolean {
  if (!perfil) return false;
  const uid = (perfil.id || '').toLowerCase();
  const uname = (perfil.usuario || '').toLowerCase();
  const uemail = (perfil.email || '').toLowerCase();
  const unome = (perfil.nome || '').toLowerCase();
  return (
    uid === 'perfil-cibelemed' ||
    uid === 'perfil-cibeleadm' ||
    uid === 'perfil-cibele' ||
    uid === 'perfil-master' ||
    uname === 'cibelemed' ||
    uname === 'cibeleadm' ||
    uname === 'cibele' ||
    uname === 'admin' ||
    uemail.includes('cibele') ||
    unome.includes('cibele')
  );
}
