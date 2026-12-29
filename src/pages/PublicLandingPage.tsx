import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Expand, MapPin, X } from 'lucide-react';
import {
  DOCTOR_INFO,
  DOCTOR_TIMELINE,
  CLINIC_ATTENDANCE_NOTICE,
  CLINIC_FACADE_IMAGE,
  CLINIC_SPACE_PHOTOS,
  EDITORIAL_IMAGES,
  PILLARS,
  SERVICES,
  ARTICLES,
  FEATURED_HIGHLIGHTS,
  OFFICE_PROCEDURES,
  FAQ_ITEMS,
  BlogCategoryKey,
  buildClinicWhatsAppUrl,
} from '../data/medicinarteData';
import {
  trackWhatsAppClick,
  trackAppointmentSubmission,
  trackArticleView,
  trackProcedureInteraction,
} from '../utils/analytics';
import { usePageSeo } from '../hooks/usePageSeo';
import { useStickyOverlap } from '../hooks/useStickyOverlap';

interface ModalContent {
  id?: string;
  category: string;
  title: string;
  fullHtml: string;
  serviceKey?: string;
  servicePrompt?: string;
}

type ServiceFocusKey =
  | 'todos'
  | 'fases-da-vida'
  | 'prevencao-cronicas'
  | 'saude-mental'
  | 'online-domiciliar';

