import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Calendar,
  Users,
  FileText,
  Award,
  CreditCard,
  DollarSign,
  BarChart3,
  ShieldCheck,
  Globe,
  LogOut,
  Menu,
  X,
  Bell,
  CheckCircle2,
  Stethoscope,
  ChevronRight,
  BookOpen,
  ArrowRightLeft,
  AlertTriangle
} from 'lucide-react';
import { clinicalDb, CLINICAL_DB_SYNC_EVENT, CloudSyncStatus, isCibeleUser } from '../../services/clinicalDatabase';
import { Perfil } from '../../types/clinical';
import { DOCTOR_INFO } from '../../data/medicinarteData';
import { CidSearchModal } from '../common/CidSearchModal';
import { PrimeiroAcessoModal } from '../common/PrimeiroAcessoModal';
import { usePageSeo } from '../../hooks/usePageSeo';

interface SistemaLayoutProps {
  children: React.ReactNode;
}

export const SistemaLayout: React.FC<SistemaLayoutProps> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<Perfil>(clinicalDb.getActiveUser());
  const [perfis, setPerfis] = useState<Perfil[]>(clinicalDb.getPerfis());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [confirmacoesAmanha, setConfirmacoesAmanha] = useState<any[]>([]);
  const [showConfirmacoesModal, setShowConfirmacoesModal] = useState(false);
  const [showCidModal, setShowCidModal] = useState(false);
  const [cloudSyncStatus, setCloudSyncStatus] = useState<CloudSyncStatus>(() => clinicalDb.getCloudSyncStatus());

  // Identificação precisa de perfis da Cibele e Superusuário
  const isCibele = isCibeleUser(currentUser);
  const isSuperUser = currentUser.id === 'perfil-master';
  const isCibeleMed = currentUser.id === 'perfil-cibelemed' || currentUser.usuario === 'cibelemed' || (isCibele && currentUser.role === 'profissional');
  const isCibeleAdm = currentUser.id === 'perfil-cibeleadm' || currentUser.usuario === 'cibeleadm' || (isCibele && currentUser.role === 'admin' && !isSuperUser);

  usePageSeo({
    title: 'Sistema Clínico | Clínica Elo - O Cuidado que cria vínculos',
    description: 'Área restrita de gestão clínica e atendimento da Clínica Elo - O Cuidado que cria vínculos.',
    canonicalPath: location.pathname,
    robots: 'noindex, nofollow',
  });

  useEffect(() => {
    window.scrollTo(0, 0);

    // Guarda de Rotas: Apenas usuários autenticados podem acessar o sistema
    if (!clinicalDb.isAuthenticated()) {
      navigate('/login', { replace: true });
      return;
    }

    const user = clinicalDb.getActiveUser();
    setCurrentUser(user);
    setPerfis(clinicalDb.getPerfis());

    // Proteção estrita de rotas independentes por permissão de perfil
    if (location.pathname === '/sistema/permissoes' && user.role !== 'admin' && !isCibeleUser(user)) {
      navigate('/sistema', { replace: true });
      return;
    }
    if (
      (location.pathname === '/sistema/financeiro' ||
        location.pathname === '/sistema/taxas' ||
        location.pathname === '/sistema/relatorios') &&
      user.permissao_financeiro === false
    ) {
      navigate('/sistema', { replace: true });
      return;
    }
    if (
      (location.pathname.startsWith('/sistema/prontuario') ||
        location.pathname.startsWith('/sistema/prescricoes') ||
        location.pathname.startsWith('/sistema/atestados')) &&
      user.permissao_prontuario_clinico === false
    ) {
      navigate('/sistema', { replace: true });
      return;
    }

    const amanhaList = clinicalDb.getAgendamentosConfirmacaoAmanha();
    setConfirmacoesAmanha(amanhaList);
  }, [location.pathname, navigate]);

  // Listener para sincronização caso a Cibele alterne perfil em outro componente
  useEffect(() => {
    const handleProfileSwitchEvent = (e: any) => {
      if (e.detail) {
        setCurrentUser(e.detail);
      }
    };
    window.addEventListener('cibele_profile_switched', handleProfileSwitchEvent);
    return () => {
      window.removeEventListener('cibele_profile_switched', handleProfileSwitchEvent);
    };
  }, []);

  // Sincronização automática em tempo real com Supabase Cloud entre todos os computadores
  useEffect(() => {
    if (!clinicalDb.isAuthenticated()) return;

    const handleCloudSynced = () => {
      setCloudSyncStatus(clinicalDb.getCloudSyncStatus());
      setConfirmacoesAmanha(clinicalDb.getAgendamentosConfirmacaoAmanha());
    };

    window.addEventListener(CLINICAL_DB_SYNC_EVENT, handleCloudSynced);
    const stopRealtime = clinicalDb.startCloudRealtimeSync();

    return () => {
      window.removeEventListener(CLINICAL_DB_SYNC_EVENT, handleCloudSynced);
      stopRealtime();
    };
  }, []);

  const handleLogout = () => {
    clinicalDb.logout();
    navigate('/login', { replace: true });
  };

  // Alternância direta e autorizada de perfil exclusivamente para a Dra. Cibele
  const handleSwitchCibele = (target: 'cibelemed' | 'cibeleadm') => {
    const updated = clinicalDb.switchCibeleProfile(target);
    if (updated) {
      setCurrentUser(updated);
      window.dispatchEvent(new CustomEvent('cibele_profile_switched', { detail: updated }));
    }
  };

  // Apenas o superusuário de suporte técnico (Clientebox) possui seletor universal
  const handleSwitchMasterUser = (perfilId: string) => {
    if (!isSuperUser) return;
    const target = perfis.find(p => p.id === perfilId);
    if (target) {
      clinicalDb.setActiveUser(target);
      setCurrentUser(target);
      window.dispatchEvent(new CustomEvent('cibele_profile_switched', { detail: target }));
    }
  };

  const navItems = [
    { label: 'Agenda & Calendário', path: '/sistema', icon: Calendar },
    { label: 'Pacientes', path: '/sistema/pacientes', icon: Users },
    { label: 'Prontuário do Paciente', path: '/sistema/prontuario', icon: BookOpen, highlight: true },
    { label: 'Prescrições & Exames', path: '/sistema/prescricoes', icon: FileText },
    { label: 'Atestados com QR Code', path: '/sistema/atestados', icon: Award },
    { label: 'Simulador de Taxas', path: '/sistema/taxas', icon: CreditCard },
    { label: 'Financeiro & Caixa', path: '/sistema/financeiro', icon: DollarSign },
    { label: 'Relatórios & Gráficos', path: '/sistema/relatorios', icon: BarChart3 },
    { label: 'Perfis & Acessos', path: '/sistema/permissoes', icon: ShieldCheck },
  ];

  // Filtra itens de menu de acordo com o perfil estrito (independência de usuários)
  const filteredNavItems = navItems.filter((item) => {
    // Perfis & Acessos: Apenas admin ou a Cibele
    if (item.path === '/sistema/permissoes') {
      return currentUser.role === 'admin' || isCibele;
    }
    // Módulos Clínicos (Sigilo Médico: recepção não tem acesso)
    if (
      item.path === '/sistema/prontuario' ||
      item.path === '/sistema/prescricoes' ||
      item.path === '/sistema/atestados'
    ) {
      return currentUser.permissao_prontuario_clinico !== false;
    }
    // Módulos Financeiros (Livro caixa e taxas)
    if (
      item.path === '/sistema/financeiro' ||
      item.path === '/sistema/taxas' ||
      item.path === '/sistema/relatorios'
    ) {
      return currentUser.permissao_financeiro !== false;
    }
    return true;
  });

  if (!clinicalDb.isAuthenticated()) {
    return null;
  }

  return (
    <div className="sistema-shell min-h-screen w-full max-w-full overflow-x-clip bg-[#F8F9F6] text-stone-800 flex flex-col md:flex-row antialiased font-sans">
      {/* SIDEBAR DESKTOP */}
      <aside className="hidden md:flex flex-col w-64 bg-[#142E28] text-white border-r border-[#1B3E36] shrink-0">
        {/* Header do Sistema com Identidade Visual Clínica ELO */}
        <div className="p-4 border-b border-[#1D443B] flex items-center gap-3">
          <img 
            src={DOCTOR_INFO.logoMarkImage} 
            alt="Logo Clínica ELO" 
            className="w-10 h-10 rounded-full object-cover border border-[#C5A059]/60 shadow-md shrink-0"
          />
          <div className="min-w-0">
            <h1 className="font-serif font-semibold text-sm tracking-wide text-white truncate">
              {DOCTOR_INFO.clinicName}
            </h1>
            <p className="text-[11px] text-[#C5A059] font-medium tracking-tight truncate">
              Sistema Clínico • Rio Branco/AC
            </p>
          </div>
        </div>

        {/* STATUS DO USUÁRIO & CONTROLE EXCLUSIVO DE PERFIL */}
        <div className="p-2 border-b border-[#1D443B]">
          {isCibeleMed ? (
            /* CARTÃO MODO MÉDICA (VERDE ESMERALDA CLÍNICO & OURO) */
            <div className="p-3 bg-gradient-to-b from-[#0F2D24] to-[#0A1E18] border-2 border-emerald-500/50 rounded-2xl shadow-lg relative overflow-hidden">
              <div className="flex items-center justify-between mb-1.5">
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/25 border border-emerald-400/50 text-[10px] font-bold text-emerald-300">
                  <Stethoscope size={12} className="text-emerald-300" />
                  MODO MÉDICA CLÍNICA
                </span>
                <span className="text-[9px] font-mono text-emerald-300 bg-emerald-950/80 px-1.5 py-0.5 rounded border border-emerald-700/60 font-bold">
                  cibelemed
                </span>
              </div>
              <h2 className="font-serif font-bold text-xs text-white">Dra. Cibele Cristina</h2>
              <p className="text-[11px] text-[#C5A059] font-medium tracking-tight">
                {DOCTOR_INFO.crm} • {DOCTOR_INFO.rqe}
              </p>
              <div className="text-[10px] text-emerald-200/90 mt-1 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>SOAP • Prescrições • Atestados</span>
              </div>

              {/* Botão de Alternância Direta Exclusivo da Cibele */}
              <button
                type="button"
                onClick={() => handleSwitchCibele('cibeleadm')}
                className="mt-2.5 w-full flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 text-amber-200 border border-amber-500/50 text-[11px] font-semibold transition-all cursor-pointer shadow-sm group"
                title="Mudar imediatamente para o perfil administrativo"
              >
                <ArrowRightLeft size={13} className="text-amber-300 group-hover:rotate-180 transition-transform duration-300" />
                <span>Mudar p/ Gestão (cibeleadm)</span>
              </button>
            </div>
          ) : isCibeleAdm ? (
            /* CARTÃO MODO ADMIN (DOURADO NOBRE & ÂMBAR EXECUTIVO) */
            <div className="p-3 bg-gradient-to-b from-[#2B2313] to-[#1B160C] border-2 border-[#C5A059]/80 rounded-2xl shadow-lg relative overflow-hidden">
              <div className="flex items-center justify-between mb-1.5">
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-amber-500/25 border border-amber-400/60 text-[10px] font-bold text-amber-300">
                  <ShieldCheck size={12} className="text-amber-300" />
                  MODO GESTÃO ADMIN
                </span>
                <span className="text-[9px] font-mono text-amber-300 bg-amber-950/80 px-1.5 py-0.5 rounded border border-amber-700/60 font-bold">
                  cibeleadm
                </span>
              </div>
              <h2 className="font-serif font-bold text-xs text-white">Cibele Cristina</h2>
              <p className="text-[11px] text-[#C5A059] font-medium tracking-tight">
                Administradora Geral da Clínica
              </p>
              <div className="text-[10px] text-amber-200/90 mt-1 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                <span>Financeiro • Livro Caixa • Gestão</span>
              </div>

              {/* Botão de Alternância Direta Exclusivo da Cibele */}
              <button
                type="button"
                onClick={() => handleSwitchCibele('cibelemed')}
                className="mt-2.5 w-full flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/35 text-emerald-200 border border-emerald-500/50 text-[11px] font-semibold transition-all cursor-pointer shadow-sm group"
                title="Mudar imediatamente para o perfil médico"
              >
                <ArrowRightLeft size={13} className="text-emerald-300 group-hover:rotate-180 transition-transform duration-300" />
                <span>Mudar p/ Médica (cibelemed)</span>
              </button>
            </div>
          ) : isSuperUser ? (
            /* MODO MASTER CLIENTEBOX (MANUTENÇÃO TÉCNICA) */
            <div className="p-2.5 bg-[#1A1A2E] border border-indigo-500/40 rounded-xl">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-300">
                  Superusuário Técnico
                </span>
                <span className="text-[9px] px-1.5 py-0.2 rounded bg-indigo-500/30 text-indigo-200 font-mono">
                  Master
                </span>
              </div>
              <span className="text-xs font-bold text-white block">ClienteBox Plus</span>
              <select
                value={currentUser.id}
                onChange={(e) => handleSwitchMasterUser(e.target.value)}
                className="mt-2 w-full bg-[#121224] border border-indigo-500/40 text-xs text-indigo-100 rounded-lg p-1.5"
              >
                {perfis.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nome} ({p.role.toUpperCase()})
                  </option>
                ))}
              </select>
            </div>
          ) : (
            /* USUÁRIO INDEPENDENTE (SECRETÁRIA, RECEPÇÃO OU TI) */
            <div className="p-3 bg-[#112620] border border-[#1E4339] rounded-xl">
              <span className="text-[10px] uppercase font-semibold tracking-wider text-stone-400 block mb-1">
                Sessão Conectada
              </span>
              <h3 className="font-serif font-bold text-xs text-white truncate">{currentUser.nome}</h3>
              <p className="text-[11px] text-[#C5A059] font-medium capitalize mt-0.5">
                {currentUser.role === 'secretaria' ? 'Recepção / Secretária' : currentUser.role}
              </p>
              <p className="text-[10px] text-stone-400 mt-1">Sessão individual protegida</p>
            </div>
          )}
        </div>

        {/* Navegação Principal Filtrada por Perfil */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {filteredNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path || 
              (item.path !== '/sistema' && location.pathname.startsWith(item.path));
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-[#C5A059] text-[#142E28] shadow-sm font-semibold'
                    : 'text-stone-300 hover:bg-[#1C3F36] hover:text-white'
                }`}
              >
                <Icon size={16} className={isActive ? 'text-[#142E28]' : 'text-[#C5A059]'} />
                <span className="truncate">{item.label}</span>
                {item.highlight && !isActive && (
                  <span className="ml-auto w-2 h-2 rounded-full bg-[#C5A059]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Acesso ao Site Oficial Público & Sair */}
        <div className="p-3 border-t border-[#1D443B] space-y-2">
          <Link
            to="/"
            className="flex items-center justify-between w-full px-3 py-2 rounded-xl bg-[#1C3F36] hover:bg-[#234F44] text-stone-200 text-xs font-medium transition-colors"
          >
            <div className="flex items-center gap-2">
              <Globe size={15} className="text-[#C5A059]" />
              <span>Ver Site Oficial</span>
            </div>
            <ChevronRight size={14} className="text-stone-400" />
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 w-full px-3 py-1.5 text-stone-400 hover:text-rose-300 text-xs font-medium transition-colors cursor-pointer"
          >
            <LogOut size={14} />
            <span>Encerrar Sessão</span>
          </button>
        </div>
      </aside>

      {/* HEADER MOBILE */}
      <header className="md:hidden flex items-center justify-between gap-2 bg-[#142E28] text-white p-3 border-b border-[#1B3E36] sticky top-0 z-30 shadow-sm w-full max-w-full">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <img 
            src={DOCTOR_INFO.logoMarkImage} 
            alt="Logo Clínica ELO" 
            className="w-8 h-8 rounded-full object-cover border border-[#C5A059]/60 shrink-0"
          />
          <div className="min-w-0">
            <h1 className="font-serif font-semibold text-xs text-white truncate">{DOCTOR_INFO.clinicName}</h1>
            {isCibeleMed ? (
              <span className="inline-flex items-center gap-1 text-[10px] text-emerald-300 font-bold truncate">
                <Stethoscope size={10} /> Médica • {DOCTOR_INFO.crm}
              </span>
            ) : isCibeleAdm ? (
              <span className="inline-flex items-center gap-1 text-[10px] text-amber-300 font-bold truncate">
                <ShieldCheck size={10} /> Gestão Admin
              </span>
            ) : (
              <p className="text-[10px] text-[#C5A059] truncate">{currentUser.nome}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Botão Rápido de Alternância no Mobile exclusivo para a Cibele */}
          {isCibele && (
            <button
              type="button"
              onClick={() => handleSwitchCibele(isCibeleMed ? 'cibeleadm' : 'cibelemed')}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold border transition-colors ${
                isCibeleMed
                  ? 'bg-amber-500/20 text-amber-200 border-amber-400/50'
                  : 'bg-emerald-500/20 text-emerald-200 border-emerald-400/50'
              }`}
            >
              <ArrowRightLeft size={11} />
              <span>{isCibeleMed ? 'Gestão' : 'Médica'}</span>
            </button>
          )}

          {confirmacoesAmanha.length > 0 && (
            <button
              onClick={() => setShowConfirmacoesModal(true)}
              className="p-1.5 rounded-lg bg-[#1C3F36] text-[#C5A059] relative"
              title="Confirmações de amanhã"
            >
              <Bell size={17} />
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] flex items-center justify-center font-bold">
                {confirmacoesAmanha.length}
              </span>
            </button>
          )}

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg bg-[#1C3F36] text-stone-200"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      {/* DRAWER MOBILE */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)}>
          <div
            className="w-72 max-w-[80vw] h-full bg-[#142E28] text-white flex flex-col p-4 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#1D443B]">
              <div className="flex items-center gap-2 min-w-0">
                <img
                  src={DOCTOR_INFO.logoMarkImage}
                  alt="Logo Clínica ELO"
                  className="w-7 h-7 rounded-full object-cover border border-[#C5A059]/60 shrink-0"
                />
                <span className="font-serif font-bold text-[#C5A059] truncate">{DOCTOR_INFO.clinicName}</span>
              </div>
              <button onClick={() => setMobileMenuOpen(false)} className="text-stone-400">
                <X size={20} />
              </button>
            </div>

            {/* Informações de Perfil no Menu Mobile */}
            <div className="py-2 border-b border-[#1D443B]">
              {isCibeleMed ? (
                <div className="p-3 bg-[#0F2D24] border border-emerald-500/50 rounded-xl">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold text-emerald-300">MODO MÉDICA</span>
                    <span className="text-[9px] font-mono text-emerald-300">cibelemed</span>
                  </div>
                  <p className="text-xs font-bold text-white">Dra. Cibele Cristina</p>
                  <p className="text-[10px] text-[#C5A059]">{DOCTOR_INFO.crm} • {DOCTOR_INFO.rqe}</p>
                  <button
                    type="button"
                    onClick={() => {
                      handleSwitchCibele('cibeleadm');
                      setMobileMenuOpen(false);
                    }}
                    className="mt-2 w-full flex items-center justify-center gap-1.5 py-1 px-2 rounded-lg bg-amber-500/20 text-amber-200 border border-amber-500/40 text-xs font-bold"
                  >
                    <ArrowRightLeft size={12} />
                    <span>Mudar para Gestão (cibeleadm)</span>
                  </button>
                </div>
              ) : isCibeleAdm ? (
                <div className="p-3 bg-[#2B2313] border border-[#C5A059]/60 rounded-xl">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold text-amber-300">MODO GESTÃO</span>
                    <span className="text-[9px] font-mono text-amber-300">cibeleadm</span>
                  </div>
                  <p className="text-xs font-bold text-white">Cibele Cristina</p>
                  <p className="text-[10px] text-[#C5A059]">Administradora da Clínica</p>
                  <button
                    type="button"
                    onClick={() => {
                      handleSwitchCibele('cibelemed');
                      setMobileMenuOpen(false);
                    }}
                    className="mt-2 w-full flex items-center justify-center gap-1.5 py-1 px-2 rounded-lg bg-emerald-500/20 text-emerald-200 border border-emerald-500/40 text-xs font-bold"
                  >
                    <ArrowRightLeft size={12} />
                    <span>Mudar para Médica (cibelemed)</span>
                  </button>
                </div>
              ) : isSuperUser ? (
                <div className="p-2.5 bg-[#1A1A2E] border border-indigo-500/40 rounded-xl">
                  <span className="text-[10px] uppercase font-bold text-indigo-300 block mb-1">Superusuário</span>
                  <select
                    value={currentUser.id}
                    onChange={(e) => handleSwitchMasterUser(e.target.value)}
                    className="w-full bg-[#121224] border border-indigo-500/40 text-xs text-indigo-100 rounded-lg p-1.5"
                  >
                    {perfis.map((p) => (
                      <option key={p.id} value={p.id}>{p.nome}</option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="p-2.5 bg-[#112620] border border-[#1E4339] rounded-xl">
                  <span className="text-[10px] text-stone-400 block">Sessão Conectada:</span>
                  <span className="text-xs font-bold text-white block">{currentUser.nome}</span>
                  <span className="text-[10px] text-[#C5A059] capitalize">{currentUser.role}</span>
                </div>
              )}
            </div>

            <nav className="flex-1 space-y-1 overflow-y-auto">
              {filteredNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path || 
                  (item.path !== '/sistema' && location.pathname.startsWith(item.path));
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium ${
                      isActive ? 'bg-[#C5A059] text-[#142E28] font-bold' : 'text-stone-300'
                    }`}
                  >
                    <Icon size={16} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="pt-3 border-t border-[#1D443B] space-y-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setShowCidModal(true);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-xl bg-[#1C3F36] text-stone-200 text-xs font-medium text-left"
              >
                <BookOpen size={15} className="text-[#C5A059]" />
                <span>Consultar Tabela CID-10</span>
              </button>

              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#1C3F36] text-stone-200 text-xs font-medium"
              >
                <Globe size={15} className="text-[#C5A059]" />
                <span>Ver Site Oficial</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="w-full flex items-center gap-2 px-3 py-1.5 text-stone-400 hover:text-rose-300 text-xs text-left cursor-pointer"
              >
                <LogOut size={14} />
                <span>Encerrar Sessão</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ÁREA PRINCIPAL COM TOPBAR E CONTEÚDO */}
      <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
        {/* FAIXA COLORIDA DE IDENTIFICAÇÃO DO PERFIL (DENTRO DA MARCA) */}
        <div
          className={`h-1.5 w-full shrink-0 ${
            isCibeleMed
              ? 'bg-gradient-to-r from-emerald-600 via-[#1A3C34] to-[#C5A059]'
              : isCibeleAdm
              ? 'bg-gradient-to-r from-amber-500 via-[#C5A059] to-[#92400E]'
              : isSuperUser
              ? 'bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-700'
              : 'bg-[#142E28]'
          }`}
        />

        {/* TOPBAR DESKTOP */}
        <header className="hidden md:flex items-center justify-between bg-white border-b border-stone-200 px-6 py-2.5 shrink-0 shadow-xs">
          {/* BANNER DISTINTIVO DO PERFIL ATUAL COM COR DA MARCA */}
          <div className="flex items-center gap-3">
            {isCibeleMed ? (
              <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950 shadow-xs">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-pulse shrink-0" />
                <div className="text-xs">
                  <span className="font-bold text-emerald-900">Modo Médico Ativo:</span>{' '}
                  <strong className="text-emerald-950">Dra. Cibele Cristina</strong>{' '}
                  <span className="text-[11px] text-emerald-700 font-mono">({DOCTOR_INFO.crm} • {DOCTOR_INFO.rqe})</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleSwitchCibele('cibeleadm')}
                  className="ml-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition-all shadow-xs cursor-pointer group"
                  title="Mudar diretamente para o perfil de Gestão da Clínica"
                >
                  <ShieldCheck size={13} className="text-amber-100" />
                  <span>Trocar p/ Gestão (cibeleadm)</span>
                  <ChevronRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            ) : isCibeleAdm ? (
              <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 shadow-xs">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-600 animate-pulse shrink-0" />
                <div className="text-xs">
                  <span className="font-bold text-amber-950">Modo Gestão Ativo:</span>{' '}
                  <strong className="text-amber-950">Cibele Cristina (Administradora)</strong>{' '}
                  <span className="text-[11px] text-amber-800 font-medium">— Financeiro & Coordenação</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleSwitchCibele('cibelemed')}
                  className="ml-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-all shadow-xs cursor-pointer group"
                  title="Mudar diretamente para o perfil de Médica Clínica"
                >
                  <Stethoscope size={13} className="text-emerald-200" />
                  <span>Trocar p/ Médica (cibelemed)</span>
                  <ChevronRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            ) : isSuperUser ? (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-950 text-xs">
                <span className="font-bold text-indigo-900">Sessão Técnica:</span> Superusuário ClienteBox
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                  Ambiente Clínico
                </span>
                <span className="text-stone-300">•</span>
                <span className="text-xs text-stone-600 font-medium">
                  Usuário: <strong className="text-stone-800">{currentUser.nome}</strong> ({currentUser.role === 'secretaria' ? 'Recepção' : currentUser.role})
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            {/* Botão de Consulta Rápida CID-10 */}
            <button
              type="button"
              onClick={() => setShowCidModal(true)}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-[#1A3C34] text-stone-700 hover:text-white border border-stone-200 text-xs font-semibold transition-all group cursor-pointer"
              title="Classificação Internacional de Doenças (CID-10)"
            >
              <BookOpen size={14} className="text-[#1A3C34] group-hover:text-[#C5A059] transition-colors" />
              <span>Tabela CID-10</span>
            </button>

            {/* Notificação de Confirmação Automática via WhatsApp */}
            <button
              type="button"
              onClick={() => setShowConfirmacoesModal(true)}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 text-xs font-medium transition-colors cursor-pointer"
            >
              <Bell size={14} className="text-emerald-700" />
              <span>WhatsApp</span>
              {confirmacoesAmanha.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-emerald-600 text-white text-[10px] font-bold">
                  {confirmacoesAmanha.length} amanhã
                </span>
              )}
            </button>

            {/* Badge do Usuário Logado */}
            <div className="flex items-center gap-2 pl-3 border-l border-stone-200">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shadow-xs ${
                  isCibeleMed
                    ? 'bg-emerald-700 border border-emerald-500'
                    : isCibeleAdm
                    ? 'bg-[#C5A059] text-stone-900 border border-amber-600'
                    : 'bg-[#1A3C34]'
                }`}
              >
                {isCibeleMed ? <Stethoscope size={14} /> : isCibeleAdm ? <ShieldCheck size={14} /> : currentUser.nome.charAt(0)}
              </div>
              <div className="text-left">
                <span className="block text-xs font-semibold text-stone-800 leading-tight">
                  {currentUser.nome.split(' ')[0]} {currentUser.nome.split(' ')[1] || ''}
                </span>
                <span className="block text-[10px] text-stone-500 capitalize">
                  {currentUser.usuario || currentUser.role}
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* MODAL DE CONFIRMAÇÕES WHATSAPP */}
        {showConfirmacoesModal && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-xl w-full p-4 sm:p-6 shadow-2xl border border-stone-200 max-h-[90vh] flex flex-col animate-in fade-in">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-stone-100">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                    <CheckCircle2 size={20} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-serif font-bold text-base text-stone-900">
                      Confirmações via WhatsApp
                    </h3>
                    <p className="text-xs text-stone-500">
                      Pacientes com consultas marcadas para o próximo dia útil
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowConfirmacoesModal(false)}
                  className="p-1.5 text-stone-400 hover:text-stone-700 rounded-lg cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="py-4 flex-1 overflow-y-auto space-y-3">
                {confirmacoesAmanha.length === 0 ? (
                  <div className="p-6 text-center text-stone-500 text-xs bg-stone-50 rounded-xl border border-dashed border-stone-200">
                    Nenhum paciente pendente de confirmação para amanhã.
                  </div>
                ) : (
                  confirmacoesAmanha.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 bg-stone-50 hover:bg-emerald-50/50 rounded-xl border border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-xs text-stone-900">
                            {item.agendamento.paciente_nome}
                          </span>
                          <span className="px-2 py-0.5 text-[10px] bg-stone-200 text-stone-700 rounded font-medium">
                            {item.horaFormatada}
                          </span>
                        </div>
                        <p className="text-[11px] text-stone-500 mt-0.5">
                          {item.agendamento.servico_nome} • {item.agendamento.paciente_telefone}
                        </p>
                      </div>

                      <a
                        href={item.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium shrink-0 transition-colors shadow-sm"
                      >
                        <span>Enviar WhatsApp</span>
                      </a>
                    </div>
                  ))
                )}
              </div>

              <div className="pt-3 border-t border-stone-100 flex justify-end">
                <button
                  onClick={() => setShowConfirmacoesModal(false)}
                  className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-medium rounded-xl transition-colors cursor-pointer"
                >
                  Fechar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* CONTEÚDO DA PÁGINA (re-monta instantaneamente se o perfil mudar) */}
        <main key={currentUser.id} className="flex-1 w-full max-w-full min-w-0 p-3 sm:p-4 md:p-6 pb-24 md:pb-6 overflow-y-auto overflow-x-hidden">
          {cloudSyncStatus.state === 'table_missing' && location.pathname !== '/sistema/permissoes' && (
            <div className="mb-4 p-3.5 sm:p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs print:hidden">
              <div className="flex items-start gap-2.5 min-w-0">
                <AlertTriangle size={18} className="text-amber-600 shrink-0 mt-0.5" />
                <div className="text-xs leading-relaxed">
                  <strong className="font-bold block text-amber-950">
                    Sincronização entre computadores pendente de ativação única
                  </strong>
                  <span className="text-amber-900">
                    Os cadastros feitos neste computador ainda estão salvos apenas localmente até a tabela da nuvem ser ativada no Supabase.
                  </span>
                </div>
              </div>
              {(currentUser.role === 'admin' || isCibele) && (
                <Link
                  to="/sistema/permissoes?tab=supabase"
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1A3C34] hover:bg-[#142E28] text-white text-xs font-semibold shrink-0 transition-colors shadow-xs"
                >
                  <span>Ativar agora</span>
                  <ChevronRight size={14} />
                </Link>
              )}
            </div>
          )}
          {children}
        </main>
      </div>

      {/* BARRA DE NAVEGAÇÃO RÁPIDA INFERIOR MOBILE (TOUCH FRIENDLY / IPHONE & ANDROID) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#142E28] border-t border-[#1D443B] px-1 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] flex items-center justify-between gap-0.5 shadow-xl backdrop-blur-md">
        <Link
          to="/sistema"
          className={`flex-1 min-w-0 flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all min-h-[44px] ${
            location.pathname === '/sistema'
              ? 'text-[#C5A059] font-bold bg-[#1C3F36]'
              : 'text-stone-300 hover:text-white'
          }`}
        >
          <Calendar size={18} className="shrink-0" />
          <span className="text-[10px] mt-0.5 truncate max-w-full">Agenda</span>
        </Link>

        <Link
          to="/sistema/pacientes"
          className={`flex-1 min-w-0 flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all min-h-[44px] ${
            location.pathname.startsWith('/sistema/pacientes')
              ? 'text-[#C5A059] font-bold bg-[#1C3F36]'
              : 'text-stone-300 hover:text-white'
          }`}
        >
          <Users size={18} className="shrink-0" />
          <span className="text-[10px] mt-0.5 truncate max-w-full">Pacientes</span>
        </Link>

        {currentUser.permissao_prontuario_clinico !== false && (
          <Link
            to="/sistema/prontuario"
            className={`flex-1 min-w-0 flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all min-h-[44px] relative ${
              location.pathname.startsWith('/sistema/prontuario')
                ? 'text-[#C5A059] font-bold bg-[#1C3F36]'
                : 'text-stone-300 hover:text-white'
            }`}
          >
            <BookOpen size={18} className="shrink-0" />
            <span className="text-[10px] mt-0.5 truncate max-w-full">Prontuário</span>
            <span className="absolute top-1 right-2 w-1.5 h-1.5 rounded-full bg-[#C5A059]" />
          </Link>
        )}

        {currentUser.permissao_prontuario_clinico !== false && (
          <Link
            to="/sistema/atestados"
            className={`flex-1 min-w-0 flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all min-h-[44px] ${
              location.pathname.startsWith('/sistema/atestados')
                ? 'text-[#C5A059] font-bold bg-[#1C3F36]'
                : 'text-stone-300 hover:text-white'
            }`}
          >
            <Award size={18} className="shrink-0" />
            <span className="text-[10px] mt-0.5 truncate max-w-full">Atestados</span>
          </Link>
        )}

        {currentUser.permissao_financeiro !== false && currentUser.permissao_prontuario_clinico === false && (
          <Link
            to="/sistema/financeiro"
            className={`flex-1 min-w-0 flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all min-h-[44px] ${
              location.pathname.startsWith('/sistema/financeiro')
                ? 'text-[#C5A059] font-bold bg-[#1C3F36]'
                : 'text-stone-300 hover:text-white'
            }`}
          >
            <DollarSign size={18} className="shrink-0" />
            <span className="text-[10px] mt-0.5 truncate max-w-full">Financeiro</span>
          </Link>
        )}

        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="flex-1 min-w-0 flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all min-h-[44px] text-stone-300 hover:text-white cursor-pointer"
        >
          <Menu size={18} className="shrink-0" />
          <span className="text-[10px] mt-0.5 truncate max-w-full">Mais</span>
        </button>
      </nav>

      {/* MODAL GLOBAL DE CONSULTA CID-10 & CID-11 */}
      <CidSearchModal
        isOpen={showCidModal}
        onClose={() => setShowCidModal(false)}
      />

      {/* POP-UP MANDATÓRIO DE PRIMEIRO ACESSO (TROCA DE SENHA) */}
      {currentUser.primeiro_acesso && (
        <PrimeiroAcessoModal
          currentUser={currentUser}
          onSuccess={(updatedUser) => {
            setCurrentUser(updatedUser);
            setPerfis(clinicalDb.getPerfis());
          }}
        />
      )}
    </div>
  );
};
