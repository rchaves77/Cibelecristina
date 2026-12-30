import React, { useState, useEffect, useRef } from 'react';
import {
  Send,
  BookmarkPlus,
  Bookmark,
  Trash2,
  Printer,
  Download,
  Clock,
  CheckCircle2,
  Plus,
  X,
  Eye,
  EyeOff,
  PenTool,
  Upload,
  RotateCcw,
  Search,
  AlertCircle,
  Copy,
  ShieldCheck
} from 'lucide-react';
import { clinicalDb, CLINICAL_DB_SYNC_EVENT } from '../../services/clinicalDatabase';
import {
  Paciente,
  EncaminhamentoTemplate,
  EncaminhamentoEmitido,
  EncaminhamentoPrioridade
} from '../../types/clinical';
import { DOCTOR_INFO } from '../../data/medicinarteData';
import { CidAutocompleteInput } from '../common/CidAutocompleteInput';
import { resolveCidString } from '../../data/cidDatabase';
import { SignatureCanvas } from '../SignatureCanvas';
import { generateEncaminhamentoPdf } from '../../utils/pdfGenerator';

interface EmbeddedEncaminhamentoSectionProps {
  paciente: Paciente;
  canCreateReferral: boolean;
  encaminhamentosDoPaciente: EncaminhamentoEmitido[];
  onEncaminhamentoSaved: () => void;
}

const ESPECIALIDADES_RAPIDAS = [
  'Cardiologia',
  'Ortopedia e Traumatologia',
  'Endocrinologia',
  'Psicologia Clínica',
  'Fisioterapia',
  'Nutrição',
  'Ginecologia e Obstetrícia',
  'Otorrinolaringologia',
  'Psiquiatria',
  'Dermatologia',
  'Oftalmologia',
  'Neurologia'
];

