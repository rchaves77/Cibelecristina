export type UserRole = 'admin' | 'secretaria' | 'profissional';

export interface Perfil {
  id: string;
  nome: string;
  usuario?: string; // Nome de usuário para login simples (ex: "admin", "cibele", "recepcao")
  email: string;
  role: UserRole;
  cor: string;
  permissao_financeiro: boolean;
  permissao_agendar: boolean;
  permissao_confirmacao_amanha: boolean;
  permissao_prontuario_clinico?: boolean; // Permissão para visualizar SOAP, hipóteses, CIDs e prescrições
  permissao_prescricoes?: boolean;
  permissao_atestados?: boolean;
  two_factor_enabled?: boolean; // Autenticação em dois fatores (2FA)
  dias_atendimento: string[]; // e.g. ["SEG", "TER", "QUA", "QUI", "SEX"]
  hora_inicio: string; // "08:00"
  hora_fim: string; // "18:00"
  escola_id?: string | null;
  crm?: string;
  rqe?: string;
  senha?: string;
  primeiro_acesso?: boolean;
  senha_alterada_em?: string;
  reset_token?: string;
  reset_token_expira?: string;
}

export interface GoogleSearchConsoleConfig {
  token: string;
  htmlFileName?: string;
  sitemapUrl: string;
  status: 'configurado' | 'pendente';
  ultimaAtualizacao?: string;
  propriedadeUrl: string;
}

export interface Paciente {
  id: number;
  nome: string;
  telefone: string;
  convenio?: string; // "Particular", "Unimed", etc.
  observacoes?: string;
  condicoes_cronicas?: string[];
  alergias?: string[];
  cpf?: string;
  data_nascimento?: string;
  email?: string;
  endereco?: string;
  created_at: string;
}

export type AgendamentoStatus = 'Agendado' | 'Presenca' | 'Falta' | 'Cancelado';

export interface Agendamento {
  id: number;
  sala_id: number;
  profissional_nome: string;
  paciente_nome: string;
  paciente_id: number;
  paciente_telefone: string;
  data_inicio: string; // ISO string
  data_fim: string; // ISO string
  duracao: string; // e.g. "45" ou "60"
  status: AgendamentoStatus;
  valor_atendimento: number;
  forma_pagamento: 'Pix' | 'Dinheiro' | 'Cartão' | 'Transferência';
  assinatura_url?: string;
  servico_nome?: string;
  observacoes?: string;
}

export interface AdendoEvolucao {
  id: string;
  prontuario_id: number;
  autor_nome: string;
  autor_crm?: string;
  texto: string;
  motivo_retificacao: string;
  created_at: string;
}

export interface AnexoProntuario {
  id: string;
  paciente_id: number;
  prontuario_id?: number;
  nome_arquivo: string;
  categoria: 'Exame Laboratorial' | 'Laudo de Imagem' | 'Eletrocardiograma (ECG)' | 'Relatório Externo' | 'Foto Clínica / Lesão' | 'Documento / Termo';
  tamanho_bytes?: number;
  tamanho_formatado: string;
  tipo_mime: string;
  data_upload: string;
  enviado_por: string;
  observacoes?: string;
  url_arquivo?: string;
}

export interface AuditoriaLog {
  id: string;
  usuario_id: string;
  usuario_nome: string;
  role: UserRole;
  acao: 'LOGIN' | 'LOGOUT' | 'ACESSO_PRONTUARIO' | 'CRIACAO_PACIENTE' | 'CRIACAO_EVOLUCAO' | 'CRIACAO_ADENDO' | 'UPLOAD_ANEXO' | 'DOWNLOAD_ANEXO' | 'EMISSAO_PRESCRICAO' | 'EMISSAO_ATESTADO' | 'EMISSAO_ENCAMINHAMENTO' | 'EXPORTACAO_DADOS' | 'ALTERACAO_SENHA' | '2FA_CONFIGURADO' | 'CANCELAR_AGENDAMENTO' | 'CRIACAO_AGENDAMENTO';
  detalhes: string;
  paciente_id?: number;
  paciente_nome?: string;
  ip_ou_origem?: string;
  created_at: string;
}

export interface ProntuarioRegistro {
  id: number;
  paciente_id: number;
  tipo_registro?: 'Sessão' | 'Anamnese' | 'Evolução' | 'Retorno' | 'Procedimento';
  descricao?: string;
  profissional_nome: string;
  subjetivo?: string;
  objetivo?: string;
  avaliacao?: string;
  plano?: string;
  diagnostico_cid?: string;
  diagnosticos_cid?: string[];
  historico?: Record<string, any>;
  adendos?: AdendoEvolucao[]; // Imutabilidade CFM: histórico de retificações preservando o original
  created_at: string;
}

export type Prontuario = ProntuarioRegistro;

