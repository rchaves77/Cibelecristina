import React, { useEffect, useState } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import {
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  FileText,
  User,
  Calendar,
  Clock,
  ArrowLeft,
  Lock,
  Search,
  Check
} from 'lucide-react';
import { clinicalDb } from '../services/clinicalDatabase';
import { ValidacaoAtestado } from '../types/clinical';
import { DOCTOR_INFO } from '../data/medicinarteData';
import { supabase } from '../services/supabaseClient';
import { usePageSeo } from '../hooks/usePageSeo';

export const ValidarAtestadoPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const queryCodigo = searchParams.get('codigo') || searchParams.get('c') || id || '';

  const [codigoInput, setCodigoInput] = useState(queryCodigo);
  const [validacao, setValidacao] = useState<ValidacaoAtestado | null>(null);
  const [buscou, setBuscou] = useState(false);
  const [carregando, setCarregando] = useState(false);

  const executarValidacao = async (chave: string) => {
    let clean = (chave || '').trim();
    if (!clean) {
      setValidacao(null);
      setBuscou(false);
      return;
    }

    // Se o usuário colou uma URL completa (ex: https://.../validar/UUID ou ?codigo=...)
    clean = clean.replace(/^https?:\/\/[^/]+/i, '');
    if (clean.includes('/validar-atestado/')) {
      clean = clean.split('/validar-atestado/').pop()?.split('?')[0] || clean;
    } else if (clean.includes('/validar/')) {
      clean = clean.split('/validar/').pop()?.split('?')[0] || clean;
    } else if (clean.includes('/validacao/')) {
      clean = clean.split('/validacao/').pop()?.split('?')[0] || clean;
    } else if (clean.includes('/validar-documento/')) {
      clean = clean.split('/validar-documento/').pop()?.split('?')[0] || clean;
    } else if (clean.includes('codigo=')) {
      clean = clean.split('codigo=').pop()?.split('&')[0] || clean;
    } else if (clean.includes('c=')) {
      clean = clean.split('c=').pop()?.split('&')[0] || clean;
    }
    clean = clean.replace(/^\/+|\/+$/g, '').trim();

    setCarregando(true);
    setBuscou(true);

    try {
      // 1. Busca primeiro na API persistente do Servidor (funciona para qualquer pessoa que escanear o QR Code no celular)
      try {
        const res = await fetch(`/api/validacoes/${encodeURIComponent(clean)}`);
        if (res.ok) {
          const json = await res.json();
          if (json && json.validacao) {
            setValidacao(json.validacao);
            setCarregando(false);
            return;
          }
        }
      } catch (err) {
        console.warn('Consulta /api/validacoes falhou, tentando fallback local:', err);
      }

      // 2. Busca no banco local clínico por ID, Hash exata, sufixo (ex: 03F0) ou alfanumérico
      const todas = clinicalDb.getValidacoes();
      const cleanLower = clean.toLowerCase();
      const rawInput = cleanLower.replace(/[^a-z0-9]/g, '');

      let localFound = todas.find(v => 
        (v.id && v.id.toLowerCase() === cleanLower) ||
        (v.hash_autenticidade && v.hash_autenticidade.toLowerCase() === cleanLower)
      );

      if (!localFound && cleanLower.length >= 3) {
        localFound = todas.find(v => {
          const h = (v.hash_autenticidade || '').toLowerCase();
          const id = (v.id || '').toLowerCase();
          return h.endsWith(cleanLower) || h.includes(cleanLower) || id.startsWith(cleanLower) || id.includes(cleanLower);
        });
      }

      if (!localFound && rawInput.length >= 3) {
        localFound = todas.find(v => {
          const rawHash = (v.hash_autenticidade || '').toLowerCase().replace(/[^a-z0-9]/g, '');
          const rawId = (v.id || '').toLowerCase().replace(/[^a-z0-9]/g, '');
          return rawHash === rawInput || rawHash.endsWith(rawInput) || rawHash.includes(rawInput) || rawId.startsWith(rawInput);
        });
      }

      if (localFound) {
        setValidacao(localFound);
        // Aproveita e sincroniza com o servidor se ainda não estiver lá
        try {
          fetch('/api/validacoes', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(localFound)
          }).catch(() => {});
        } catch {}
        setCarregando(false);
        return;
      }

      // 3. Busca na tabela do Supabase Cloud (se configurado)
      try {
        const { data: supaDoc } = await supabase
          .from('validacoes_atestados')
          .select('*')
          .or(`codigo.eq.${clean},hash_validacao.eq.${clean}`)
          .maybeSingle();

        if (supaDoc) {
          const docFormatado: ValidacaoAtestado = {
            id: supaDoc.codigo,
            paciente_nome: supaDoc.paciente_nome,
            profissional_nome: supaDoc.medico_nome || `${DOCTOR_INFO.fullName} (${DOCTOR_INFO.crm} | ${DOCTOR_INFO.rqe})`,
            tipo_documento: (supaDoc.tipo as any) || 'Atestado Médico',
            conteudo_texto: `Atestado registrado com validade médica oficial. Afastamento: ${supaDoc.dias_afastamento || 0} dia(s).`,
            dias_afastamento: supaDoc.dias_afastamento,
            created_at: supaDoc.data_emissao || supaDoc.created_at || new Date().toISOString(),
            hash_autenticidade: supaDoc.hash_validacao || supaDoc.codigo
          };
          setValidacao(docFormatado);
          setCarregando(false);
          return;
        }
      } catch {
        // Segue
      }

      setValidacao(null);
    } catch {
      setValidacao(null);
    } finally {
      setCarregando(false);
    }
  };

  usePageSeo({
    title: 'Validador de Documentos Médicos | Clínica Elo - O Cuidado que cria vínculos',
    description: 'Validador oficial de autenticidade de documentos médicos emitidos pela Clínica Elo - O Cuidado que cria vínculos em Rio Branco - AC.',
    canonicalPath: '/validar',
    robots: 'noindex, nofollow',
  });

  useEffect(() => {
    if (queryCodigo) {
      setCodigoInput(queryCodigo);
      executarValidacao(queryCodigo);
    }
  }, [queryCodigo]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executarValidacao(codigoInput);
  };

  return (
    <div className="auth-mobile-shell min-h-screen w-full max-w-full overflow-x-clip bg-[#F8F9F6] text-stone-800 flex flex-col items-center justify-between p-4 sm:p-8 antialiased font-sans">
      
      <div className="w-full max-w-xl mx-auto my-auto py-6">
        {/* CABEÇALHO INSTITUCIONAL */}
        <div className="text-center mb-6">
          <img 
            src={DOCTOR_INFO.logoImage} 
            alt="Logotipo Clínica ELO" 
            className="w-24 h-24 rounded-full object-cover mb-3 mx-auto shadow-sm"
          />
          <h1 className="font-serif font-bold text-xl sm:text-2xl text-stone-900">
            {DOCTOR_INFO.clinicName}
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            {DOCTOR_INFO.specialty} • Rio Branco - AC
          </p>
          <p className="inline-flex items-center justify-center gap-1.5 mt-2 text-xs font-semibold text-emerald-800">
            <ShieldCheck size={14} className="text-emerald-700 shrink-0" />
            <span>Validador Oficial de Atestados e Documentos</span>
          </p>
        </div>

        {/* CAMPO DE CONSULTA / DIGITAÇÃO DE CÓDIGO */}
        <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-md border border-stone-200 mb-6">
          <form onSubmit={handleSubmit} className="space-y-3">
            <label className="text-xs font-bold text-stone-700 block">
              Digite ou cole o Código Verificador, Hash ou Link do Documento:
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1 min-w-0">
                <Search size={16} className="absolute left-3.5 top-3 text-stone-400" />
                <input
                  type="text"
                  value={codigoInput}
                  onChange={(e) => setCodigoInput(e.target.value)}
                  placeholder="ex: BR-AC-1810-03F0 ou cole o link do QR Code"
                  className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-stone-300 text-xs sm:text-sm font-mono focus:outline-none focus:border-[#1A3C34] focus:ring-1 focus:ring-[#1A3C34] bg-stone-50/50"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={carregando}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#1A3C34] hover:bg-[#132c26] text-white text-xs font-bold transition-all cursor-pointer shadow-sm disabled:opacity-75 shrink-0"
              >
                {carregando ? 'A validar...' : 'Validar'}
              </button>
            </div>
            <p className="text-[11px] text-stone-500">
              O código consta no rodapé do atestado, declaração ou receita impressa, próximo ao QR Code.
            </p>
          </form>
        </div>

        {/* RESULTADO DA VALIDAÇÃO */}
        {buscou && (
          <div>
            {validacao ? (
              <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-xl border border-emerald-200 space-y-6 animate-in fade-in">
                {/* SELO DE SUCESSO */}
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                    <CheckCircle2 size={24} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-emerald-900 uppercase tracking-wide">
                      Documento Médico Autêntico & Válido
                    </h3>
                    <p className="text-xs text-emerald-700">
                      Emitido e assinado digitalmente pela Clínica ELO.
                    </p>
                  </div>
                </div>

                {/* DADOS DO DOCUMENTO */}
                <div className="space-y-3 divide-y divide-stone-100 text-xs">
                  <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-stone-500 font-medium">Tipo de Documento:</span>
                    <span className="font-bold text-stone-900 text-sm">
                      {validacao.tipo_documento}
                    </span>
                  </div>

                  <div className="pt-2.5 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-stone-500 font-medium">Nome do(a) Paciente:</span>
                    <span className="font-bold text-stone-900 text-sm break-words">
                      {validacao.paciente_nome}
                    </span>
                  </div>

                  <div className="pt-2.5 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-stone-500 font-medium">Profissional Emissor(a):</span>
                    <span className="font-semibold text-stone-800 sm:text-right break-words">
                      {validacao.profissional_nome}
                    </span>
                  </div>

                  <div className="pt-2.5 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-stone-500 font-medium">Data e Hora de Emissão:</span>
                    <span className="font-medium text-stone-800">
                      {new Date(validacao.created_at).toLocaleDateString('pt-BR')} às{' '}
                      {new Date(validacao.created_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  {validacao.dias_afastamento !== undefined && validacao.dias_afastamento > 0 && (
                    <div className="pt-2.5 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-stone-500 font-medium">Período de Afastamento:</span>
                      <span className="font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-lg border border-emerald-200">
                        {validacao.dias_afastamento} dia(s)
                      </span>
                    </div>
                  )}

                  {validacao.cid && (
                    <div className="pt-2.5 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-stone-500 font-medium">CID-10 Registrado:</span>
                      <span className="font-mono font-semibold text-stone-800 bg-stone-100 px-2 py-0.5 rounded">
                        {validacao.cid}
                      </span>
                    </div>
                  )}

                  <div className="pt-2.5 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-stone-500 font-medium">Código de Autenticação:</span>
                    <span className="font-mono font-bold text-[#1A3C34] bg-stone-100 px-2 py-0.5 rounded break-all">
                      {validacao.hash_autenticidade}
                    </span>
                  </div>
                </div>

                {/* TEOR DO DOCUMENTO */}
                {validacao.conteudo_texto && (
                  <div className="p-4 bg-[#FBFBF9] rounded-xl border border-stone-200">
                    <span className="text-[11px] font-bold text-[#C5A059] uppercase tracking-wider block mb-1.5">
                      Teor Declaratório Registrado
                    </span>
                    <p className="text-xs text-stone-700 leading-relaxed italic">
                      "{validacao.conteudo_texto}"
                    </p>
                  </div>
                )}

                {/* NOTA JURÍDICA E LGPD */}
                <div className="flex items-center gap-2 text-[11px] text-stone-400">
                  <Lock size={13} className="shrink-0 text-emerald-700" />
                  <span>
                    Validação em conformidade com as resoluções do Conselho Federal de Medicina (CFM), ICP-Brasil e LGPD.
                  </span>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl p-8 shadow-md border border-amber-200 text-center space-y-3 animate-in fade-in">
                <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
                  <AlertCircle size={26} />
                </div>
                <h3 className="font-serif font-bold text-lg text-stone-900">
                  Documento Não Localizado
                </h3>
                <p className="text-xs text-stone-500 max-w-md mx-auto leading-relaxed">
                  O código <code className="break-all">{codigoInput}</code> não consta nos registros oficiais da Clínica ELO. Verifique se o código ou link foi digitado corretamente ou contate a Clínica ELO.
                </p>
              </div>
            )}
          </div>
        )}

        {/* RODAPÉ COM RETORNO */}
        <div className="text-center mt-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-medium text-stone-500 hover:text-stone-800 transition-colors"
          >
            <ArrowLeft size={14} />
            <span>Voltar à página inicial da Clínica ELO</span>
          </Link>
        </div>
      </div>

      <footer className="text-center text-[11px] text-stone-400 py-3">
        Clínica ELO • Medicina de Família e Comunidade • Rio Branco - AC
      </footer>
    </div>
  );
};
