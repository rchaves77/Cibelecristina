import React, { useMemo, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { DOCTOR_INFO, EDITORIAL_IMAGES, CLINIC_FACADE_IMAGE, buildClinicWhatsAppUrl } from '../data/medicinarteData';
import { trackWhatsAppClick, trackProcedureInteraction } from '../utils/analytics';
import { usePageSeo } from '../hooks/usePageSeo';
import { useStickyOverlap } from '../hooks/useStickyOverlap';

export function LavagemOuvidoPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const overlapStackRef = useRef<HTMLDivElement>(null);

  useStickyOverlap(overlapStackRef, [openFaq]);

  const faqs = useMemo(
    () => [
      {
        q: 'Como é feita a avaliação antes da lavagem de ouvido?',
        a: 'Antes de qualquer procedimento, a Dra. Cibele Cristina realiza a otoscopia (exame visual do canal auditivo e do tímpano) na Clínica ELO para confirmar a presença de rolha de cerúmen e descartar inflamações, infecções ou perfurações.',
      },
      {
        q: 'Preciso preparar o ouvido antes de comparecer à clínica?',
        a: 'Com frequência recomenda-se a aplicação prévia de gotas ceruminolíticas por 3 a 5 dias antes da data agendada, conforme orientação médica, para amolecer a cera ressecada e facilitar uma remoção suave.',
      },
      {
        q: 'Por que não devo usar cotonetes para tentar desentupir?',
        a: 'As hastes flexíveis podem empurrar o cerúmen ainda mais para o fundo do canal auditivo, compactando-o contra a membrana timpânica, além de aumentar o risco de ferimentos locais e otite externa.',
      },
      {
        q: 'Crianças e idosos podem realizar avaliação para lavagem de ouvido?',
        a: 'Sim. A indicação é definida individualmente durante o exame físico na Clínica ELO, observando idade, colaboração da criança, integridade do tímpano e ausência de contraindicações.',
      },
      {
        q: 'E se a causa do ouvido tampado não for excesso de cera?',
        a: 'A otoscopia médica permite identificar outras causas frequentes de sensação de ouvido abafado, como otite, disfunção da tuba auditiva ou congestão nasal associada, definindo a conduta clínica adequada.',
      },
    ],
    []
  );

  const pageJsonLd = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Clínica ELO',
              item: 'https://dracibelecristina.med.br/',
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Lavagem de Ouvido em Rio Branco - AC',
              item: 'https://dracibelecristina.med.br/lavagem-de-ouvido-rio-branco',
            },
          ],
        },
        {
          '@type': 'MedicalProcedure',
          name: 'Lavagem Otológica (Remoção de Cerúmen)',
          description:
            'Avaliação otoscópica e remoção cuidadosa de cerúmen impactado realizada pela Dra. Cibele Cristina (CRM-AC 1810 | RQE 1078) na Clínica ELO, Conjunto Tangará, Rio Branco - AC.',
          procedureType: 'NoninvasiveProcedure',
          bodyLocation: 'Conduto auditivo externo',
          provider: {
            '@id': 'https://dracibelecristina.med.br/#clinic',
          },
        },
        {
          '@type': 'FAQPage',
          mainEntity: faqs.map((item) => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.a,
            },
          })),
        },
      ],
    }),
    [faqs]
  );

  usePageSeo({
    title: 'Lavagem de Ouvido em Rio Branco - AC | Clínica Elo - O Cuidado que cria vínculos',
    description:
      'Avaliação otoscópica e lavagem otológica em Rio Branco - AC na Clínica Elo - O Cuidado que cria vínculos, com a Dra. Cibele Cristina (CRM-AC 1810 | RQE 1078). Conjunto Tangará, hora marcada.',
    canonicalPath: '/lavagem-de-ouvido-rio-branco',
    robots: 'index, follow',
    ogType: 'article',
    jsonLd: pageJsonLd,
  });

  const waBookingUrl = buildClinicWhatsAppUrl(
    'Olá, Clínica ELO! Gostaria de agendar uma avaliação para Lavagem de Ouvido com a Dra. Cibele Cristina.'
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F0] text-[#1C2114]">
      <header className="site-header">
        <div className="header-inner">
          <Link to="/" className="header-brand" aria-label="Voltar para a página inicial da Clínica ELO">
            <img
              src={DOCTOR_INFO.logoMarkImage}
              alt="Logotipo oficial da Clínica ELO"
              width={40}
              height={40}
              className="w-10 h-10 rounded-full object-cover shrink-0 shadow-xs"
            />
            <span className="brand-name">{DOCTOR_INFO.clinicName}</span>
          </Link>

          <nav className="header-nav" aria-label="Navegação do Procedimento">
            <Link to="/" className="nav-link">← Início</Link>
            <a href="#procedimento" className="nav-link">Sintomas</a>
            <a href="#preparo" className="nav-link">Preparo</a>
            <a href="#localizacao" className="nav-link">Localização</a>
            <a href="#faq" className="nav-link">Dúvidas</a>
          </nav>

          <div className="header-desktop-actions">
            <a
              href={waBookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gold text-sm"
              aria-label="Agendar avaliação para lavagem otológica no WhatsApp da Clínica ELO"
              onClick={() => {
                trackWhatsAppClick({
                  location: 'lavagem_header',
                  service: 'Lavagem Otológica',
                  label: 'Agendar no WhatsApp Header',
                  url: waBookingUrl,
                });
                trackProcedureInteraction({ procedureName: 'Lavagem de Ouvido', source: 'lavagem_page_header' });
              }}
            >
              <span>Agendar no WhatsApp</span>
            </a>
          </div>

          <Link
            to="/"
            className="min-[1081px]:hidden inline-flex items-center gap-1.5 text-sm font-semibold text-[#1C2114] px-3 py-2 rounded-full border border-[#E2DAC6] bg-white whitespace-nowrap shrink-0"
          >
            <span>← Início</span>
          </Link>
        </div>
      </header>

      <div ref={overlapStackRef} className="flex-1 overlap-stack">
        <main className="contents">
          {/* Hero Específico */}
          <section data-sticky-layer className="sticky-layer hero-section overlap-hero-layer">
            <div className="sticky-layer-inner">
              <div className="container-1200 text-center max-w-4xl">
            <nav aria-label="Breadcrumb" className="text-xs text-[#505842] mb-4 flex items-center justify-center gap-2">
              <Link to="/" className="underline hover:text-[#333D22]">Clínica ELO</Link>
              <span aria-hidden="true">/</span>
              <span className="font-semibold text-[#333D22]">Lavagem de Ouvido em Rio Branco - AC</span>
            </nav>

            <p className="text-xs font-semibold text-[#7A5B1F] mb-3">
              Clínica Elo – Espaço Essences · Conjunto Tangará, Rio Branco - AC · {DOCTOR_INFO.schedulingNote}
            </p>

            <h1 className="hero-title hero-title--dark">
              Lavagem de Ouvido em <em>Rio Branco - AC</em>
            </h1>

            <p className="hero-sub hero-sub--dark mx-auto">
              Avaliação otoscópica médica e, quando clinicamente indicada, remoção cuidadosa de cerúmen impactado na{' '}
              <strong className="text-[#2C351D]">{DOCTOR_INFO.clinicName}</strong> com a{' '}
              <strong className="text-[#2C351D]">{DOCTOR_INFO.name}</strong> ({DOCTOR_INFO.crm} | {DOCTOR_INFO.rqe}).
            </p>

            <p className="text-sm text-[#505842] mb-8">
              Avaliação prévia com otoscópio · Irrigação suave à temperatura corporal · Orientação de preparo prévio
            </p>

            <div className="flex flex-wrap gap-3 justify-center lavagem-cta-group">
              <a
                href={waBookingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold"
                onClick={() => {
                  trackWhatsAppClick({
                    location: 'lavagem_hero_btn',
                    service: 'Lavagem Otológica',
                    label: 'Agendar Avaliação Hero',
                    url: waBookingUrl,
                  });
                  trackProcedureInteraction({ procedureName: 'Lavagem de Ouvido', source: 'lavagem_page_hero' });
                }}
              >
                <span>Agendar Avaliação no WhatsApp</span>
              </a>
              <a href="#preparo" className="btn-outline-gold">
                <span>Como Funciona o Preparo</span>
              </a>
            </div>

            {!heroImgFailed && (
              <figure className="mt-10 max-w-2xl mx-auto rounded-2xl overflow-hidden border border-[#E2DAC6] bg-white shadow-xs text-left">
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#F4EFE4]">
                  <img
                    src={EDITORIAL_IMAGES.lavagemOtologica}
                    alt="Avaliação otoscópica médica prévia à lavagem otológica em consultório da Clínica Elo"
                    loading="eager"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover block"
                  />
                </div>
                <figcaption className="px-5 py-3 text-xs text-[#525946] border-t border-[#E2DAC6] flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-[#1C2114]">Avaliação otoscópica individualizada</span>
                  <span>Clínica Elo – Espaço Essences · Conjunto Tangará, Rio Branco/AC</span>
                </figcaption>
              </figure>
            )}
          </div>
            </div>
          </section>

          {/* Sintomas */}
          <span id="procedimento" className="sticky-anchor" aria-hidden="true" />
          <section data-sticky-layer className="sticky-layer overlap-sheet overlap-sheet--surface">
            <div className="sticky-layer-inner">
              <div className="section-wrap">
            <div className="section-head">
              <span className="section-kicker">Quando procurar avaliação médica?</span>
              <h2 className="section-title">Sintomas comuns de acúmulo de cerúmen</h2>
              <p className="section-desc">
                O cerúmen tem papel protetor no conduto auditivo, mas seu acúmulo excessivo pode formar uma rolha e gerar
                queixas como:
              </p>
            </div>

            <div className="grid-12">
              <div className="col-span-3">
                <article className="pillar-card">
                  <div className="pillar-index">01</div>
                  <h3>Sensação de Ouvido Tampado</h3>
                  <p>Percepção de pressão interna ou sensação de estar com o canal auditivo bloqueado.</p>
                </article>
              </div>
              <div className="col-span-3">
                <article className="pillar-card">
                  <div className="pillar-index">02</div>
                  <h3>Entupimento Pós-Banho</h3>
                  <p>Após banho de rio, piscina ou chuveiro, a água pode expandir o cerúmen já acumulado.</p>
                </article>
              </div>
              <div className="col-span-3">
                <article className="pillar-card">
                  <div className="pillar-index">03</div>
                  <h3>Som Abafado</h3>
                  <p>Dificuldade para escutar conversas com nitidez ou sensação de eco da própria voz.</p>
                </article>
              </div>
              <div className="col-span-3">
                <article className="pillar-card">
                  <div className="pillar-index">04</div>
                  <h3>Zumbido Leve ou Coceira</h3>
                  <p>Ruído suave persistente ou incômodo local provocado pelo contato da cera seca.</p>
                </article>
              </div>
            </div>
          </div>
            </div>
          </section>

          {/* Orientação sobre Cotonetes e Etapas do Procedimento */}
          <section data-sticky-layer className="sticky-layer overlap-sheet overlap-sheet--subtle">
            <div className="sticky-layer-inner">
              <div className="section-wrap">
            <div className="grid-12 items-center">
              <div className="col-span-6">
                <span className="section-kicker">Segurança Auditiva</span>
                <h2 className="section-title">Por que evitar hastes flexíveis (cotonetes)?</h2>
                <p className="text-[#505842] leading-relaxed mb-4">
                  Ao introduzir hastes flexíveis ou objetos no canal auditivo, parte da cera costuma ser empurrada para o
                  fundo do conduto, compactando-se próximo à membrana timpânica.
                </p>
                <ul className="list-disc pl-5 space-y-2 text-[#222818] text-sm">
                  <li>Risco de lesão da pele sensível do conduto auditivo e dor local.</li>
                  <li>Possibilidade de perfuração da membrana timpânica.</li>
                  <li>Maior predisposição a inflamações e infecções (otite externa).</li>
                </ul>
              </div>

              <div className="col-span-6">
                <div className="bg-white border border-[#C2A25D] rounded-2xl p-6 sm:p-8 shadow-sm">
                  <span className="section-kicker">Abordagem Clínica na Clínica ELO</span>
                  <h3 className="font-serif text-xl font-bold text-[#333D22] mb-4">
                    Etapas da avaliação e remoção em consultório
                  </h3>
                  <p className="text-sm text-[#505842] mb-3 leading-relaxed">
                    <strong className="text-[#333D22]">1. Otoscopia Diagnóstica:</strong> avaliação visual do canal
                    auditivo e da integridade da membrana timpânica pela {DOCTOR_INFO.name}.
                  </p>
                  <p className="text-sm text-[#505842] mb-3 leading-relaxed">
                    <strong className="text-[#333D22]">2. Irrigação Cuidadosa com Água Morna:</strong> quando indicada,
                    higienização suave com água à temperatura corporal para conforto e segurança.
                  </p>
                  <p className="text-sm text-[#505842] mb-5 leading-relaxed">
                    <strong className="text-[#333D22]">3. Reavaliação Otoscópica Final:</strong> inspeção ao término do
                    procedimento e orientações de cuidado domiciliar.
                  </p>
                  <a href={waBookingUrl} target="_blank" rel="noopener noreferrer" className="btn-gold w-full">
                    <span>Agendar Avaliação na Clínica ELO</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
            </div>
          </section>

          {/* Preparo Prévio */}
          <span id="preparo" className="sticky-anchor" aria-hidden="true" />
          <section data-sticky-layer className="sticky-layer overlap-sheet overlap-sheet--paper">
            <div className="sticky-layer-inner">
              <div className="section-wrap">
            <div className="section-head">
              <span className="section-kicker">Orientação Pré-Procedimento</span>
              <h2 className="section-title">Como funciona o preparo prévio em casa</h2>
              <p className="section-desc">
                Quando a rolha de cerúmen está ressecada, o preparo prévio com gotas ceruminolíticas ajuda a hidratar e
                amolecer a cera antes da consulta.
              </p>
            </div>

            <div className="grid-12">
              <div className="col-span-4">
                <div className="pillar-card">
                  <div className="pillar-index">01</div>
                  <h3>Contato pelo WhatsApp</h3>
                  <p>Informe seus sintomas ao agendar pelo {DOCTOR_INFO.phone} para receber as orientações iniciais.</p>
                </div>
              </div>
              <div className="col-span-4">
                <div className="pillar-card">
                  <div className="pillar-index">02</div>
                  <h3>Preparo com Gotas</h3>
                  <p>Quando recomendado, utilize as gotas ceruminolíticas nos dias que antecedem o atendimento.</p>
                </div>
              </div>
              <div className="col-span-4">
                <div className="pillar-card">
                  <div className="pillar-index">03</div>
                  <h3>Atendimento no Conjunto Tangará</h3>
                  <p>Compareça no horário agendado na Clínica ELO para avaliação otoscópica e conduta adequada.</p>
                </div>
              </div>
            </div>
          </div>
            </div>
          </section>

          {/* Localização */}
          <span id="localizacao" className="sticky-anchor" aria-hidden="true" />
          <section data-sticky-layer className="sticky-layer overlap-sheet overlap-sheet--editorial">
            <div className="sticky-layer-inner">
              <div className="section-wrap text-center">
            <span className="section-kicker">Localização em Rio Branco - AC</span>
            <h2 className="section-title">Atendimento Presencial na Clínica ELO</h2>
            <div className="max-w-xl mx-auto mt-6 bg-[#FAF7F0] border border-[#E5DEC9] rounded-2xl overflow-hidden">
              <div className="aspect-[16/9] w-full overflow-hidden border-b border-[#E5DEC9] bg-[#ECE4D3]">
                <img
                  src={CLINIC_FACADE_IMAGE}
                  alt="Fachada da Clínica Elo – Espaço Essences, nº 66, Conjunto Tangará, Rio Branco/AC"
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover block"
                />
              </div>
              <div className="p-6 sm:p-8">
                <img
                  src={DOCTOR_INFO.logoImage}
                  alt="Logotipo Clínica ELO — Medicina de Família e Comunidade"
                  width={96}
                  height={96}
                  loading="lazy"
                  className="w-24 h-24 mx-auto mb-4 rounded-full object-cover shadow-sm"
                />
                <p className="font-serif text-lg font-bold text-[#333D22] mb-1">{DOCTOR_INFO.locationName}</p>
                <p className="text-sm text-[#505842] mb-3">
                  {DOCTOR_INFO.fullName} — {DOCTOR_INFO.crm} | {DOCTOR_INFO.rqe}
                </p>
                <p className="text-base text-[#222818] font-semibold mb-2">
                  Rua Maria da Conceição, nº 66 · Conjunto Tangará – Rio Branco/AC
                </p>
                <p className="text-sm text-[#505842] mb-6">
                  WhatsApp: <strong className="text-[#333D22]">{DOCTOR_INFO.phone}</strong> · {DOCTOR_INFO.schedulingNote}
                </p>
                <div className="flex flex-wrap gap-3 justify-center lavagem-cta-group">
                  <a href={waBookingUrl} target="_blank" rel="noopener noreferrer" className="btn-gold">
                    Agendar no WhatsApp
                  </a>
                  <a
                    href={DOCTOR_INFO.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-outline-gold"
                  >
                    Como chegar ↗
                  </a>
                </div>
              </div>
            </div>
          </div>
            </div>
          </section>

          {/* FAQ */}
          <span id="faq" className="sticky-anchor" aria-hidden="true" />
          <section data-sticky-layer className="sticky-layer overlap-sheet overlap-sheet--deep">
            <div className="sticky-layer-inner">
              <div className="section-wrap">
            <div className="section-head">
              <span className="section-kicker">Dúvidas Frequentes</span>
              <h2 className="section-title">Perguntas sobre Lavagem Otológica</h2>
            </div>

            <div className="faq-list">
              {faqs.map((f, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={idx} className={`faq-item ${isOpen ? 'active' : ''}`}>
                    <button
                      type="button"
                      className="faq-question"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                    >
                      <span>{f.q}</span>
                      <span className="faq-icon" aria-hidden="true">+</span>
                    </button>
                    <div className="faq-answer">
                      <p>{f.a}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
            </div>
          </section>
        </main>

        <footer className="site-footer overlap-footer-layer">
        <div className="footer-inner">
          <div className="footer-col">
            <div className="flex items-center gap-3 mb-3">
              <img
                src={DOCTOR_INFO.logoImage}
                alt="Logotipo Clínica ELO"
                width={48}
                height={48}
                loading="lazy"
                className="w-12 h-12 rounded-full object-cover shrink-0 shadow-xs"
              />
              <span className="font-serif text-base text-[#FAF7F0] font-bold">{DOCTOR_INFO.clinicName}</span>
            </div>
            <p>
              <strong className="text-[#FAF7F0]">{DOCTOR_INFO.fullName}</strong>
              <br />
              {DOCTOR_INFO.crm} | {DOCTOR_INFO.rqe}
            </p>
            <p className="text-xs text-[#C2BA9F]">{DOCTOR_INFO.schedulingNote}</p>
          </div>

          <div className="footer-col">
            <p className="footer-col-heading">Navegação</p>
            <Link to="/">Página Inicial da Clínica ELO</Link>
            <Link to="/#servicos">Todos os Serviços</Link>
            <Link to="/#conteudos-saude">Conteúdos de Saúde</Link>
            <Link to="/privacidade">Política de Privacidade (LGPD)</Link>
          </div>

          <div className="footer-col">
            <p className="footer-col-heading">Localização & Contato</p>
            <p>
              <a
                href={DOCTOR_INFO.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline text-[#FAF7F0]"
              >
                Rua Maria da Conceição, nº 66
                <br />
                Conjunto Tangará — Rio Branco, Acre ↗
              </a>
            </p>
            <p>
              <a href={waBookingUrl} target="_blank" rel="noopener noreferrer" className="text-[#EFE5CE] font-semibold">
                WhatsApp: {DOCTOR_INFO.phone}
              </a>
            </p>
          </div>
        </div>

        <div className="footer-bottom">
          <p>
            &copy; {new Date().getFullYear()} {DOCTOR_INFO.clinicFullName} — {DOCTOR_INFO.fullName} ({DOCTOR_INFO.crm} |{' '}
            {DOCTOR_INFO.rqe}). Informações em conformidade com o CFM e a LGPD.
          </p>
        </div>
      </footer>
      </div>
    </div>
  );
}