export interface ValidacaoAtestado {
  id: string; // UUID
  paciente_nome: string;
  profissional_nome: string;
  tipo_documento: 'Atestado Médico' | 'Atestado de Acompanhamento de Doente' | 'Atestado Médico para Acompanhante' | 'Declaração de Comparecimento' | 'Declaração de Comparecimento de Acompanhante' | 'Laudo Médico' | 'Relatório de Saúde';
  dias_afastamento?: number;
  cid?: string;
  conteudo_texto: string;
  created_at: string;
  hash_autenticidade: string;
}

export interface PrescricaoItem {
  id: string;
  tipo: 'medicamento' | 'exame' | 'orientacao';
  nome: string;
  posologia_ou_instrucao: string;
  quantidade?: string;
  via?: string; // "Oral", "Tópico", "Nasal", "Otológico", "Inalatório", etc.
  duracao?: string; // "Uso contínuo", "Por 7 dias", "Por 14 dias", etc.
}

export interface PrescricaoTemplate {
  id: string;
  titulo: string;
  categoria: 'Check-up Individualizado' | 'Check-up Racional' | 'Lavagem Otológica' | 'Doenças Crônicas' | 'Saúde Mental' | 'Geral';
  itens: PrescricaoItem[];
  observacoes_padrao: string;
  created_at: string;
}

export interface PrescricaoEmitida {
  id: string;
  paciente_id: number;
  paciente_nome: string;
  profissional_nome: string;
  tipo: 'Receita Médica' | 'Pedido de Exames' | 'Plano de Cuidado';
  itens: PrescricaoItem[];
  observacoes: string;
  created_at: string;
}

export type EncaminhamentoPrioridade = 'Eletivo / Rotina' | 'Prioritário' | 'Urgência';

export interface EncaminhamentoTemplate {
  id: string;
  titulo: string;
  especialidade_destino: string;
  prioridade: EncaminhamentoPrioridade;
  hipotese_diagnostica: string;
  cids: string[];
  descricao: string;
  created_at: string;
}

export interface EncaminhamentoEmitido {
  id: string;
  paciente_id: number;
  paciente_nome: string;
  paciente_cpf?: string;
  paciente_data_nascimento?: string;
  paciente_telefone?: string;
  profissional_nome: string;
  especialidade_destino: string;
  prioridade: EncaminhamentoPrioridade;
  hipotese_diagnostica: string;
  cids: string[];
  descricao: string;
  incluir_resumo_paciente?: boolean;
  resumo_alergias?: string[];
  resumo_condicoes?: string[];
  assinatura_eletronica?: boolean;
  data_emissao: string;
  created_at: string;
}

// B2B Escolar
export interface School {
  id: string;
  name: string;
  pdi_used: number;
  pdi_limit: number;
  contact_person: string;
  contact_email: string;
}

export interface SchoolStudent {
  id: string;
  school_id: string;
  name: string;
  grade: string;
  status: 'Ativo' | 'Em Acompanhamento' | 'PDI Concluído';
  observacoes?: string;
}

export interface NeuroAlert {
  id: string;
  school_id: string;
  student_id: string;
  student_name: string;
  sinal_desatencao: boolean;
  sinal_hiperatividade: boolean;
  sinal_dificuldade_leitura: boolean;
  sinal_isolamento_social: boolean;
  status: 'Novo' | 'Em Triagem' | 'Intervenção Planejada' | 'Resolvido';
  observacoes: string;
  created_at: string;
}

// B2B Corporativo
export interface AuditoriaMapeamento {
  id: string;
  company_id: string;
  company_name: string;
  setor: string;
  total_colaboradores: number;
  indice_risco: 'Baixo' | 'Moderado' | 'Alto' | 'Crítico';
  created_at: string;
}

export interface AlertaSobrecarga {
  id: string;
  company_id: string;
  company_name: string;
  colaborador_nome: string;
  setor: string;
  nivel_estresse_autoavaliado: number; // 1 a 10
  sintoma_exaustao_mental: boolean;
  sintoma_perda_foco: boolean;
  sintoma_insonia: boolean;
  status: 'Alerta Ativo' | 'Encaminhado para Acolhimento' | 'Estabilizado';
  data: string;
}

// Financeiro
export interface DespesaOuReceita {
  id: string;
  descricao: string;
  categoria: 'Consulta' | 'Procedimento' | 'Aluguel' | 'Materiais Médicos' | 'Impostos' | 'Software' | 'Repasse Profissional' | 'Outros';
  tipo: 'Receita' | 'Despesa' | 'Repasse';
  valor: number;
  data: string;
  forma_pagamento: string;
  status: 'Liquidado' | 'Pendente';
}

// Taxas Maquininhas
export interface TaxaConfig {
  maquininha: 'InfinitePay' | 'Ton';
  modalidade: 'debito' | 'credito_vista' | 'credito_2x' | 'credito_6x' | 'credito_12x';
  bandeira: 'Mastercard/Visa' | 'Elo';
  taxa_percentual: number;
}