export const EmbeddedEncaminhamentoSection: React.FC<EmbeddedEncaminhamentoSectionProps> = ({
  paciente,
  canCreateReferral,
  encaminhamentosDoPaciente,
  onEncaminhamentoSaved
}) => {
  const [isFormOpen, setIsFormOpen] = useState(true);
  const [templates, setTemplates] = useState<EncaminhamentoTemplate[]>([]);
  const [templateSearch, setTemplateSearch] = useState('');
  const [activeTemplateId, setActiveTemplateId] = useState<string | null>(null);

  // Campos do encaminhamento
  const [especialidadeDestino, setEspecialidadeDestino] = useState('');
  const [prioridade, setPrioridade] = useState<EncaminhamentoPrioridade>('Eletivo / Rotina');
  const [dataEmissao, setDataEmissao] = useState<string>(new Date().toISOString().split('T')[0]);
  const [hipoteseDiagnostica, setHipoteseDiagnostica] = useState('');
  const [cidInput, setCidInput] = useState('');
  const [cidsSelecionados, setCidsSelecionados] = useState<string[]>([]);
  const [descricao, setDescricao] = useState('');
  const [incluirResumoPaciente, setIncluirResumoPaciente] = useState(true);

  // Salvar modelo inline
  const [showSaveTemplateBox, setShowSaveTemplateBox] = useState(false);
  const [nomeNovoModelo, setNomeNovoModelo] = useState('');
  const [confirmDeleteTemplateId, setConfirmDeleteTemplateId] = useState<string | null>(null);

  // Assinatura eletrônica (caixa seletora: marcada por padrão para sair assinada ou desmarcada para assinatura manual)
  const [incluirAssinaturaEletronica, setIncluirAssinaturaEletronica] = useState<boolean>(true);
  const [signatureDataUrl, setSignatureDataUrl] = useState<string>('');
  const [showSignatureEditor, setShowSignatureEditor] = useState(false);
  const signatureUploadRef = useRef<HTMLInputElement>(null);

  // Pré-visualização da folha com logo e assinatura
  const [showLivePreview, setShowLivePreview] = useState(true);

  // Estados de ação e feedback
  const [isEmitindo, setIsEmitindo] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback(null), 4500);
  };

  useEffect(() => {
    const syncLocalState = () => {
      setTemplates(clinicalDb.getEncaminhamentoTemplates());
      setSignatureDataUrl(clinicalDb.getDoctorSignature());
    };
    syncLocalState();
    window.addEventListener(CLINICAL_DB_SYNC_EVENT, syncLocalState);
    return () => window.removeEventListener(CLINICAL_DB_SYNC_EVENT, syncLocalState);
  }, []);

  const calculateAge = (dob?: string) => {
    if (!dob) return null;
    const parsed = new Date(dob);
    if (Number.isNaN(parsed.getTime())) return null;
    const diff = Date.now() - parsed.getTime();
    const ageDate = new Date(diff);
    return Math.abs(ageDate.getUTCFullYear() - 1970);
  };

  const formatDateBR = (isoDate: string) => {
    if (!isoDate) return new Date().toLocaleDateString('pt-BR');
    const parts = isoDate.split('-');
    if (parts.length !== 3) return isoDate;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  };

  const formatDateExtenso = (isoDate: string) => {
    const parts = isoDate.split('-');
    const dt =
      parts.length === 3
        ? new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]))
        : new Date();
    return dt.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
  };

  const addCid = (rawCid: string) => {
    const resolved = resolveCidString(rawCid).trim();
    if (!resolved) return;
    setCidsSelecionados((prev) => {
      if (prev.some((c) => c.toLowerCase() === resolved.toLowerCase())) return prev;
      return [...prev, resolved];
    });
    setCidInput('');
  };

  const removeCid = (indexToRemove: number) => {
    setCidsSelecionados((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleUseTemplate = (tmpl: EncaminhamentoTemplate) => {
    setActiveTemplateId(tmpl.id);
    setEspecialidadeDestino(tmpl.especialidade_destino);
    setPrioridade(tmpl.prioridade);
    setHipoteseDiagnostica(tmpl.hipotese_diagnostica);
    setCidsSelecionados(tmpl.cids ? [...tmpl.cids] : []);
    setDescricao(tmpl.descricao);
    setConfirmDeleteTemplateId(null);
    showToast(`Modelo "${tmpl.titulo}" aplicado! Revise os dados se desejar e gere o PDF.`);
  };

  const handleOpenSaveTemplate = () => {
    const suggested = especialidadeDestino.trim()
      ? `${especialidadeDestino.trim()}${
          hipoteseDiagnostica.trim() ? ` — ${hipoteseDiagnostica.trim().slice(0, 38)}` : ''
        }`
      : 'Novo Modelo de Encaminhamento';
    setNomeNovoModelo(suggested);
    setShowSaveTemplateBox(true);
  };

  const handleSaveTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nomeNovoModelo.trim()) {
      showToast('Informe um nome para identificar o modelo.', 'error');
      return;
    }
    if (!descricao.trim() && !hipoteseDiagnostica.trim()) {
      showToast('Preencha a hipótese diagnóstica ou a descrição antes de salvar o modelo.', 'error');
      return;
    }

    const finalCids = [...cidsSelecionados];
    const pendingCid = resolveCidString(cidInput).trim();
    if (pendingCid && !finalCids.some((c) => c.toLowerCase() === pendingCid.toLowerCase())) {
      finalCids.push(pendingCid);
    }

    const saved = clinicalDb.saveEncaminhamentoTemplate({
      titulo: nomeNovoModelo.trim(),
      especialidade_destino: especialidadeDestino.trim() || 'Avaliação Especializada',
      prioridade,
      hipotese_diagnostica: hipoteseDiagnostica.trim(),
      cids: finalCids,
      descricao: descricao.trim()
    });

    setTemplates(clinicalDb.getEncaminhamentoTemplates());
    setActiveTemplateId(saved.id);
    setShowSaveTemplateBox(false);
    setNomeNovoModelo('');
    showToast(`Modelo "${saved.titulo}" salvo e disponível no acesso rápido!`);
  };

  const handleDeleteTemplate = (id: string) => {
    clinicalDb.deleteEncaminhamentoTemplate(id);
    setTemplates(clinicalDb.getEncaminhamentoTemplates());
    if (activeTemplateId === id) setActiveTemplateId(null);
    setConfirmDeleteTemplateId(null);
    showToast('Modelo removido da lista de acesso rápido.');
  };

  const handleClearForm = () => {
    setActiveTemplateId(null);
    setEspecialidadeDestino('');
    setPrioridade('Eletivo / Rotina');
    setHipoteseDiagnostica('');
    setCidInput('');
    setCidsSelecionados([]);
    setDescricao('');
    setDataEmissao(new Date().toISOString().split('T')[0]);
  };

  const handleUploadSignature = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (result) {
        setSignatureDataUrl(result);
        clinicalDb.saveDoctorSignature(result);
        setShowSignatureEditor(false);
        showToast('Assinatura da Dra. Cibele salva para todos os encaminhamentos!');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleClearSavedSignature = () => {
    setSignatureDataUrl('');
    clinicalDb.saveDoctorSignature('');
    showToast('Assinatura digitalizada removida. A linha formal da Dra. Cibele permanece no documento.');
  };

  const handleEmitirEncaminhamento = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!canCreateReferral) return;

    if (!especialidadeDestino.trim()) {
      showToast('Informe a especialidade ou serviço de destino do encaminhamento.', 'error');
      return;
    }
    if (!descricao.trim()) {
      showToast('Preencha a descrição do encaminhamento antes de gerar o documento.', 'error');
      return;
    }

    const finalCids = [...cidsSelecionados];
    const pendingCid = resolveCidString(cidInput).trim();
    if (pendingCid && !finalCids.some((c) => c.toLowerCase() === pendingCid.toLowerCase())) {
      finalCids.push(pendingCid);
    }

    setIsEmitindo(true);
    try {
      const novoEncaminhamento = clinicalDb.saveEncaminhamentoEmitido({
        paciente_id: paciente.id,
        paciente_nome: paciente.nome,
        paciente_cpf: paciente.cpf,
        paciente_data_nascimento: paciente.data_nascimento,
        paciente_telefone: paciente.telefone,
        profissional_nome: `${DOCTOR_INFO.fullName} (${DOCTOR_INFO.crm} | ${DOCTOR_INFO.rqe})`,
        especialidade_destino: especialidadeDestino.trim(),
        prioridade,
        hipotese_diagnostica: hipoteseDiagnostica.trim() || 'Em investigação clínica',
        cids: finalCids,
        descricao: descricao.trim(),
        incluir_resumo_paciente: incluirResumoPaciente,
        resumo_alergias: incluirResumoPaciente ? paciente.alergias : undefined,
        resumo_condicoes: incluirResumoPaciente ? paciente.condicoes_cronicas : undefined,
        assinatura_eletronica: incluirAssinaturaEletronica,
        data_emissao: dataEmissao
      });

      clinicalDb.logAuditoria({
        usuario_id: DOCTOR_INFO.crm,
        usuario_nome: DOCTOR_INFO.fullName,
        role: 'profissional',
        acao: 'EMISSAO_ENCAMINHAMENTO',
        detalhes: `Emissão de encaminhamento para ${novoEncaminhamento.especialidade_destino} (${novoEncaminhamento.prioridade}, ${incluirAssinaturaEletronica ? 'assinatura eletrônica' : 'assinatura manual'}) — Paciente: ${paciente.nome}.`,
        paciente_id: paciente.id,
        paciente_nome: paciente.nome
      });

      await generateEncaminhamentoPdf({
        encaminhamento: novoEncaminhamento,
        incluirAssinaturaEletronica,
        signatureDataUrl: incluirAssinaturaEletronica && signatureDataUrl ? signatureDataUrl : undefined
      });

      showToast(`Encaminhamento para ${novoEncaminhamento.especialidade_destino} salvo e PDF gerado com sucesso!`);
      onEncaminhamentoSaved();
    } catch (err) {
      console.error('Erro ao emitir encaminhamento:', err);
      showToast('Não foi possível gerar o PDF do encaminhamento. Tente novamente.', 'error');
    } finally {
      setIsEmitindo(false);
    }
  };

  const handleReimprimir = async (enc: EncaminhamentoEmitido) => {
    try {
      const usarEletronica =
        enc.assinatura_eletronica !== undefined
          ? enc.assinatura_eletronica
          : incluirAssinaturaEletronica;

      await generateEncaminhamentoPdf({
        encaminhamento: enc,
        incluirAssinaturaEletronica: usarEletronica,
        signatureDataUrl: usarEletronica && signatureDataUrl ? signatureDataUrl : undefined
      });
      showToast(`PDF do encaminhamento para ${enc.especialidade_destino} baixado.`);
    } catch (err) {
      console.error(err);
      showToast('Erro ao gerar o PDF do encaminhamento.', 'error');
    }
  };

  const handleLoadFromHistory = (enc: EncaminhamentoEmitido) => {
    setActiveTemplateId(null);
    setEspecialidadeDestino(enc.especialidade_destino);
    setPrioridade(enc.prioridade);
    setHipoteseDiagnostica(enc.hipotese_diagnostica);
    setCidsSelecionados(enc.cids ? [...enc.cids] : []);
    setDescricao(enc.descricao);
    setIncluirAssinaturaEletronica(enc.assinatura_eletronica ?? true);
    setDataEmissao(new Date().toISOString().split('T')[0]);
    setIsFormOpen(true);
    showToast(`Encaminhamento de ${formatDateBR(enc.data_emissao)} carregado no editor.`);
  };

  const filteredTemplates = templates.filter((t) => {
    const q = templateSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      t.titulo.toLowerCase().includes(q) ||
      t.especialidade_destino.toLowerCase().includes(q) ||
      t.hipotese_diagnostica.toLowerCase().includes(q)
    );
  });

  const patientAge = calculateAge(paciente.data_nascimento);

  return (
    <div
      id="secao-encaminhamentos"
      className="bg-white rounded-2xl sm:rounded-3xl border border-stone-200 p-4 sm:p-6 shadow-2xs space-y-6 print:hidden"
    >
      {/* CABEÇALHO DA SEÇÃO */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-stone-100 pb-4 gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-2xl bg-[#1A3C34] text-[#EFE4CA] flex items-center justify-center font-bold shadow-xs shrink-0">
            <Send size={18} />
          </div>
          <div className="min-w-0">
            <h2 className="font-serif font-bold text-lg text-stone-900 leading-tight">
              Encaminhamentos Médicos
            </h2>
            <p className="text-xs text-stone-500">
              Folha timbrada com logo da Clínica Elo, assinatura da Dra. Cibele, dados do paciente, hipótese diagnóstica e modelos rápidos.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowLivePreview((prev) => !prev)}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-stone-700 text-xs font-semibold cursor-pointer transition-colors"
          >
            {showLivePreview ? <EyeOff size={14} /> : <Eye size={14} />}
            <span>{showLivePreview ? 'Ocultar Folha' : 'Ver Folha'}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsFormOpen(!isFormOpen)}
            className="px-3.5 py-2 sm:py-1.5 rounded-xl border border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-700 text-xs font-semibold cursor-pointer transition-colors"
          >
            {isFormOpen ? 'Recolher' : 'Novo Encaminhamento'}
          </button>
        </div>
      </div>

      {/* FEEDBACK INLINE */}
      {feedback && (
        <div
          className={`p-3.5 rounded-2xl text-xs flex items-center gap-2 font-semibold border ${
            feedback.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-800'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          {feedback.type === 'error' ? (
            <AlertCircle size={16} className="text-red-600 shrink-0" />
          ) : (
            <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* FORMULÁRIO + ACESSO RÁPIDO A MODELOS + FOLHA VISUAL */}
      {isFormOpen && canCreateReferral && (
        <div className="space-y-5">
          {/* BARRA DE ACESSO RÁPIDO A MODELOS (USAR MODELO / SALVAR MODELO) */}
          <div className="bg-[#FAF7F0] border border-[#E2DAC6] rounded-2xl p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-center gap-2 min-w-0">
                <Bookmark size={15} className="text-[#8F7030] shrink-0" />
                <h3 className="text-xs font-bold text-[#1C2114]">
                  Usar Modelo Salvo — Acesso Rápido ({templates.length})
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {templates.length > 4 && (
                  <div className="relative flex-1 sm:flex-none">
                    <Search size={13} className="absolute left-2.5 top-2.5 text-stone-400" />
                    <input
                      type="text"
                      value={templateSearch}
                      onChange={(e) => setTemplateSearch(e.target.value)}
                      placeholder="Filtrar modelos..."
                      className="w-full sm:w-44 pl-8 pr-3 py-1.5 bg-white border border-[#E2DAC6] rounded-xl text-xs text-stone-800 focus:outline-none focus:border-[#1A3C34]"
                    />
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleOpenSaveTemplate}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 sm:py-1.5 rounded-xl bg-[#1A3C34] hover:bg-[#142E28] text-white text-xs font-bold cursor-pointer transition-colors shadow-2xs"
                >
                  <BookmarkPlus size={14} className="shrink-0" />
                  <span>Salvar Modelo Atual</span>
                </button>
              </div>
            </div>

            {/* CAIXA INLINE PARA SALVAR MODELO */}
            {showSaveTemplateBox && (
              <form
                onSubmit={handleSaveTemplate}
                className="p-3.5 bg-white border border-[#C5A059] rounded-xl flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shadow-xs"
              >
                <input
                  type="text"
                  value={nomeNovoModelo}
                  onChange={(e) => setNomeNovoModelo(e.target.value)}
                  placeholder="Nome do modelo (ex: Ortopedia — Joelho, Cardiologia — Risco Cirúrgico)"
                  className="flex-1 min-w-0 px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-900 focus:outline-none focus:border-[#1A3C34]"
                  autoFocus
                />
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="submit"
                    className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-[#C5A059] hover:bg-[#b08e4c] text-[#0E231E] text-xs font-bold cursor-pointer transition-colors"
                  >
                    Salvar Modelo
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowSaveTemplateBox(false)}
                    className="px-3 py-2 rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-100 text-xs font-semibold cursor-pointer"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            )}

            {/* LISTA CLICÁVEL DE MODELOS */}
            {filteredTemplates.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {filteredTemplates.map((tmpl) => {
                  const isActive = activeTemplateId === tmpl.id;
                  const isConfirmingDelete = confirmDeleteTemplateId === tmpl.id;

                  return (
                    <div
                      key={tmpl.id}
                      className={`group rounded-xl border p-3 transition-all flex items-start justify-between gap-2 ${
                        isActive
                          ? 'bg-[#1A3C34] text-white border-[#1A3C34] shadow-xs'
                          : 'bg-white text-stone-800 border-[#E2DAC6] hover:border-[#C5A059]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleUseTemplate(tmpl)}
                        className="text-left flex-1 min-w-0 cursor-pointer"
                      >
                        <div className="font-bold text-xs leading-snug line-clamp-1">
                          {tmpl.titulo}
                        </div>
                        <div
                          className={`text-[11px] mt-0.5 line-clamp-1 ${
                            isActive ? 'text-[#EFE4CA]' : 'text-stone-500'
                          }`}
                        >
                          {tmpl.especialidade_destino} · {tmpl.prioridade}
                        </div>
                      </button>

                      {isConfirmingDelete ? (
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleDeleteTemplate(tmpl.id)}
                            className="px-2 py-1 rounded-lg bg-red-600 text-white text-[10px] font-bold cursor-pointer"
                          >
                            Excluir
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteTemplateId(null)}
                            className="px-1.5 py-1 rounded-lg bg-stone-200 text-stone-700 text-[10px] font-bold cursor-pointer"
                          >
                            Não
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteTemplateId(tmpl.id)}
                          title="Excluir modelo salvo"
                          aria-label={`Excluir modelo ${tmpl.titulo}`}
                          className={`p-1.5 rounded-lg transition-colors cursor-pointer shrink-0 ${
                            isActive
                              ? 'text-white/70 hover:text-white hover:bg-white/15'
                              : 'text-stone-400 hover:text-red-600 hover:bg-red-50'
                          }`}
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-stone-500 italic">
                Nenhum modelo encontrado para "{templateSearch}".
              </p>
            )}
          </div>

          {/* GRID PRINCIPAL: EDITOR + FOLHA DE PRÉ-VISUALIZAÇÃO */}
          <div className={`grid grid-cols-1 ${showLivePreview ? 'xl:grid-cols-12' : ''} gap-5 items-start`}>
            {/* COLUNA DO FORMULÁRIO */}
            <form
              onSubmit={handleEmitirEncaminhamento}
              className={`${
                showLivePreview ? 'xl:col-span-7' : ''
              } space-y-4 bg-stone-50/80 p-4 sm:p-5 rounded-2xl border border-stone-200 min-w-0`}
            >
              {/* DADOS DO PACIENTE (AUTO-PREENCHIDOS) */}
              <div className="bg-white p-3.5 rounded-xl border border-stone-200 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-[#1A3C34] uppercase tracking-wider">
                    Dados do Paciente no Documento
                  </span>
                  <button
                    type="button"
                    onClick={handleClearForm}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-stone-500 hover:text-stone-800 cursor-pointer"
                  >
                    <RotateCcw size={12} />
                    <span>Limpar campos</span>
                  </button>
                </div>

                <div className="text-xs text-stone-700 flex flex-wrap gap-x-4 gap-y-1">
                  <span>
                    <strong className="text-stone-900">Nome:</strong> {paciente.nome}
                  </span>
                  {paciente.cpf && (
                    <span className="font-mono">
                      <strong className="text-stone-900 font-sans">CPF:</strong> {paciente.cpf}
                    </span>
                  )}
                  {paciente.data_nascimento && (
                    <span>
                      <strong className="text-stone-900">Nasc.:</strong> {paciente.data_nascimento}
                      {patientAge !== null ? ` (${patientAge} anos)` : ''}
                    </span>
                  )}
                  {paciente.telefone && (
                    <span>
                      <strong className="text-stone-900">Tel.:</strong> {paciente.telefone}
                    </span>
                  )}
                </div>

                {((paciente.alergias && paciente.alergias.length > 0) ||
                  (paciente.condicoes_cronicas && paciente.condicoes_cronicas.length > 0)) && (
                  <label className="flex items-center gap-2 pt-1.5 border-t border-stone-100 text-xs text-stone-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={incluirResumoPaciente}
                      onChange={(e) => setIncluirResumoPaciente(e.target.checked)}
                      className="rounded border-stone-300 text-[#1A3C34] focus:ring-0"
                    />
                    <span>Incluir alertas de alergias e condições crônicas cadastradas no cabeçalho do paciente</span>
                  </label>
                )}
              </div>

              {/* ESPECIALIDADE, PRIORIDADE E DATA */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-6 space-y-1.5">
                  <label className="block text-xs font-bold text-stone-800">
                    Especialidade / Serviço de Destino *
                  </label>
                  <input
                    type="text"
                    required
                    value={especialidadeDestino}
                    onChange={(e) => setEspecialidadeDestino(e.target.value)}
                    placeholder="Ex: Cardiologia, Ortopedia, Psicologia..."
                    className="w-full px-3 py-2.5 bg-white border border-stone-200 rounded-xl text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#1A3C34]/20 focus:border-[#1A3C34]"
                  />
                </div>

                <div className="md:col-span-3 space-y-1.5">
                  <label className="block text-xs font-bold text-stone-800">Prioridade</label>
                  <select
                    value={prioridade}
                    onChange={(e) => setPrioridade(e.target.value as EncaminhamentoPrioridade)}
                    className="w-full px-3 py-2.5 bg-white border border-stone-200 rounded-xl text-xs text-stone-900 font-medium focus:outline-none focus:ring-2 focus:ring-[#1A3C34]/20 focus:border-[#1A3C34]"
                  >
                    <option value="Eletivo / Rotina">Eletivo / Rotina</option>
                    <option value="Prioritário">Prioritário</option>
                    <option value="Urgência">Urgência</option>
                  </select>
                </div>

                <div className="md:col-span-3 space-y-1.5">
                  <label className="block text-xs font-bold text-stone-800">Data</label>
                  <input
                    type="date"
                    value={dataEmissao}
                    onChange={(e) => setDataEmissao(e.target.value)}
                    className="w-full px-3 py-2.5 bg-white border border-stone-200 rounded-xl text-xs text-stone-900 font-medium focus:outline-none focus:ring-2 focus:ring-[#1A3C34]/20 focus:border-[#1A3C34]"
                  />
                </div>
              </div>

              {/* SUGESTÕES RÁPIDAS DE ESPECIALIDADE */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-semibold text-stone-500 mr-1">Destino rápido:</span>
                {ESPECIALIDADES_RAPIDAS.map((esp) => (
                  <button
                    key={esp}
                    type="button"
                    onClick={() => setEspecialidadeDestino(esp)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                      especialidadeDestino.toLowerCase() === esp.toLowerCase()
                        ? 'bg-[#1A3C34] text-white border-[#1A3C34]'
                        : 'bg-white text-stone-600 border-stone-200 hover:border-[#C5A059] hover:text-stone-900'
                    }`}
                  >
                    {esp}
                  </button>
                ))}
              </div>

              {/* HIPÓTESE DIAGNÓSTICA + CID-10 */}
              <div className="bg-white p-3.5 rounded-xl border border-stone-200 space-y-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-stone-800">
                    Hipótese Diagnóstica *
                  </label>
                  <input
                    type="text"
                    value={hipoteseDiagnostica}
                    onChange={(e) => setHipoteseDiagnostica(e.target.value)}
                    placeholder="Ex: Gonartrose em joelho direito / Hipertensão arterial de difícil controle..."
                    className="w-full px-3 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#1A3C34]/20 focus:border-[#1A3C34]"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-bold text-stone-700">
                    CID-10 Associado (Opcional — pode adicionar mais de um)
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-start">
                    <div className="flex-1 min-w-0">
                      <CidAutocompleteInput
                        value={cidInput}
                        onChange={setCidInput}
                        onSelectCid={(item) => addCid(`${item.cid10} - ${item.nome}`)}
                        placeholder="Buscar CID-10 (ex: I10, M17, E11, F41)..."
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => addCid(cidInput)}
                      disabled={!cidInput.trim()}
                      className="inline-flex items-center justify-center gap-1 px-3.5 py-2.5 rounded-xl bg-stone-800 hover:bg-stone-900 disabled:bg-stone-200 disabled:text-stone-400 text-white text-xs font-semibold cursor-pointer disabled:cursor-not-allowed shrink-0"
                    >
                      <Plus size={14} />
                      <span>Adicionar CID</span>
                    </button>
                  </div>

                  {cidsSelecionados.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {cidsSelecionados.map((cidItem, idx) => (
                        <span
                          key={`${cidItem}-${idx}`}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FAF7F0] border border-[#C5A059]/50 text-stone-900 text-xs"
                        >
                          <span className="font-medium break-words">{cidItem}</span>
                          <button
                            type="button"
                            onClick={() => removeCid(idx)}
                            aria-label={`Remover ${cidItem}`}
                            className="text-stone-500 hover:text-red-700 cursor-pointer"
                          >
                            <X size={12} />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* DESCRIÇÃO DO ENCAMINHAMENTO */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-stone-800">
                  Descrição do Encaminhamento / Resumo Clínico *
                </label>
                <textarea
                  rows={8}
                  required
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  placeholder="Descreva o motivo do encaminhamento, história clínica resumida, exame físico relevante, medicamentos em uso, exames já realizados e o parecer ou conduta solicitada ao colega..."
                  className="w-full p-4 bg-white border border-stone-300 rounded-2xl text-xs sm:text-sm text-stone-900 leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#1A3C34]/20 focus:border-[#1A3C34] resize-y min-h-[180px]"
                />
              </div>

              {/* ASSINATURA DA DRA. CIBELE (CAIXA SELETORA: ELETRÔNICA OU MANUAL) */}
              <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-stone-200 space-y-3">
                <label className="flex items-start gap-3 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={incluirAssinaturaEletronica}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setIncluirAssinaturaEletronica(checked);
                      if (!checked) setShowSignatureEditor(false);
                    }}
                    className="mt-0.5 h-4 w-4 rounded border-stone-300 text-[#1A3C34] focus:ring-[#1A3C34]/30 cursor-pointer shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-stone-900">
                        Incluir assinatura eletrônica da {DOCTOR_INFO.name}
                      </span>
                      <span
                        className={`text-[11px] font-semibold ${
                          incluirAssinaturaEletronica ? 'text-emerald-700' : 'text-stone-500'
                        }`}
                      >
                        {incluirAssinaturaEletronica ? '· Ativada no PDF' : '· Assinatura manual'}
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-500 mt-0.5 leading-relaxed">
                      {incluirAssinaturaEletronica
                        ? 'O encaminhamento já sai assinado eletronicamente pela médica (com carimbo digital CRM/RQE). Desmarque se preferir imprimir para assinar à caneta.'
                        : 'Desmarcado: o documento sairá com espaço limpo sobre a linha para assinatura manual e carimbo físico.'}
                    </p>
                  </div>
                </label>

                {incluirAssinaturaEletronica && (
                  <div className="pt-2.5 border-t border-stone-100 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-[11px] text-stone-600">
                        <PenTool size={13} className="text-[#1A3C34] shrink-0" />
                        <span>
                          {signatureDataUrl
                            ? 'Usando rubrica personalizada salva:'
                            : 'Usando assinatura eletrônica padrão (opcionalmente desenhe ou envie sua rubrica):'}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setShowSignatureEditor((prev) => !prev)}
                          className="px-2.5 py-1.5 rounded-lg border border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-700 text-[11px] font-semibold cursor-pointer"
                        >
                          {showSignatureEditor
                            ? 'Fechar quadro'
                            : signatureDataUrl
                            ? 'Alterar rubrica'
                            : 'Desenhar rubrica'}
                        </button>

                        <button
                          type="button"
                          onClick={() => signatureUploadRef.current?.click()}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-700 text-[11px] font-semibold cursor-pointer"
                        >
                          <Upload size={12} />
                          <span>Enviar imagem</span>
                        </button>

                        <input
                          ref={signatureUploadRef}
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={handleUploadSignature}
                          className="hidden"
                        />

                        {signatureDataUrl && (
                          <button
                            type="button"
                            onClick={handleClearSavedSignature}
                            className="px-2.5 py-1.5 rounded-lg text-red-600 hover:bg-red-50 text-[11px] font-semibold cursor-pointer"
                          >
                            Usar padrão
                          </button>
                        )}
                      </div>
                    </div>

                    {signatureDataUrl && !showSignatureEditor && (
                      <div className="flex items-center gap-3 p-2.5 bg-stone-50 rounded-xl border border-stone-100">
                        <img
                          src={signatureDataUrl}
                          alt="Assinatura salva da Dra. Cibele Cristina"
                          className="h-12 max-w-[180px] object-contain bg-white rounded-lg px-2 py-1 border border-stone-200"
                        />
                        <span className="text-[11px] text-stone-500">
                          Rubrica aplicada automaticamente quando a assinatura eletrônica estiver marcada.
                        </span>
                      </div>
                    )}

                    {showSignatureEditor && (
                      <div className="max-w-md pt-1">
                        <SignatureCanvas
                          onSave={(dataUrl) => {
                            setSignatureDataUrl(dataUrl);
                            clinicalDb.saveDoctorSignature(dataUrl);
                            setShowSignatureEditor(false);
                            showToast('Rubrica da Dra. Cibele salva para os próximos encaminhamentos!');
                          }}
                          height={140}
                          label="Desenhe a assinatura da Dra. Cibele abaixo (fica salva para próximos encaminhamentos):"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* AÇÕES DO FORMULÁRIO */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 pt-3 border-t border-stone-200">
                <button
                  type="button"
                  onClick={handleOpenSaveTemplate}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl border border-[#C5A059] bg-white hover:bg-[#FAF7F0] text-[#1C2114] text-xs font-bold cursor-pointer transition-colors"
                >
                  <BookmarkPlus size={15} className="text-[#8F7030]" />
                  <span>Salvar como Modelo</span>
                </button>

                <button
                  type="submit"
                  disabled={isEmitindo}
                  className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-2xl bg-[#C5A059] hover:bg-[#b08e4c] text-[#0E231E] text-xs font-bold cursor-pointer shadow-md transition-all disabled:opacity-70"
                >
                  {isEmitindo ? (
                    <>
                      <div className="w-4 h-4 border-2 border-[#0E231E] border-t-transparent rounded-full animate-spin" />
                      <span>Gerando PDF...</span>
                    </>
                  ) : (
                    <>
                      <Printer size={16} className="shrink-0" />
                      <span>Emitir Encaminhamento (PDF / Imprimir)</span>
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* COLUNA DE PRÉ-VISUALIZAÇÃO DA FOLHA TIMBRADA (LOGO + DADOS + HIPÓTESE + DESCRIÇÃO + ASSINATURA) */}
            {showLivePreview && (
              <div className="xl:col-span-5 min-w-0">
                <div className="bg-white rounded-2xl border border-[#E2DAC6] shadow-sm overflow-hidden">
                  {/* Faixa Institucional Topo */}
                  <div className="h-1.5 bg-[#1A3C34]" />
                  <div className="h-0.5 bg-[#C5A059]" />

                  <div className="p-5 sm:p-6 space-y-5 text-[#1C2114]">
                    {/* Cabeçalho com Logo Oficial Clínica Elo */}
                    <div className="text-center border-b border-stone-200 pb-4">
                      <img
                        src={DOCTOR_INFO.logoImage}
                        alt="Logotipo oficial da Clínica Elo"
                        className="w-16 h-16 rounded-full object-cover mx-auto mb-2.5 border border-[#E2DAC6] shadow-2xs"
                      />
                      <div className="font-serif font-bold text-base text-[#1A3C34]">
                        {DOCTOR_INFO.clinicFullName}
                      </div>
                      <div className="text-[11px] text-stone-600 mt-0.5">
                        {DOCTOR_INFO.fullName} · {DOCTOR_INFO.crm} | {DOCTOR_INFO.rqe}
                      </div>
                      <div className="text-[10px] text-stone-500 mt-0.5">
                        {DOCTOR_INFO.addressShort} · {DOCTOR_INFO.phone}
                      </div>
                    </div>

                    {/* Título do Documento */}
                    <div className="text-center">
                      <h3 className="font-serif font-bold text-sm tracking-wide text-[#1A3C34] uppercase">
                        Encaminhamento Médico
                      </h3>
                    </div>

                    {/* Bloco Dados do Paciente */}
                    <div className="bg-[#FAF7F0] border border-[#E2DAC6] rounded-xl p-3 space-y-1 text-xs">
                      <div className="flex items-center justify-between gap-2 text-[10px] font-bold text-[#8F7030]">
                        <span>DADOS DO PACIENTE</span>
                        <span className="font-normal text-stone-500">Data: {formatDateBR(dataEmissao)}</span>
                      </div>
                      <div className="font-bold text-stone-900">{paciente.nome}</div>
                      <div className="text-[11px] text-stone-600 flex flex-wrap gap-x-3 gap-y-0.5">
                        {paciente.cpf && <span>CPF: {paciente.cpf}</span>}
                        {paciente.data_nascimento && (
                          <span>
                            Nasc.: {paciente.data_nascimento}
                            {patientAge !== null ? ` (${patientAge} anos)` : ''}
                          </span>
                        )}
                        {paciente.telefone && <span>Tel.: {paciente.telefone}</span>}
                      </div>
                      {incluirResumoPaciente && paciente.alergias && paciente.alergias.length > 0 && (
                        <div className="text-[11px] text-red-800 pt-1">
                          <strong>Alergias:</strong> {paciente.alergias.join(', ')}
                        </div>
                      )}
                      {incluirResumoPaciente &&
                        paciente.condicoes_cronicas &&
                        paciente.condicoes_cronicas.length > 0 && (
                          <div className="text-[11px] text-stone-700">
                            <strong>Antecedentes:</strong> {paciente.condicoes_cronicas.join(', ')}
                          </div>
                        )}
                    </div>

                    {/* Destino e Prioridade */}
                    <div className="bg-stone-50 border border-stone-200 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div>
                        <span className="text-[10px] font-bold text-[#1A3C34] block">
                          ENCAMINHAMENTO PARA
                        </span>
                        <span className="font-bold text-stone-900">
                          {especialidadeDestino.trim() || 'Informe a especialidade de destino'}
                        </span>
                      </div>
                      <span className="text-[11px] font-semibold text-[#8F7030]">
                        {prioridade}
                      </span>
                    </div>

                    {/* Hipótese Diagnóstica */}
                    <div className="space-y-1">
                      <div className="text-[10px] font-bold text-[#1A3C34] tracking-wide border-b border-[#C5A059]/60 pb-1 inline-block">
                        HIPÓTESE DIAGNÓSTICA
                      </div>
                      <p className="text-xs text-stone-800 leading-relaxed">
                        {hipoteseDiagnostica.trim() || (
                          <span className="text-stone-400 italic">
                            A hipótese diagnóstica informada aparecerá aqui...
                          </span>
                        )}
                      </p>
                      {cidsSelecionados.length > 0 && (
                        <p className="text-[11px] font-semibold text-stone-600">
                          CID-10: {cidsSelecionados.join(' · ')}
                        </p>
                      )}
                    </div>

                    {/* Descrição do Encaminhamento */}
                    <div className="space-y-1">
                      <div className="text-[10px] font-bold text-[#1A3C34] tracking-wide border-b border-[#C5A059]/60 pb-1 inline-block">
                        DESCRIÇÃO DO ENCAMINHAMENTO
                      </div>
                      <div className="text-xs text-stone-800 leading-relaxed whitespace-pre-line min-h-[96px]">
                        {descricao.trim() || (
                          <span className="text-stone-400 italic">
                            Use um modelo acima ou descreva o quadro clínico, conduta prévia e solicitação ao especialista...
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Data e Assinatura da Dra. Cibele */}
                    <div className="pt-4 text-center space-y-2">
                      <p className="text-[11px] text-stone-600">
                        Rio Branco - AC, {formatDateExtenso(dataEmissao)}.
                      </p>

                      <div className="pt-2 flex flex-col items-center">
                        {incluirAssinaturaEletronica ? (
                          signatureDataUrl ? (
                            <img
                              src={signatureDataUrl}
                              alt="Assinatura da Dra. Cibele Cristina"
                              className="h-14 max-w-[200px] object-contain -mb-2"
                            />
                          ) : (
                            <div className="font-serif italic text-xl text-[#1A3C34] tracking-wide pb-1 select-none">
                              {DOCTOR_INFO.fullName}
                            </div>
                          )
                        ) : (
                          <div className="h-11 flex items-center justify-center">
                            <span className="text-[10px] text-stone-400 italic">
                              Espaço reservado para assinatura manual
                            </span>
                          </div>
                        )}

                        <div className="w-60 border-t border-[#1A3C34] pt-1.5">
                          <div className="text-xs font-bold text-[#1A3C34]">{DOCTOR_INFO.fullName}</div>
                          <div className="text-[10px] text-stone-500">
                            {DOCTOR_INFO.specialty} · {DOCTOR_INFO.crm} · {DOCTOR_INFO.rqe}
                          </div>
                        </div>

                        {incluirAssinaturaEletronica && (
                          <div className="mt-2.5 px-3 py-1.5 rounded-lg bg-[#F6F9F7] border border-[#D0DED7] text-center max-w-full">
                            <div className="inline-flex items-center justify-center gap-1 text-[10px] font-bold text-[#1A3C34]">
                              <ShieldCheck size={12} className="shrink-0" />
                              <span>Assinado eletronicamente · {DOCTOR_INFO.crm}</span>
                            </div>
                            <div className="text-[9px] text-stone-500">
                              MP nº 2.200-2/2001 · Resolução CFM nº 2.299/2021
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* HISTÓRICO DE ENCAMINHAMENTOS DESTE PACIENTE */}
      <div className="space-y-3 pt-2 border-t border-stone-100">
        <h3 className="font-bold text-xs text-stone-700 uppercase tracking-wider flex items-center gap-2">
          <Clock size={14} className="text-stone-400" />
          <span>Encaminhamentos Emitidos para este Paciente ({encaminhamentosDoPaciente.length})</span>
        </h3>

        {encaminhamentosDoPaciente.length > 0 ? (
          <div className="space-y-2.5">
            {encaminhamentosDoPaciente.map((enc) => (
              <div
                key={enc.id}
                className="p-3.5 bg-stone-50 rounded-2xl border border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-stone-300 transition-all"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-xs text-stone-900">
                      {enc.especialidade_destino}
                    </span>
                    <span className="text-[11px] font-semibold text-[#8F7030]">
                      · {enc.prioridade}
                    </span>
                    <span className="text-xs font-mono text-stone-400">
                      {formatDateBR(enc.data_emissao)}
                    </span>
                    <span className="text-[11px] text-stone-500">
                      · {enc.assinatura_eletronica === false ? 'Assinatura manual' : 'Assinatura eletrônica'}
                    </span>
                  </div>
                  <p className="text-xs text-stone-700 font-medium line-clamp-1">
                    Hipótese: {enc.hipotese_diagnostica}
                    {enc.cids && enc.cids.length > 0 ? ` (${enc.cids.join(', ')})` : ''}
                  </p>
                  <p className="text-xs text-stone-500 line-clamp-1">{enc.descricao}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleLoadFromHistory(enc)}
                    className="px-2.5 py-1.5 rounded-xl bg-white border border-stone-200 hover:bg-stone-100 text-stone-700 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
                    title="Carregar dados no editor"
                  >
                    <Copy size={12} />
                    <span>Usar como Base</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleReimprimir(enc)}
                    className="px-3 py-1.5 rounded-xl bg-[#1A3C34] hover:bg-[#122b25] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition-colors shadow-2xs"
                  >
                    <Download size={12} />
                    <span>Baixar PDF</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-stone-400 italic">
            Nenhum encaminhamento emitido anteriormente para este paciente.
          </p>
        )}
      </div>
    </div>
  );
};