export function PublicLandingPage() {
  const location = useLocation();
  const [selectedArticle, setSelectedArticle] = useState<ModalContent | null>(null);
  const [activeSpacePhotoIndex, setActiveSpacePhotoIndex] = useState<number | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const markImageFailed = (key: string) =>
    setFailedImages((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
  const [openFaqId, setOpenFaqId] = useState<string | null>('faq1');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showAllArticles, setShowAllArticles] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<BlogCategoryKey>('todas');
  const [selectedServiceFocus, setSelectedServiceFocus] = useState<ServiceFocusKey>('todos');
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [formName, setFormName] = useState('');
  const [formService, setFormService] = useState('Consulta Médica');
  const [formSuccess, setFormSuccess] = useState(false);
  const [formError, setFormError] = useState('');
  const overlapStackRef = useRef<HTMLDivElement>(null);
  const currentYear = new Date().getFullYear();

  useStickyOverlap(overlapStackRef, [
    showAllArticles,
    selectedCategory,
    selectedServiceFocus,
    openFaqId,
  ]);

  const faqJsonLd = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQ_ITEMS.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    }),
    []
  );

  usePageSeo({
    title: 'Clínica Elo - O Cuidado que cria vínculos',
    description:
      'Clínica Elo - O Cuidado que cria vínculos. Medicina de Família e Comunidade em Rio Branco - AC: consultas, check-up individualizado, doenças crônicas e lavagem otológica com hora marcada.',
    canonicalPath: '/',
    robots: 'index, follow',
    ogType: 'website',
    jsonLd: faqJsonLd,
  });

  // Navegação por hash ao retornar de páginas internas (ex: /#servicos)
  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.replace('#', '');
      const el = document.getElementById(targetId);
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 80);
      }
    }
  }, [location.hash]);

  // IntersectionObserver puro: 1 animação por bloco, 500ms ease-out, uma única vez
  useEffect(() => {
    const blocks = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
    if (blocks.length === 0) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      blocks.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );

    blocks.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [showAllArticles]);

  // Parallax sutil no Hero (<= 8%) + progresso de leitura + voltar ao topo
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;

    const updateScrollEffects = () => {
      rafId = 0;
      const scrollY = window.scrollY;
      setShowBackToTop(scrollY > 360);

      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;
      document.documentElement.style.setProperty('--scroll-progress', progress.toFixed(4));

      if (!prefersReduced) {
        const clampedParallax = Math.min(44, scrollY * 0.075);
        document.documentElement.style.setProperty('--hero-parallax', `${clampedParallax.toFixed(1)}px`);
      } else {
        document.documentElement.style.setProperty('--hero-parallax', '0px');
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScrollEffects);
      }
    };

    updateScrollEffects();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Fechar modal ou menu com Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedArticle(null);
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Travar rolagem apenas enquanto gaveta mobile estiver aberta
  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    if (activeSpacePhotoIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveSpacePhotoIndex(null);
      } else if (e.key === 'ArrowRight') {
        setActiveSpacePhotoIndex((prev) =>
          prev === null ? null : (prev + 1) % CLINIC_SPACE_PHOTOS.length
        );
      } else if (e.key === 'ArrowLeft') {
        setActiveSpacePhotoIndex((prev) =>
          prev === null ? null : (prev - 1 + CLINIC_SPACE_PHOTOS.length) % CLINIC_SPACE_PHOTOS.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeSpacePhotoIndex]);

  const facadePhoto = CLINIC_SPACE_PHOTOS[0];
  const interiorPhotos = CLINIC_SPACE_PHOTOS.slice(1);
  const activeSpacePhoto =
    activeSpacePhotoIndex !== null ? CLINIC_SPACE_PHOTOS[activeSpacePhotoIndex] : null;

  const serviceFocusTabs: { key: ServiceFocusKey; label: string; count: number }[] = [
    { key: 'todos', label: 'Todos os Serviços', count: SERVICES.length },
    { key: 'fases-da-vida', label: 'Todas as Fases da Vida', count: 4 },
    { key: 'prevencao-cronicas', label: 'Consulta, Prevenção & Crônicas', count: 3 },
    { key: 'saude-mental', label: 'Saúde Mental', count: 1 },
    { key: 'online-domiciliar', label: 'Online & Domiciliar', count: 2 },
  ];

  const filteredServices = useMemo(() => {
    if (selectedServiceFocus === 'todos') return SERVICES;
    if (selectedServiceFocus === 'fases-da-vida') {
      return SERVICES.filter((s) =>
        ['saude-mulher', 'saude-homem', 'saude-crianca', 'saude-idoso'].includes(s.id)
      );
    }
    if (selectedServiceFocus === 'prevencao-cronicas') {
      return SERVICES.filter((s) => ['consulta', 'checkup', 'cronicos'].includes(s.id));
    }
    if (selectedServiceFocus === 'saude-mental') {
      return SERVICES.filter((s) => s.id === 'saude-mental');
    }
    return SERVICES.filter((s) => s.id === 'teleconsulta' || s.id === 'domiciliar');
  }, [selectedServiceFocus]);

  const categories: { key: BlogCategoryKey; label: string; count: number }[] = [
    { key: 'todas', label: 'Todos', count: ARTICLES.length },
    { key: 'saude-adulto', label: 'Adulto', count: ARTICLES.filter((a) => a.categoryKey === 'saude-adulto').length },
    { key: 'saude-mulher', label: 'Mulher', count: ARTICLES.filter((a) => a.categoryKey === 'saude-mulher').length },
    { key: 'saude-crianca', label: 'Criança', count: ARTICLES.filter((a) => a.categoryKey === 'saude-crianca').length },
    { key: 'saude-idoso', label: 'Idoso', count: ARTICLES.filter((a) => a.categoryKey === 'saude-idoso').length },
    { key: 'prevencao', label: 'Prevenção', count: ARTICLES.filter((a) => a.categoryKey === 'prevencao').length },
    { key: 'ouvido', label: 'Ouvido', count: ARTICLES.filter((a) => a.categoryKey === 'ouvido').length },
  ];

  const displayedArticles =
    selectedCategory === 'todas'
      ? ARTICLES
      : ARTICLES.filter((a) => a.categoryKey === selectedCategory);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleAllArticles = () => {
    setShowAllArticles((prev) => {
      const next = !prev;
      setTimeout(() => {
        const targetId = next ? 'todos-artigos' : 'conteudos-saude';
        const el = document.getElementById(targetId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
      return next;
    });
  };

  const openArticleModal = (article: ModalContent) => {
    setSelectedArticle(article);
    trackArticleView({
      articleId: article.id || article.title,
      title: article.title,
      category: article.category,
    });
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = formName.trim();
    if (!trimmedName) {
      setFormError('Por favor, informe seu nome completo para continuar.');
      document.getElementById('userName')?.focus();
      return;
    }

    setFormError('');
    setFormSuccess(true);

    const message = `Olá, Clínica ELO! Meu nome é ${trimmedName} e gostaria de agendar ${formService} com a Dra. Cibele Cristina. Poderia me informar os horários disponíveis?`;
    const url = buildClinicWhatsAppUrl(message);

    trackAppointmentSubmission({ service: formService, source: 'formulario_contato', nameProvided: true });
    trackWhatsAppClick({ location: 'formulario_contato', service: formService, label: 'Agendar no WhatsApp', url });

    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.click();
  };

  const generalBookingUrl = buildClinicWhatsAppUrl(
    'Olá, Clínica Elo! Gostaria de agendar uma consulta com a Dra. Cibele Cristina.'
  );
  const teleconsultaBookingUrl = buildClinicWhatsAppUrl(
    'Olá, Clínica Elo! Gostaria de agendar uma Teleconsulta com a Dra. Cibele Cristina.'
  );
  const conveniosInquiryUrl = buildClinicWhatsAppUrl(
    'Olá, Clínica Elo! Gostaria de informações sobre atendimento particular, parcerias e condições de atendimento com a Dra. Cibele Cristina.'
  );

  return (
    <div className="min-h-screen bg-[#FAF7F0] text-[#1C2114]">
      {/* Barra Oficial de Identificação CFM */}
      <div className="compliance-bar w-full" role="region" aria-label="Identificação Profissional e Clínica">
        <div className="container-1200 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="font-semibold text-[#FAF7F0]">{DOCTOR_INFO.fullName}</span>
            <span className="text-[#B69148]" aria-hidden="true">·</span>
            <span className="text-[#DFD8C6]">
              {DOCTOR_INFO.crm} | {DOCTOR_INFO.rqe}
            </span>
            <span className="text-[#B69148] hidden md:inline" aria-hidden="true">·</span>
            <span className="text-[#DFD8C6] hidden md:inline">
              {DOCTOR_INFO.specialty} · {DOCTOR_INFO.schedulingNote}
            </span>
          </div>
          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <Link
              to="/validar"
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#C5A059]/20 hover:bg-[#C5A059]/30 border border-[#C5A059]/50 text-[#FAF7F0] font-semibold transition-colors whitespace-nowrap"
            >
              Validar Atestado
            </Link>
            <Link
              to="/login"
              className="text-[#EFE4CA] hover:text-white underline underline-offset-4 whitespace-nowrap hidden sm:inline"
            >
              Área Restrita
            </Link>
          </div>
        </div>
      </div>

      {/* Header Editorial Fixo: 3 Zonas Limpas (Marca · 5 Links · 1 Ação Principal) */}
      <header className="site-header">
        <div className="header-inner">
          <a href="#inicio" className="brand-wrap" aria-label="Página Inicial — Clínica ELO">
            <img
              src={DOCTOR_INFO.logoMarkImage}
              alt="Logotipo oficial da Clínica ELO"
              width={40}
              height={40}
              className="w-10 h-10 rounded-full object-cover shrink-0 shadow-xs"
            />
            <span className="brand-name">{DOCTOR_INFO.clinicName}</span>
          </a>

          <nav className="header-nav" aria-label="Navegação Principal">
            <a href="#servicos" className="nav-link">Serviços</a>
            <a
              href="#procedimentos"
              className="nav-link"
              onClick={() => trackProcedureInteraction({ procedureName: 'Seção de Procedimentos', source: 'header_nav' })}
            >
              Procedimentos
            </a>
            <a href="#espaco" className="nav-link">Nosso Espaço</a>
            <a href="#historia" className="nav-link">Conheça a Dra. Cibele</a>
            <a href="#contato" className="nav-link">Contato</a>
          </nav>

          <div className="header-desktop-actions">
            <a
              href={generalBookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gold text-sm"
              aria-label="Agendar consulta na Clínica ELO pelo WhatsApp"
              onClick={() =>
                trackWhatsAppClick({
                  location: 'header_agendar',
                  service: 'Consulta Médica',
                  label: 'Agendar no WhatsApp Header',
                  url: generalBookingUrl,
                })
              }
            >
              <span>Agendar no WhatsApp</span>
            </a>
          </div>

          <button
            type="button"
            className={`mobile-menu-btn ${isMobileMenuOpen ? 'active' : ''}`}
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label={isMobileMenuOpen ? 'Fechar menu' : 'Abrir menu de navegação'}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-drawer"
          >
            <span className="hamburger-icon">
              <span className="hamburger-bar" />
              <span className="hamburger-bar" />
              <span className="hamburger-bar" />
            </span>
          </button>
        </div>
        <div className="scroll-progress-bar" aria-hidden="true" />
      </header>

      {/* Backdrop & Gaveta Mobile */}
      <div
        className={`mobile-menu-backdrop ${isMobileMenuOpen ? 'open' : ''}`}
        onClick={() => setIsMobileMenuOpen(false)}
        aria-hidden="true"
      />

      <aside
        id="mobile-drawer"
        className={`mobile-menu-drawer ${isMobileMenuOpen ? 'open' : ''}`}
        aria-label="Menu Mobile de Navegação"
      >
        <div className="drawer-header">
          <div className="drawer-brand">
            <img
              src={DOCTOR_INFO.logoMarkImage}
              alt="Logo Clínica ELO"
              width={44}
              height={44}
              className="w-11 h-11 rounded-full object-cover shrink-0 shadow-xs"
            />
            <div>
              <div className="font-serif font-bold text-lg text-[#1C2114] leading-tight">
                {DOCTOR_INFO.clinicName}
              </div>
              <div className="text-xs text-[#525946]">
                {DOCTOR_INFO.name} · {DOCTOR_INFO.crm}
              </div>
            </div>
          </div>
          <button
            type="button"
            className="drawer-close-btn"
            onClick={() => setIsMobileMenuOpen(false)}
            aria-label="Fechar menu"
          >
            &times;
          </button>
        </div>

        <div className="drawer-content">
          <div>
            <div className="drawer-nav-section-title">Navegação</div>
            <nav className="drawer-nav-list" aria-label="Links do Menu Mobile">
              <a href="#inicio" className="drawer-nav-link" onClick={() => setIsMobileMenuOpen(false)}>
                <span>Início</span>
                <span aria-hidden="true">→</span>
              </a>
              <a href="#como-funciona" className="drawer-nav-link" onClick={() => setIsMobileMenuOpen(false)}>
                <span>Como Funciona o Cuidado</span>
                <span aria-hidden="true">→</span>
              </a>
              <a href="#servicos" className="drawer-nav-link" onClick={() => setIsMobileMenuOpen(false)}>
                <span>Serviços Médicos</span>
                <span aria-hidden="true">→</span>
              </a>
              <a href="#procedimentos" className="drawer-nav-link" onClick={() => setIsMobileMenuOpen(false)}>
                <span>Procedimentos em Consultório</span>
                <span aria-hidden="true">→</span>
              </a>
              <Link
                to="/lavagem-de-ouvido-rio-branco"
                className="drawer-nav-link text-[#7A5A1B]"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <span>Lavagem de Ouvido (Rio Branco)</span>
                <span aria-hidden="true">→</span>
              </Link>
              <a href="#historia" className="drawer-nav-link" onClick={() => setIsMobileMenuOpen(false)}>
                <span>Conheça a Dra. Cibele</span>
                <span aria-hidden="true">→</span>
              </a>
              <a href="#espaco" className="drawer-nav-link" onClick={() => setIsMobileMenuOpen(false)}>
                <span>Conheça Nosso Espaço</span>
                <span aria-hidden="true">→</span>
              </a>
              <a href="#conteudos-saude" className="drawer-nav-link" onClick={() => setIsMobileMenuOpen(false)}>
                <span>Conteúdos de Saúde</span>
                <span aria-hidden="true">→</span>
              </a>
              <a href="#faq" className="drawer-nav-link" onClick={() => setIsMobileMenuOpen(false)}>
                <span>Atendimento & Perguntas Frequentes</span>
                <span aria-hidden="true">→</span>
              </a>
              <a href="#contato" className="drawer-nav-link" onClick={() => setIsMobileMenuOpen(false)}>
                <span>Localização & Agendamento</span>
                <span aria-hidden="true">→</span>
              </a>
            </nav>
          </div>

          <div className="drawer-actions">
            <div className="drawer-nav-section-title">Atendimento com Hora Marcada</div>
            <a
              href={generalBookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gold"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <span>Agendar Consulta no WhatsApp</span>
            </a>
            <a
              href={teleconsultaBookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline-gold"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <span>Agendar Teleconsulta</span>
            </a>
            <Link
              to="/validar"
              className="btn-outline-gold"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <span>Validar Atestado</span>
            </Link>
            <Link
              to="/login"
              className="btn-outline-gold"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <span>Área Restrita da Equipe</span>
            </Link>
          </div>
        </div>

        <div className="drawer-footer-info">
          <div className="font-bold text-[#1C2114] mb-1">
            {DOCTOR_INFO.clinicName} · {DOCTOR_INFO.crm} | {DOCTOR_INFO.rqe}
          </div>
          <div className="mb-1">
            WhatsApp: <strong>{DOCTOR_INFO.phone}</strong>
          </div>
          <a
            href={DOCTOR_INFO.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#7A5A1B] font-semibold underline"
          >
            Conjunto Tangará — Rio Branco/AC ↗
          </a>
        </div>
      </aside>

      {/* CONTEÚDO PRINCIPAL COM STICKY SECTION REVEAL / SCROLL OVERLAP */}
      <div ref={overlapStackRef} className="overlap-stack">
        <main className="contents">
          {/* CAMADA 1 (z-index 1 — MARFIM LUMINOSO): HERO EDITORIAL FUNCTION HEALTH */}
          <span id="inicio" className="sticky-anchor" aria-hidden="true" />
          <section data-sticky-layer className="sticky-layer hero-wrap overlap-hero-layer">
            <div className="sticky-layer-inner">
              <div className="container-1200 overlap-hero-parallax">
                <div className="grid-12 items-stretch">
                  <div className="col-span-7 flex flex-col justify-center py-2">
                    <p className="hero-eyebrow">
                      <span>{DOCTOR_INFO.clinicName}</span>
                      <span aria-hidden="true">·</span>
                      <span>Clínica Geral</span>
                      <span aria-hidden="true">·</span>
                      <span>{DOCTOR_INFO.specialty}</span>
                      <span aria-hidden="true">·</span>
                      <span>Rio Branco, Acre</span>
                    </p>

                    <h1 className="hero-title">
                      O Cuidado que cria <em>vínculos.</em>
                    </h1>

                    <p className="hero-affective-quote">
                      “{DOCTOR_INFO.clinicSubSlogan}”
                    </p>

                    <p className="hero-sub">
                      Atendimento médico individualizado com a{' '}
                      <strong className="text-[#1C2114]">{DOCTOR_INFO.name}</strong> ({DOCTOR_INFO.crm} |{' '}
                      {DOCTOR_INFO.rqe}). Medicina de Família e Comunidade com escuta qualificada, plano de cuidado
                      escrito e acompanhamento contínuo em todas as fases da vida.
                    </p>

                    <div className="hero-actions">
                      <a
                        href={generalBookingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-gold"
                        onClick={() =>
                          trackWhatsAppClick({
                            location: 'hero_cta',
                            service: 'Consulta Geral',
                            label: 'Agendar no WhatsApp Hero',
                            url: generalBookingUrl,
                          })
                        }
                      >
                        <span>Agendar no WhatsApp</span>
                        <span aria-hidden="true">→</span>
                      </a>
                      <a href="#servicos" className="btn-outline-gold">
                        <span>Explorar Serviços</span>
                      </a>
                    </div>
                  </div>

                  <div className="col-span-5">
                    <div className="fh-hero-media">
                      <picture>
                        <img
                          src="/assets/aistudio/dra-cibele-cristina-medica-familia-rio-branco_a1661a84.jpg"
                          alt="Dra. Cibele Cristina — Médica especialista em Medicina de Família e Comunidade na Clínica ELO em Rio Branco, Acre"
                          width={800}
                          height={1000}
                          loading="eager"
                          fetchPriority="high"
                          className="fh-hero-photo"
                        />
                      </picture>

                      <div className="fh-hero-scrim" aria-hidden="true" />

                      <div className="fh-hero-medallion">
                        <img
                          src={DOCTOR_INFO.logoImage}
                          alt="Logotipo oficial da Clínica ELO — Medicina de Família e Comunidade — Dra. Cibele Cristina"
                          width={96}
                          height={96}
                          loading="eager"
                          className="w-full h-full object-cover rounded-full"
                        />
                      </div>

                      <div className="fh-hero-caption">
                        <strong>{DOCTOR_INFO.fullName}</strong>
                        <span>
                          {DOCTOR_INFO.crm} | {DOCTOR_INFO.rqe} · {DOCTOR_INFO.specialty}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Faixa de 4 diferenciais reais com filetes hairline */}
                <div className="fh-facts-bar" aria-label="Diferenciais e informações principais de atendimento">
                  <div className="fh-fact-cell">
                    <span className="fh-fact-label">
                      {DOCTOR_INFO.crm} | {DOCTOR_INFO.rqe}
                    </span>
                    <span className="fh-fact-desc">Graduada em Medicina desde 2008 · Especialista em MFC</span>
                  </div>
                  <div className="fh-fact-cell">
                    <span className="fh-fact-label">Espanha, Portugal & SUS</span>
                    <span className="fh-fact-desc">Experiência internacional e atuação no SUS desde 2013</span>
                  </div>
                  <div className="fh-fact-cell">
                    <span className="fh-fact-label">Todas as Fases da Vida</span>
                    <span className="fh-fact-desc">Crianças, adultos, gestantes e idosos · Hora marcada</span>
                  </div>
                  <div className="fh-fact-cell">
                    <span className="fh-fact-label">Espaço Essences</span>
                    <span className="fh-fact-desc">Rua Maria da Conceição, nº 66 · Conjunto Tangará</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* CAMADA 2 (z-index 2 — BRANCO): COMO FUNCIONA O CUIDADO (TRILHA HORIZONTAL FUNCTION HEALTH) */}
          <span id="como-funciona" className="sticky-anchor" aria-hidden="true" />
          <section
            data-sticky-layer
            className="sticky-layer overlap-sheet overlap-sheet--surface"
            aria-labelledby="heading-pilares"
          >
            <div className="sticky-layer-inner">
              <div className="section-wrap">
                <div className="grid-12 items-end mb-12 reveal-block" data-reveal>
                  <div className="col-span-7">
                    <span className="section-kicker">Como Funciona · Medicina de Família</span>
                    <h2 id="heading-pilares" className="section-title !mb-0">
                      Uma medicina pensada no seu <em>ritmo</em>, com escuta e continuidade
                    </h2>
                  </div>
                  <div className="col-span-5 flex flex-col items-start gap-4">
                    <p className="section-desc section-desc--left">
                      Na Clínica ELO, cada consulta parte da sua história completa — respeitando seu momento de vida,
                      sua família e suas prioridades, com decisões clínicas compartilhadas e baseadas em evidências.
                    </p>
                    <a
                      href={generalBookingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-outline-gold text-sm"
                      onClick={() =>
                        trackWhatsAppClick({
                          location: 'journey_cta',
                          service: 'Consulta Médica',
                          label: 'Agendar Primeira Consulta',
                          url: generalBookingUrl,
                        })
                      }
                    >
                      <span>Agendar Primeira Consulta</span>
                      <span aria-hidden="true">→</span>
                    </a>
                  </div>
                </div>

                <div className="grid-12">
                  {PILLARS.map((pillar) => (
                    <div key={pillar.id} className="col-span-3 reveal-block" data-reveal>
                      <article className="fh-step-card">
                        <span className="fh-step-num">{pillar.indexLabel}</span>
                        <h3>{pillar.title}</h3>
                        <p>{pillar.desc}</p>
                      </article>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* CAMADA 3 (z-index 3 — MARFIM): SERVIÇOS MÉDICOS (EXPLORADOR LATERAL + BENTO FUNCTION HEALTH) */}
          <span id="servicos" className="sticky-anchor" aria-hidden="true" />
          <section
            data-sticky-layer
            className="sticky-layer overlap-sheet overlap-sheet--ivory"
            aria-labelledby="heading-servicos"
          >
            <div className="sticky-layer-inner">
              <div className="section-wrap">
                <div className="grid-12 items-start">
                  {/* Coluna Esquerda: Título Editorial + Navegação por Foco de Cuidado */}
                  <div className="col-span-4 reveal-block" data-reveal>
                    <span className="section-kicker">Atendimento com Hora Marcada · Rio Branco, AC</span>
                    <h2 id="heading-servicos" className="section-title">
                      Cuidado integral para <em>cada fase</em> da sua vida
                    </h2>
                    <p className="section-desc section-desc--left">
                      Todos os atendimentos são realizados pela {DOCTOR_INFO.name} ({DOCTOR_INFO.crm} |{' '}
                      {DOCTOR_INFO.rqe}). Selecione o foco do seu atendimento para agendar diretamente no WhatsApp da
                      Clínica ELO: {DOCTOR_INFO.phone}.
                    </p>

                    <div className="fh-scope-nav" role="tablist" aria-label="Filtrar serviços por foco de cuidado">
                      {serviceFocusTabs.map((tab) => (
                        <button
                          key={tab.key}
                          type="button"
                          role="tab"
                          aria-selected={selectedServiceFocus === tab.key}
                          className={`fh-scope-tab ${selectedServiceFocus === tab.key ? 'active' : ''}`}
                          onClick={() => setSelectedServiceFocus(tab.key)}
                        >
                          <span>{tab.label}</span>
                          <span className="fh-scope-tab-count">{String(tab.count).padStart(2, '0')}</span>
                        </button>
                      ))}
                    </div>

                    <figure className="services-editorial-figure">
                      <div className="services-editorial-figure-media">
                        {!failedImages['services-editorial'] ? (
                          <img
                            src={EDITORIAL_IMAGES.checkupPrevencao}
                            alt="Estetoscópio, aparelho de pressão e plano de cuidado escrito em consultório iluminado da Clínica Elo"
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            onError={() => markImageFailed('services-editorial')}
                            className="w-full h-full object-cover block"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
                            <span className="text-xs font-semibold text-[#7A5A1B]">
                              Clínica Elo · Medicina de Família
                            </span>
                            <span className="text-sm font-serif text-[#1C2114] mt-1">
                              Plano de Cuidado Escrito
                            </span>
                          </div>
                        )}
                      </div>
                      <figcaption className="services-editorial-figure-caption">
                        <div className="text-xs font-semibold text-[#7A5A1B]">
                          Escuta sem pressa · Plano de Cuidado Escrito
                        </div>
                        <p className="text-xs text-[#525946] leading-relaxed mt-1">
                          Cada consulta combina avaliação clínica completa, critérios científicos e orientações claras
                          entregues por escrito.
                        </p>
                      </figcaption>
                    </figure>
                  </div>

                  {/* Coluna Direita: Grade Modular de Serviços */}
                  <div className="col-span-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {filteredServices.map((srv) => {
                        let waAction = 'uma Consulta Médica';
                        let btnLabel = 'Agendar Consulta Presencial';

                        if (srv.id === 'checkup') {
                          waAction = 'um Check-up Individualizado';
                          btnLabel = 'Agendar Check-up Individualizado';
                        } else if (srv.id === 'cronicos') {
                          waAction = 'um acompanhamento de Hipertensão, Diabetes ou Obesidade';
                          btnLabel = 'Agendar Acompanhamento';
                        } else if (srv.id === 'saude-mulher') {
                          waAction = 'uma consulta de Saúde da Mulher';
                          btnLabel = 'Agendar Saúde da Mulher';
                        } else if (srv.id === 'saude-homem') {
                          waAction = 'uma consulta de Saúde do Homem';
                          btnLabel = 'Agendar Saúde do Homem';
                        } else if (srv.id === 'saude-crianca') {
                          waAction = 'uma consulta de Saúde da Criança ou Adolescente';
                          btnLabel = 'Agendar Atendimento Infantil';
                        } else if (srv.id === 'saude-idoso') {
                          waAction = 'uma consulta de Saúde do Idoso';
                          btnLabel = 'Agendar Saúde do Idoso';
                        } else if (srv.id === 'saude-mental') {
                          waAction = 'uma consulta de Saúde Mental';
                          btnLabel = 'Agendar Acolhimento';
                        } else if (srv.id === 'teleconsulta') {
                          waAction = 'uma Teleconsulta';
                          btnLabel = 'Agendar Consulta Online';
                        } else if (srv.id === 'domiciliar') {
                          waAction = 'uma Visita Domiciliar em Rio Branco';
                          btnLabel = 'Solicitar Visita Domiciliar';
                        }

                        const waMsg = `Olá, Clínica Elo! Gostaria de agendar ${waAction} com a Dra. Cibele Cristina. Poderia me informar os horários disponíveis?`;
                        const waUrl = buildClinicWhatsAppUrl(waMsg);

                        return (
                          <article
                            key={srv.id}
                            className={`service-card ${srv.isFeatured ? 'service-card--featured' : ''} ${
                              filteredServices.length === 1 ? 'md:col-span-2' : ''
                            }`}
                          >
                            <div>
                              <div className="service-meta">
                                <span>{srv.tag}</span>
                                <span className="tabular-nums font-serif">{srv.indexLabel}</span>
                              </div>
                              <h3 className="service-title">{srv.title}</h3>
                              <p className="service-desc">{srv.desc}</p>
                              {srv.landingUrl && (
                                <div className="mb-4">
                                  <Link
                                    to={srv.landingUrl}
                                    className="text-sm font-semibold text-[#7A5A1B] underline underline-offset-4 hover:text-[#1C2114]"
                                    onClick={() =>
                                      trackProcedureInteraction({
                                        procedureName: 'Lavagem de Ouvido',
                                        source: 'service_featured_link',
                                      })
                                    }
                                  >
                                    Ler guia completo sobre Lavagem de Ouvido em Rio Branco →
                                  </Link>
                                </div>
                              )}
                            </div>
                            <a
                              href={waUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="service-link"
                              aria-label={`${btnLabel} no WhatsApp da Clínica ELO`}
                              onClick={() =>
                                trackWhatsAppClick({
                                  location: srv.isFeatured ? 'service_card_featured' : 'service_card',
                                  service: srv.title,
                                  label: btnLabel,
                                  url: waUrl,
                                })
                              }
                            >
                              <span>{btnLabel}</span>
                              <span aria-hidden="true">→</span>
                            </a>
                          </article>
                        );
                      })}
                    </div>

                    <div
                      className="mt-8 pt-6 border-t border-[#E2DAC6] flex flex-wrap items-center justify-between gap-4 text-sm text-[#525946] reveal-block"
                      data-reveal
                    >
                      <p className="max-w-2xl">
                        <strong className="text-[#1C2114]">Política de Retorno Médico:</strong> O retorno para avaliação
                        de exames solicitados ou reavaliação da conduta terapêutica tem prazo de{' '}
                        <strong className="text-[#1C2114]">até 20 dias</strong>, conforme as condições estabelecidas e
                        combinadas com clareza durante a consulta.
                      </p>
                      <a
                        href="#faq"
                        className="text-[#7A5A1B] font-semibold underline underline-offset-4 whitespace-nowrap"
                      >
                        Ver perguntas frequentes ↓
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* CAMADA 4 (z-index 4 — PEDRA QUENTE): PROCEDIMENTOS EM CONSULTÓRIO */}
          <span id="procedimentos" className="sticky-anchor" aria-hidden="true" />
          <section
            data-sticky-layer
            className="sticky-layer overlap-sheet overlap-sheet--subtle"
            aria-labelledby="heading-procedimentos"
          >
            <div className="sticky-layer-inner">
              <div className="section-wrap">
                <div className="section-head reveal-block" data-reveal>
                  <span className="section-kicker">Prática Ambulatorial · Conjunto Tangará</span>
                  <h2 id="heading-procedimentos" className="section-title">
                    Procedimentos em <em>Consultório</em>
                  </h2>
                  <p className="section-desc">
                    Além da consulta clínica integral, a {DOCTOR_INFO.name} realiza procedimentos ambulatoriais mediante
                    avaliação médica prévia e indicação clínica individualizada.
                  </p>
                </div>

                <div className="grid-12">
                  {OFFICE_PROCEDURES.map((proc) => {
                    const waUrl = buildClinicWhatsAppUrl(proc.whatsappMessage);
                    const imgFailed = failedImages[`proc-${proc.id}`];
                    return (
                      <div key={proc.id} className="col-span-6 reveal-block" data-reveal>
                        <article className="procedure-card">
                          <div className="procedure-media">
                            {!imgFailed ? (
                              <img
                                src={proc.image}
                                alt={proc.imageAlt}
                                loading="lazy"
                                decoding="async"
                                referrerPolicy="no-referrer"
                                onError={() => markImageFailed(`proc-${proc.id}`)}
                                className="procedure-media-img"
                              />
                            ) : (
                              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
                                <span className="text-xs font-semibold text-[#7A5A1B]">
                                  {proc.indexLabel} · {proc.badge}
                                </span>
                                <span className="text-base font-serif font-semibold text-[#1C2114] mt-1">
                                  {proc.title}
                                </span>
                              </div>
                            )}
                          </div>

                          <div className="procedure-body">
                            <div>
                              <span className="procedure-badge">
                                {proc.indexLabel} · {proc.badge}
                              </span>
                              <h3 className="procedure-title">{proc.title}</h3>
                              <p className="procedure-desc">{proc.summary}</p>
                              {proc.description && (
                                <p className="procedure-desc mt-2.5">{proc.description}</p>
                              )}

                              <div className="procedure-indications">
                                <div className="procedure-indications-title">Principais indicações avaliadas</div>
                                <ul>
                                  {proc.indications.map((ind, i) => (
                                    <li key={i}>{ind}</li>
                                  ))}
                                </ul>
                              </div>

                              {proc.externalLink && (
                                <div className="mb-4">
                                  <Link
                                    to={proc.externalLink}
                                    onClick={() =>
                                      trackProcedureInteraction({
                                        procedureName: proc.title,
                                        source: 'procedure_card_link',
                                      })
                                    }
                                    className="text-sm font-semibold text-[#7A5A1B] underline underline-offset-4 hover:text-[#1C2114]"
                                  >
                                    {proc.externalLinkText || 'Saiba mais →'}
                                  </Link>
                                </div>
                              )}
                            </div>

                            <div className="pt-4 border-t border-[#E2DAC6]">
                              <a
                                href={waUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn-gold w-full text-sm"
                                onClick={() => {
                                  trackWhatsAppClick({
                                    location: 'procedure_card',
                                    service: proc.title,
                                    label: proc.ctaText,
                                    url: waUrl,
                                  });
                                  trackProcedureInteraction({
                                    procedureName: proc.title,
                                    source: 'procedure_whatsapp_btn',
                                  });
                                }}
                              >
                                <span>{proc.ctaText}</span>
                                <span aria-hidden="true">→</span>
                              </a>
                            </div>
                          </div>
                        </article>
                      </div>
                    );
                  })}
                </div>

                <div className="procedure-ethical-banner reveal-block" data-reveal>
                  <strong className="text-[#1C2114]">Critério Clínico e Ética Médica (CFM):</strong> Nenhum procedimento
                  é realizado sem avaliação médica prévia. A realização de lavagem otológica, artrocentese de joelho
                  (punção articular), infiltração de joelho ou infiltração para dedo em gatilho depende de exame físico e
                  indicação clínica individualizada definidos pela {DOCTOR_INFO.name}.
                </div>
              </div>
            </div>
          </section>

          {/* CAMADA 5 (z-index 5 — OBSIDIANA-OLIVA): A HISTÓRIA DA CLÍNICA ELO & DRA. CIBELE */}
          <span id="historia" className="sticky-anchor" aria-hidden="true" />
          <span id="sobre" className="sticky-anchor" aria-hidden="true" />
          <section
            data-sticky-layer
            className="sticky-layer overlap-sheet overlap-sheet--olive"
            aria-labelledby="heading-historia"
          >
            <div className="sticky-layer-inner">
              <div className="section-wrap">
                <div className="grid-12 items-start">
                  <div className="col-span-5 reveal-block" data-reveal>
                    <div className="story-medallion-frame">
                      <img
                        src={DOCTOR_INFO.logoImage}
                        alt="Brasão oficial da Clínica Elo - O Cuidado que cria vínculos"
                        width={224}
                        height={224}
                        loading="lazy"
                        decoding="async"
                        className="w-52 h-52 sm:w-56 sm:h-56 rounded-full object-cover shadow-lg"
                      />
                      <p className="story-quote-block">“{DOCTOR_INFO.clinicSlogan}”</p>
                      <p className="text-sm text-[#DFD8C6] max-w-xs leading-relaxed">
                        {DOCTOR_INFO.clinicSubSlogan}
                      </p>
                      <p className="text-xs text-[#EFE4CA] mt-4 pt-4 border-t border-[#B69148]/30 w-full">
                        {DOCTOR_INFO.fullName} · {DOCTOR_INFO.crm} | {DOCTOR_INFO.rqe}
                      </p>
                    </div>
                  </div>

                  <div className="col-span-7 story-body reveal-block" data-reveal>
                    <span className="section-kicker section-kicker--light">
                      Trajetória · Identidade & Propósito
                    </span>
                    <h2 id="heading-historia" className="section-title section-title--light">
                      Uma realidade consolidada, com a mesma <em>essência</em> no cuidado com as pessoas
                    </h2>

                    <p>
                      A <strong className="text-[#FAF7F0]">Clínica ELO</strong> é a concretização de uma trajetória
                      inteira dedicada ao acompanhamento próximo de pessoas, famílias e comunidades — hoje uma realidade
                      consolidada em Rio Branco, pautada pela escuta, pelo vínculo e pela solidez clínica.
                    </p>

                    <p>
                      A caminhada médica da <strong className="text-[#FAF7F0]">Dra. Cibele Cristina</strong> começou em
                      Cuba, onde cursou os dois primeiros anos da faculdade de Medicina, seguindo depois para a Espanha,
                      onde concluiu sua graduação em 2008. Após atuar como médica na Espanha e em Portugal, retornou ao
                      Brasil em 2012, revalidou seu diploma e iniciou em 2013 sua trajetória no{' '}
                      <strong className="text-[#FAF7F0]">Sistema Único de Saúde (SUS)</strong>.
                    </p>

                    <p>
                      O SUS faz parte da sua identidade, dos seus valores e da forma como enxerga a medicina — e esse
                      compromisso continua firme. A Clínica ELO une essa base de cuidado humano a uma atuação consistente
                      e em crescimento contínuo, guiada por um propósito claro: ouvir histórias, acompanhar vidas ao longo
                      do tempo e construir vínculos reais.
                    </p>

                    <div className="story-honesty-note">
                      <strong className="text-[#EFE4CA] block mb-1">
                        Clínica Elo – Espaço Essences — Cuidado estruturado e visão de futuro
                      </strong>
                      Com identidade consolidada e{' '}
                      <strong>atendimentos médicos presenciais com hora marcada</strong> no{' '}
                      <strong>Espaço Essences</strong> (Rua Maria da Conceição, nº 66 — Conjunto Tangará, Rio Branco/AC),
                      a Clínica Elo segue fortalecendo sua presença na Medicina de Família e Comunidade para oferecer um
                      cuidado completo, integrado e acolhedor.
                    </div>

                    <div className="mt-6">
                      <a
                        href={generalBookingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-champagne"
                        onClick={() =>
                          trackWhatsAppClick({
                            location: 'story_section',
                            service: 'Consulta Médica',
                            label: 'Agendar na Clínica Elo',
                            url: generalBookingUrl,
                          })
                        }
                      >
                        <span>Agendar Atendimento com Hora Marcada</span>
                        <span aria-hidden="true">→</span>
                      </a>
                    </div>
                  </div>
                </div>

                {/* Linha do Tempo Real da Dra. Cibele Cristina */}
                <div className="timeline-grid reveal-block" data-reveal>
                  <div className="grid-12">
                    {DOCTOR_TIMELINE.map((item) => (
                      <div key={item.id} className="col-span-3">
                        <div className="timeline-step">
                          <div className="timeline-period">{item.period}</div>
                          <h3 className="timeline-place">{item.place}</h3>
                          <p className="timeline-summary">{item.summary}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* CAMADA 5B (z-index 6 — MARFIM): CONHEÇA NOSSO ESPAÇO (ESPAÇO ESSENCES) */}
          <span id="espaco" className="sticky-anchor" aria-hidden="true" />
          <section
            data-sticky-layer
            className="sticky-layer overlap-sheet overlap-sheet--space"
            aria-labelledby="heading-espaco"
          >
            <div className="sticky-layer-inner">
              <div className="section-wrap">
                <div className="grid-12 items-end mb-10 reveal-block" data-reveal>
                  <div className="col-span-7">
                    <span className="section-kicker">Clínica Elo · Espaço Essences</span>
                    <h2 id="heading-espaco" className="section-title !mb-0">
                      Conheça <em>nosso espaço</em>
                    </h2>
                  </div>
                  <div className="col-span-5 flex flex-col items-start gap-4">
                    <p className="section-desc section-desc--left">
                      Um ambiente pensado para acolher você com tranquilidade, conforto e privacidade no{' '}
                      <strong className="text-[#1C2114]">Espaço Essences</strong>, no Conjunto Tangará, em Rio Branco.
                    </p>
                    <a
                      href={DOCTOR_INFO.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-outline-gold text-sm"
                    >
                      <MapPin size={15} className="shrink-0" />
                      <span>Como chegar ao Espaço Essences ↗</span>
                    </a>
                  </div>
                </div>

                {/* 01 · Destaque Arquitetônico: Fachada e Chegada ao Espaço Essences */}
                {facadePhoto && (
                  <article className="bg-white border border-[#E2DAC6] rounded-2xl overflow-hidden shadow-xs mb-6 reveal-block" data-reveal>
                    <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                      <button
                        type="button"
                        onClick={() => setActiveSpacePhotoIndex(0)}
                        aria-label={`Ampliar foto: ${facadePhoto.title}`}
                        className="group relative lg:col-span-8 aspect-[16/10] w-full overflow-hidden bg-[#ECE4D3] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C5A059]"
                      >
                        <img
                          src={facadePhoto.image}
                          alt={facadePhoto.alt}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                        <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1C2114]/80 text-[#FAF7F0] text-xs font-medium backdrop-blur-xs">
                          <Expand size={13} aria-hidden="true" />
                          <span>Ampliar foto</span>
                        </span>
                      </button>

                      <div className="lg:col-span-4 p-6 sm:p-8 flex flex-col justify-between bg-[#FAF7F0]/60 lg:border-l border-t lg:border-t-0 border-[#E2DAC6]">
                        <div>
                          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#7A5A1B] mb-2">
                            <span>{facadePhoto.areaLabel}</span>
                            <span className="font-serif tabular-nums">{facadePhoto.indexLabel}</span>
                          </div>
                          <h3 className="font-serif text-2xl font-bold text-[#1C2114] leading-snug mb-3">
                            {facadePhoto.title}
                          </h3>
                          <p className="text-sm text-[#525946] leading-relaxed mb-5">
                            {facadePhoto.caption}
                          </p>
                          <div className="pt-4 border-t border-[#E2DAC6] space-y-1.5 text-xs text-[#525946]">
                            <p className="font-semibold text-[#1C2114]">{DOCTOR_INFO.locationName}</p>
                            <p>Rua Maria da Conceição, nº 66 · Conjunto Tangará, Rio Branco/AC</p>
                            <p>Instruções do interfone enviadas na confirmação pelo WhatsApp.</p>
                          </div>
                        </div>

                        <div className="mt-6 pt-4 border-t border-[#E2DAC6] flex flex-wrap gap-2.5">
                          <a
                            href={DOCTOR_INFO.googleMapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-gold text-xs w-full"
                          >
                            <MapPin size={14} className="shrink-0" />
                            <span>Abrir rota no Google Maps ↗</span>
                          </a>
                        </div>
                      </div>
                    </div>
                  </article>
                )}

                {/* 02 a 05 · Tour Interno do Consultório (Proporção Vertical Preservada) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 reveal-block" data-reveal>
                  {interiorPhotos.map((slot, idx) => {
                    const photoIdx = idx + 1;
                    return (
                      <article
                        key={slot.id}
                        className="bg-white border border-[#E2DAC6] rounded-2xl overflow-hidden flex flex-col shadow-xs"
                      >
                        <button
                          type="button"
                          onClick={() => setActiveSpacePhotoIndex(photoIdx)}
                          aria-label={`Ampliar foto: ${slot.title}`}
                          className="group aspect-[3/4] w-full bg-[#ECE4D3] relative overflow-hidden border-b border-[#E2DAC6] cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-[#C5A059]"
                        >
                          <img
                            src={slot.image}
                            alt={slot.alt}
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                          <span className="absolute bottom-2.5 right-2.5 inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#1C2114]/75 text-[#FAF7F0] opacity-90 group-hover:opacity-100 transition-opacity">
                            <Expand size={14} aria-hidden="true" />
                          </span>
                        </button>
                        <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                          <div>
                            <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#7A5A1B] mb-1.5">
                              <span>{slot.areaLabel}</span>
                              <span className="font-serif tabular-nums shrink-0">{slot.indexLabel}</span>
                            </div>
                            <h3 className="font-serif text-lg font-bold text-[#1C2114] leading-snug mb-1.5">
                              {slot.title}
                            </h3>
                            <p className="text-xs sm:text-sm text-[#525946] leading-relaxed">{slot.caption}</p>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* CAMADA 6 (z-index 6 — BRANCO): CONTEÚDOS DE SAÚDE (JORNAL EDITORIAL) */}
          <span id="conteudos-saude" className="sticky-anchor" aria-hidden="true" />
          <section
            data-sticky-layer
            className="sticky-layer overlap-sheet overlap-sheet--editorial"
            aria-labelledby="heading-conteudos"
          >
            <div className="sticky-layer-inner">
              <div className="section-wrap">
                <div className="section-head reveal-block" data-reveal>
                  <span className="section-kicker">Educação em Saúde · Prevenção</span>
                  <h2 id="heading-conteudos" className="section-title">
                    Conteúdos para <em>cuidar</em> da sua saúde
                  </h2>
                  <p className="section-desc">
                    Orientações médicas claras e fundamentadas em evidências científicas para apoiar suas decisões de
                    saúde no dia a dia.
                  </p>
                </div>

                <div className="grid-12">
                  {FEATURED_HIGHLIGHTS.map((hl, idx) => {
                    const waUrl = buildClinicWhatsAppUrl(hl.whatsappText);
                    const hasPhoto = Boolean(hl.image && !failedImages[`hl-${hl.id}`]);
                    return (
                      <div key={hl.id} className="col-span-4 reveal-block" data-reveal>
                        <article className="featured-card">
                          <div
                            className={`editorial-card-cover ${
                              hasPhoto
                                ? 'editorial-card-cover--photo'
                                : idx === 1
                                ? 'editorial-card-cover--warm'
                                : ''
                            }`}
                            onClick={() =>
                              openArticleModal({
                                id: hl.id,
                                category: hl.category,
                                title: hl.modalTitle,
                                fullHtml: hl.fullHtml,
                                serviceKey: hl.serviceKey,
                                servicePrompt: hl.servicePrompt,
                              })
                            }
                            role="button"
                            tabIndex={0}
                            aria-label={`Ler orientação completa: ${hl.title}`}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                openArticleModal({
                                  id: hl.id,
                                  category: hl.category,
                                  title: hl.modalTitle,
                                  fullHtml: hl.fullHtml,
                                  serviceKey: hl.serviceKey,
                                  servicePrompt: hl.servicePrompt,
                                });
                              }
                            }}
                          >
                            {hasPhoto && hl.image && (
                              <>
                                <img
                                  src={hl.image}
                                  alt={hl.imageAlt || hl.title}
                                  loading="lazy"
                                  decoding="async"
                                  referrerPolicy="no-referrer"
                                  onError={() => markImageFailed(`hl-${hl.id}`)}
                                  className={`editorial-card-cover-img ${hl.imagePosition || 'object-center'}`}
                                />
                                <div className="editorial-card-cover-scrim" aria-hidden="true" />
                              </>
                            )}
                            <div className="editorial-card-cover-inner">
                              <span className="editorial-card-cover-meta">
                                {hl.indexLabel} · {hl.badge}
                              </span>
                              <p className="editorial-card-cover-kicker">{hl.title}</p>
                            </div>
                          </div>

                          <div className="featured-card-content">
                            <div>
                              <p className="featured-desc">{hl.desc}</p>
                            </div>

                            <div>
                              <div className="author-row">
                                <img
                                  src={DOCTOR_INFO.doctorImageFallback}
                                  alt={`Foto de ${DOCTOR_INFO.name}`}
                                  width={40}
                                  height={40}
                                  className="author-avatar"
                                  loading="lazy"
                                  decoding="async"
                                />
                                <div className="author-info">
                                  <span className="author-name">{DOCTOR_INFO.name}</span>
                                  <span className="author-role">
                                    {DOCTOR_INFO.crm} | {DOCTOR_INFO.rqe}
                                  </span>
                                </div>
                              </div>

                              <div className="featured-actions">
                                <a
                                  href={waUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="featured-btn-wa"
                                  onClick={() =>
                                    trackWhatsAppClick({
                                      location: 'featured_article_cta',
                                      service: hl.servicePrompt || hl.title,
                                      label: hl.whatsappCta,
                                      url: waUrl,
                                    })
                                  }
                                >
                                  <span>{hl.whatsappCta}</span>
                                </a>
                                <button
                                  type="button"
                                  className="featured-btn-read"
                                  onClick={() =>
                                    openArticleModal({
                                      id: hl.id,
                                      category: hl.category,
                                      title: hl.modalTitle,
                                      fullHtml: hl.fullHtml,
                                      serviceKey: hl.serviceKey,
                                      servicePrompt: hl.servicePrompt,
                                    })
                                  }
                                >
                                  Ler orientação completa →
                                </button>
                              </div>
                            </div>
                          </div>
                        </article>
                      </div>
                    );
                  })}
                </div>

                <div className="featured-footer-cta reveal-block" data-reveal>
                  <button
                    type="button"
                    id="toggleArticlesBtn"
                    className="view-all-link"
                    onClick={toggleAllArticles}
                    aria-expanded={showAllArticles}
                    aria-controls="todos-artigos"
                  >
                    <span>
                      {showAllArticles ? 'Ocultar biblioteca de orientações ↑' : 'Explorar todos os conteúdos →'}
                    </span>
                  </button>
                  <p className="text-sm text-[#525946] max-w-xl">
                    {showAllArticles
                      ? 'Filtre por fase da vida ou tema clínico para abrir a leitura completa.'
                      : 'Acesse orientações sobre saúde do adulto, mulher, criança, idoso, prevenção e ouvidos.'}
                  </p>
                </div>

                {/* Biblioteca Completa Categorizada */}
                {showAllArticles && (
                  <div id="todos-artigos" className="mt-10 pt-8 border-t border-[#E2DAC6]">
                    <div className="flex justify-center">
                      <div className="category-filter-bar" role="tablist" aria-label="Filtrar artigos por tema">
                        {categories.map((cat) => (
                          <button
                            key={cat.key}
                            type="button"
                            role="tab"
                            aria-selected={selectedCategory === cat.key}
                            className={`cat-filter-btn ${selectedCategory === cat.key ? 'active' : ''}`}
                            onClick={() => setSelectedCategory(cat.key)}
                          >
                            <span>{cat.label}</span>
                            <span className="text-xs opacity-75 tabular-nums">({cat.count})</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid-12">
                      {displayedArticles.map((art) => (
                        <div key={art.id} className="col-span-4">
                          <article className="article-card">
                            <div className="article-header">
                              <span className="article-category">
                                {art.category} · {art.readTime}
                              </span>
                              <h3 className="article-title">{art.title}</h3>
                            </div>

                            <div className="article-body">
                              <p>{art.summary}</p>
                            </div>

                            <div className="article-footer">
                              <button
                                type="button"
                                className="article-read-btn"
                                onClick={() =>
                                  openArticleModal({
                                    id: art.id,
                                    category: art.category,
                                    title: art.title,
                                    fullHtml: art.fullHtml,
                                    serviceKey: art.serviceKey,
                                    servicePrompt: art.servicePrompt,
                                  })
                                }
                              >
                                Ler orientação →
                              </button>

                              <a
                                href={art.ctaBookUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="article-book-inline"
                                onClick={() =>
                                  trackWhatsAppClick({
                                    location: 'article_card_cta',
                                    service: art.servicePrompt,
                                    label: art.ctaBookText,
                                    url: art.ctaBookUrl,
                                  })
                                }
                              >
                                {art.ctaBookText}
                              </a>
                            </div>
                          </article>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* CAMADA 7 (z-index 7 — MARFIM): CONVÊNIOS & PERGUNTAS FREQUENTES */}
          <span id="faq" className="sticky-anchor" aria-hidden="true" />
          <section
            data-sticky-layer
            className="sticky-layer overlap-sheet overlap-sheet--deep"
            aria-labelledby="heading-faq"
          >
            <div className="sticky-layer-inner">
              <div className="section-wrap">
                <div className="grid-12 items-start">
                  <div className="col-span-5 reveal-block" data-reveal>
                    <div className="section-head section-head--left">
                      <span className="section-kicker">Transparência · Atendimento</span>
                      <h2 id="heading-faq" className="section-title">
                        Atendimento e <em>Perguntas Frequentes</em>
                      </h2>
                      <p className="section-desc section-desc--left">
                        Esclarecimentos diretos sobre consulta, retorno médico, formas de pagamento, visita domiciliar,
                        procedimentos e acesso ao Espaço Essences.
                      </p>
                    </div>

                    <div className="coverage-panel">
                      <span className="section-kicker">Atendimento Particular & Parcerias</span>
                      <p className="text-sm text-[#1C2114] leading-relaxed font-medium">
                        {CLINIC_ATTENDANCE_NOTICE}
                      </p>
                      <p className="text-xs text-[#525946] leading-relaxed mt-3 pt-3 border-t border-[#E2DAC6]">
                        <strong className="text-[#1C2114]">Retorno médico:</strong> prazo de até 20 dias para avaliação
                        de exames solicitados ou reavaliação da conduta terapêutica, conforme condições combinadas na
                        consulta.
                      </p>

                      <a
                        href={conveniosInquiryUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-outline-gold w-full text-sm mt-4"
                        onClick={() =>
                          trackWhatsAppClick({
                            location: 'coverage_panel_cta',
                            service: 'Informações sobre Atendimento e Parcerias',
                            label: 'Consultar Condições no WhatsApp',
                            url: conveniosInquiryUrl,
                          })
                        }
                      >
                        <span>Consultar Condições no WhatsApp</span>
                        <span aria-hidden="true">→</span>
                      </a>
                    </div>
                  </div>

                  <div className="col-span-7 reveal-block" data-reveal>
                    <div className="faq-list">
                      {FAQ_ITEMS.map((item) => {
                        const isOpen = openFaqId === item.id;
                        return (
                          <div key={item.id} className={`faq-item ${isOpen ? 'active' : ''}`}>
                            <button
                              type="button"
                              className="faq-question"
                              onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                              aria-expanded={isOpen}
                            >
                              <span>{item.question}</span>
                              <span className="faq-icon" aria-hidden="true">+</span>
                            </button>
                            <div className="faq-answer">
                              <p>{item.answer}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* CAMADA 8 (z-index 8 — PEDRA QUENTE): CONTATO, LOCALIZAÇÃO & AGENDAMENTO */}
          <span id="contato" className="sticky-anchor" aria-hidden="true" />
          <span id="inicie-plano" className="sticky-anchor" aria-hidden="true" />
          <section
            data-sticky-layer
            className="sticky-layer overlap-sheet overlap-sheet--contact"
            aria-labelledby="heading-contato"
          >
            <div className="sticky-layer-inner">
              <div className="section-wrap">
                <div className="section-head reveal-block" data-reveal>
                  <span className="section-kicker">Atendimento com Hora Marcada · Rio Branco, AC</span>
                  <h2 id="heading-contato" className="section-title">
                    Localização e <em>Agendamento</em>
                  </h2>
                  <p className="section-desc">
                    Entre em contato pelo WhatsApp oficial da Clínica ELO para consultar horários disponíveis com a{' '}
                    {DOCTOR_INFO.name}.
                  </p>
                </div>

                <div className="contact-card-box reveal-block" data-reveal>
                  <div className="grid-12 !gap-0">
                    <div className="col-span-6">
                      <div className="contact-info-panel">
                        <div>
                          <div className="flex items-center gap-3 mb-5">
                            <img
                              src={DOCTOR_INFO.logoMarkImage}
                              alt="Logotipo Clínica ELO"
                              width={48}
                              height={48}
                              loading="lazy"
                              className="w-12 h-12 rounded-full object-cover shrink-0 shadow-xs"
                            />
                            <div>
                              <div className="font-serif text-xl font-bold text-[#FAF7F0] leading-tight">
                                {DOCTOR_INFO.clinicName}
                              </div>
                              <div className="text-xs text-[#EFE4CA]">
                                {DOCTOR_INFO.clinicSlogan}
                              </div>
                            </div>
                          </div>

                          <h3>Onde acontecem os atendimentos</h3>
                          <p>
                            Atendimento presencial com hora marcada pela {DOCTOR_INFO.fullName} ({DOCTOR_INFO.crm} |{' '}
                            {DOCTOR_INFO.rqe}) no Espaço Essences em Rio Branco, além de teleconsultas para todo o Brasil
                            e visitas domiciliares.
                          </p>

                          <button
                            type="button"
                            onClick={() => setActiveSpacePhotoIndex(0)}
                            aria-label="Ampliar foto da fachada do Espaço Essences"
                            className="group block w-full mb-5 rounded-xl overflow-hidden border border-[#C5A059]/35 bg-[#12160C] text-left cursor-pointer"
                          >
                            <div className="aspect-[16/9] w-full overflow-hidden relative">
                              <img
                                src={CLINIC_FACADE_IMAGE}
                                alt="Fachada do Espaço Essences nº 66 — Clínica Elo em Rio Branco/AC"
                                loading="lazy"
                                decoding="async"
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                              />
                            </div>
                            <div className="px-3.5 py-2 flex items-center justify-between gap-2 text-[11px] text-[#EFE4CA]">
                              <span>Fachada · Espaço Essences, nº 66</span>
                              <span className="underline underline-offset-2">Ver fotos do consultório</span>
                            </div>
                          </button>

                          <div className="contact-detail-row">
                            <span className="contact-detail-label">Endereço de Atendimento</span>
                            <div className="space-y-2">
                              <div className="text-sm text-[#FAF7F0] leading-relaxed">
                                <strong className="block text-base text-[#EFE4CA]">{DOCTOR_INFO.locationName}</strong>
                                Rua Maria da Conceição, nº 66
                                <br />
                                Conjunto Tangará – Rio Branco/AC
                              </div>
                              <a
                                href={DOCTOR_INFO.googleMapsUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#EFE4CA] text-[#1C2114] text-xs font-bold hover:bg-white transition-colors"
                              >
                                <MapPin size={14} className="shrink-0" />
                                <span>Como chegar ↗</span>
                              </a>
                              <p className="text-xs text-[#DFD8C6] !mb-0">
                                As instruções específicas de acesso pelo interfone são enviadas na confirmação da
                                consulta pelo WhatsApp.
                              </p>
                            </div>
                          </div>

                          <div className="contact-detail-row">
                            <span className="contact-detail-label">Telefone & WhatsApp Oficial</span>
                            <a
                              href={generalBookingUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="map-interactive-link text-base font-bold"
                              onClick={() =>
                                trackWhatsAppClick({
                                  location: 'contact_info_phone',
                                  service: 'Consulta Médica',
                                  label: DOCTOR_INFO.phone,
                                  url: generalBookingUrl,
                                })
                              }
                            >
                              {DOCTOR_INFO.phone}
                            </a>
                          </div>

                          <div className="contact-detail-row">
                            <span className="contact-detail-label">Horários</span>
                            <span className="text-sm text-[#EFEAD9]">{DOCTOR_INFO.schedulingNote}</span>
                          </div>
                        </div>

                        <p className="text-xs text-[#DFD8C6] !mb-0 pt-4 border-t border-[#B69148]/25">
                          “{DOCTOR_INFO.clinicSubSlogan}”
                        </p>
                      </div>
                    </div>

                    <div className="col-span-6">
                      <div className="contact-action-panel">
                        <div className="booking-callout">
                          <h3 className="booking-callout-title">Solicitar Horário no WhatsApp</h3>
                          <p>
                            Informe seu nome e o atendimento desejado para iniciar a conversa já organizada no WhatsApp
                            da Clínica ELO: {DOCTOR_INFO.phone}.
                          </p>
                        </div>

                        <form onSubmit={handleFormSubmit} className="space-y-4" noValidate>
                          <div>
                            <label htmlFor="userName" className="block text-sm font-semibold text-[#1C2114] mb-1.5">
                              Seu nome completo
                            </label>
                            <input
                              id="userName"
                              type="text"
                              value={formName}
                              onChange={(e) => {
                                setFormName(e.target.value);
                                if (formError) setFormError('');
                              }}
                              placeholder="Digite seu nome"
                              className="w-full px-4 py-3 rounded-xl border border-[#CFC4AA] bg-[#FAF7F0] text-[#1C2114] text-sm outline-none"
                              required
                            />
                            {formError && (
                              <p role="alert" className="text-xs font-semibold text-[#8A2C2C] mt-1.5">
                                {formError}
                              </p>
                            )}
                          </div>

                          <div>
                            <label htmlFor="userService" className="block text-sm font-semibold text-[#1C2114] mb-1.5">
                              Tipo de atendimento
                            </label>
                            <select
                              id="userService"
                              value={formService}
                              onChange={(e) => setFormService(e.target.value)}
                              className="w-full px-4 py-3 rounded-xl border border-[#CFC4AA] bg-[#FAF7F0] text-[#1C2114] text-sm outline-none"
                            >
                              <option value="Consulta Médica">Consulta Médica Presencial</option>
                              <option value="Medicina Preventiva e Check-up Individualizado">
                                Medicina Preventiva e Check-up Individualizado
                              </option>
                              <option value="Acompanhamento de Hipertensão, Diabetes ou Obesidade">
                                Hipertensão, Diabetes e Obesidade
                              </option>
                              <option value="Saúde da Mulher / Homem / Criança / Idoso">
                                Saúde da Mulher, Homem, Criança ou Idoso
                              </option>
                              <option value="Saúde Mental">Saúde Mental</option>
                              <option value="Avaliação para Lavagem Otológica">
                                Lavagem otológica (Remoção de cerúmen)
                              </option>
                              <option value="Avaliação para Artrocentese de Joelho (Punção Articular)">
                                Artrocentese de joelho (punção articular)
                              </option>
                              <option value="Avaliação para Infiltração de Joelho">
                                Infiltração de joelho
                              </option>
                              <option value="Avaliação para Infiltração para Dedo em Gatilho">
                                Infiltração para dedo em gatilho
                              </option>
                              <option value="Teleconsulta">Teleconsulta Online</option>
                              <option value="Visita Domiciliar">Visita Domiciliar em Rio Branco</option>
                            </select>
                          </div>

                          <button type="submit" className="btn-gold w-full text-sm">
                            <span>Continuar Agendamento no WhatsApp</span>
                            <span aria-hidden="true">→</span>
                          </button>

                          {formSuccess && (
                            <p className="text-xs text-[#1C2114] bg-[#EFE4CA] border border-[#B69148] rounded-lg px-3 py-2 text-center font-semibold">
                              Conversa preparada para o WhatsApp oficial: {DOCTOR_INFO.phone}. Caso não abra
                              automaticamente,{' '}
                              <a
                                href={buildClinicWhatsAppUrl(
                                  `Olá, Clínica ELO! Meu nome é ${formName.trim() || 'paciente'} e gostaria de agendar ${formService} com a Dra. Cibele Cristina.`
                                )}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="underline font-bold"
                              >
                                clique aqui
                              </a>
                              .
                            </p>
                          )}
                        </form>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>

        {/* CAMADA 9 (z-index 10): RODAPÉ EDITORIAL OBSIDIANA-OLIVA */}
        <footer className="site-footer overlap-footer-layer">
          <div className="footer-inner">
            <div className="footer-col">
              <div className="flex items-center gap-3 mb-3">
                <img
                  src={DOCTOR_INFO.logoImage}
                  alt="Logotipo oficial da Clínica ELO"
                  width={56}
                  height={56}
                  loading="lazy"
                  className="w-14 h-14 rounded-full object-cover shrink-0 shadow-sm"
                />
                <div>
                  <div className="font-serif text-lg font-bold text-[#FAF7F0] leading-tight">
                    {DOCTOR_INFO.clinicName}
                  </div>
                  <div className="text-xs text-[#EFE4CA]">{DOCTOR_INFO.clinicSlogan}</div>
                </div>
              </div>
              <p>
                <strong className="text-[#FAF7F0]">{DOCTOR_INFO.fullName}</strong>
                <br />
                {DOCTOR_INFO.crm} | {DOCTOR_INFO.rqe} · {DOCTOR_INFO.specialty}
              </p>
              <p className="text-xs text-[#C2BA9F]">{DOCTOR_INFO.clinicSubSlogan}</p>
            </div>

            <div className="footer-col">
              <p className="footer-col-heading">Navegação</p>
              <a href="#como-funciona">Como Funciona o Cuidado</a>
              <a href="#servicos">Serviços Médicos</a>
              <a href="#procedimentos">Procedimentos em Consultório</a>
              <Link to="/lavagem-de-ouvido-rio-branco">Lavagem de Ouvido em Rio Branco</Link>
              <a href="#historia">Conheça a Dra. Cibele</a>
              <a href="#espaco">Conheça Nosso Espaço</a>
              <a href="#conteudos-saude">Conteúdos de Saúde</a>
              <a href="#faq">Atendimento & Perguntas Frequentes</a>
            </div>

            <div className="footer-col">
              <p className="footer-col-heading">Institucional</p>
              <Link to="/privacidade">Política de Privacidade (LGPD)</Link>
              <Link to="/validar">Validar Atestado</Link>
              <Link to="/login">Área Restrita da Equipe</Link>
            </div>

            <div className="footer-col">
              <p className="footer-col-heading">Localização & Contato</p>
              <p>
                <strong className="text-[#EFE4CA] block">{DOCTOR_INFO.locationName}</strong>
                <a
                  href={DOCTOR_INFO.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline text-[#FAF7F0]"
                >
                  Rua Maria da Conceição, nº 66
                  <br />
                  Conjunto Tangará – Rio Branco/AC ↗
                </a>
              </p>
              <p>
                <a
                  href={generalBookingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#EFE4CA] font-semibold"
                >
                  WhatsApp: {DOCTOR_INFO.phone}
                </a>
              </p>
              <p className="text-xs text-[#C2BA9F]">{DOCTOR_INFO.schedulingNote}</p>
            </div>
          </div>

          <div className="footer-bottom">
            <p>
              &copy; {currentYear} {DOCTOR_INFO.clinicFullName} — {DOCTOR_INFO.fullName} ({DOCTOR_INFO.crm} |{' '}
              {DOCTOR_INFO.rqe}). Conteúdo informativo em conformidade com as normas éticas do CFM e a LGPD.
            </p>
          </div>
        </footer>
      </div>

      {/* Modal de Leitura de Conteúdo */}
      {selectedArticle && (
        <div
          className="article-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="article-modal-title"
          onClick={() => setSelectedArticle(null)}
        >
          <div className="modal-content-card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close-btn"
              onClick={() => setSelectedArticle(null)}
              aria-label="Fechar leitura"
            >
              &times;
            </button>

            <span className="section-kicker">{selectedArticle.category}</span>
            <h2 id="article-modal-title" className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C2114] mb-4 pr-10">
              {selectedArticle.title}
            </h2>

            <div
              className="text-[#1C2114] text-sm sm:text-base leading-relaxed"
              dangerouslySetInnerHTML={{ __html: selectedArticle.fullHtml }}
            />

            <div className="mt-6 pt-5 border-t border-[#E2DAC6] flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-[#525946]">
                <strong className="text-[#1C2114] block">{DOCTOR_INFO.fullName}</strong>
                {DOCTOR_INFO.crm} | {DOCTOR_INFO.rqe} · {DOCTOR_INFO.clinicName}
              </div>
              <a
                href={buildClinicWhatsAppUrl(
                  `Olá, Clínica ELO! Li o conteúdo "${selectedArticle.title}" e gostaria de agendar ${
                    selectedArticle.servicePrompt || 'uma consulta'
                  } com a Dra. Cibele Cristina.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold text-sm"
              >
                <span>Agendar no WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox de Fotos do Espaço Essences */}
      {activeSpacePhoto && activeSpacePhotoIndex !== null && (
        <div
          className="fixed inset-0 z-[1000] bg-[#12160C]/92 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`Visualização ampliada: ${activeSpacePhoto.title}`}
          onClick={() => setActiveSpacePhotoIndex(null)}
        >
          <div
            className="relative w-full max-w-4xl bg-[#1C2114] border border-[#C5A059]/35 rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-[#C5A059]/25">
              <div className="min-w-0">
                <span className="text-[11px] font-semibold text-[#EFE4CA]/80 block">
                  {activeSpacePhoto.indexLabel} / {String(CLINIC_SPACE_PHOTOS.length).padStart(2, '0')} ·{' '}
                  {activeSpacePhoto.areaLabel}
                </span>
                <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#FAF7F0] truncate">
                  {activeSpacePhoto.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveSpacePhotoIndex(null)}
                aria-label="Fechar visualização da foto"
                className="w-10 h-10 rounded-full border border-[#C5A059]/40 text-[#FAF7F0] hover:bg-[#FAF7F0]/10 inline-flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="relative bg-[#10140A] flex items-center justify-center max-h-[70vh] min-h-[280px]">
              <img
                src={activeSpacePhoto.image}
                alt={activeSpacePhoto.alt}
                referrerPolicy="no-referrer"
                className="max-h-[70vh] w-auto max-w-full object-contain block"
              />

              <button
                type="button"
                onClick={() =>
                  setActiveSpacePhotoIndex(
                    (activeSpacePhotoIndex - 1 + CLINIC_SPACE_PHOTOS.length) % CLINIC_SPACE_PHOTOS.length
                  )
                }
                aria-label="Foto anterior"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#1C2114]/85 border border-[#C5A059]/45 text-[#FAF7F0] hover:bg-[#1C2114] inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft size={20} />
              </button>

              <button
                type="button"
                onClick={() =>
                  setActiveSpacePhotoIndex((activeSpacePhotoIndex + 1) % CLINIC_SPACE_PHOTOS.length)
                }
                aria-label="Próxima foto"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#1C2114]/85 border border-[#C5A059]/45 text-[#FAF7F0] hover:bg-[#1C2114] inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight size={20} />
              </button>
            </div>

            <div className="px-5 py-3.5 border-t border-[#C5A059]/25 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs sm:text-sm text-[#DFD8C6] max-w-2xl">{activeSpacePhoto.caption}</p>
              <a
                href={DOCTOR_INFO.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-[#EFE4CA] underline underline-offset-4 whitespace-nowrap hover:text-white"
              >
                Como chegar ao Espaço Essences ↗
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Botão Voltar ao Topo */}
      <button
        type="button"
        className={`back-to-top-btn ${showBackToTop ? 'visible' : ''}`}
        onClick={scrollToTop}
        aria-label="Voltar ao topo da página"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
          <path d="M18 15l-6-6-6 6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {/* Botão Flutuante de WhatsApp Oficial Clínica ELO */}
      <a
        href={generalBookingUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="whatsapp-float-btn"
        aria-label={`Conversar no WhatsApp da Clínica ELO: ${DOCTOR_INFO.phone}`}
        onClick={() =>
          trackWhatsAppClick({
            location: 'floating_whatsapp',
            service: 'Atendimento Geral',
            label: 'WhatsApp Flutuante Clínica ELO',
            url: generalBookingUrl,
          })
        }
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2M12.05 3.67C14.25 3.67 16.31 4.53 17.87 6.09C19.42 7.65 20.28 9.72 20.28 11.92C20.28 16.46 16.58 20.15 12.04 20.15C10.56 20.15 9.11 19.76 7.85 19L7.55 18.83L4.43 19.65L5.26 16.61L5.06 16.29C4.24 15 3.8 13.47 3.8 11.91C3.81 7.37 7.5 3.67 12.05 3.67M8.53 7.33C8.37 7.33 8.1 7.39 7.87 7.64C7.65 7.89 7 8.5 7 9.71C7 10.93 7.89 12.1 8 12.27C8.14 12.44 9.76 14.94 12.25 16C12.84 16.27 13.3 16.42 13.66 16.53C14.25 16.72 14.79 16.69 15.22 16.63C15.7 16.56 16.68 16.03 16.89 15.45C17.1 14.87 17.1 14.38 17.04 14.27C16.97 14.17 16.81 14.11 16.56 14C16.31 13.86 15.09 13.26 14.87 13.18C14.64 13.1 14.5 13.06 14.31 13.3C14.15 13.55 13.67 14.11 13.53 14.27C13.38 14.44 13.24 14.46 13 14.34C12.74 14.21 11.94 13.95 11 13.11C10.26 12.45 9.77 11.64 9.62 11.39C9.5 11.15 9.61 11 9.73 10.89C9.84 10.78 10 10.6 10.1 10.45C10.23 10.31 10.27 10.2 10.35 10.04C10.43 9.87 10.39 9.73 10.33 9.61C10.27 9.5 9.77 8.26 9.56 7.77C9.36 7.29 9.16 7.35 9 7.34C8.86 7.34 8.7 7.33 8.53 7.33Z" />
        </svg>
      </a>
    </div>
  );
}
