import React from 'react';
import { Link } from 'react-router-dom';
import { DOCTOR_INFO, buildClinicWhatsAppUrl } from '../data/medicinarteData';
import { usePageSeo } from '../hooks/usePageSeo';

export function NotFoundPage() {
  usePageSeo({
    title: 'Página não encontrada (404) | Clínica Elo - O Cuidado que cria vínculos',
    description: 'A página solicitada não foi localizada no site da Clínica Elo - O Cuidado que cria vínculos em Rio Branco, AC.',
    canonicalPath: '/404',
    robots: 'noindex, nofollow',
  });

  const waUrl = buildClinicWhatsAppUrl(
    'Olá, Clínica ELO! Gostaria de agendar uma consulta com a Dra. Cibele Cristina.'
  );

  return (
    <div className="min-h-screen bg-[#FAF7F0] text-[#222818] flex flex-col">
      <header className="site-header">
        <div className="header-inner">
          <Link to="/" className="brand-wrap" aria-label="Voltar à página inicial da Clínica ELO">
            <img
              src={DOCTOR_INFO.logoMarkImage}
              alt="Logotipo da Clínica ELO"
              width={40}
              height={40}
              className="w-10 h-10 rounded-full object-cover shrink-0 shadow-xs"
            />
            <span className="brand-name">{DOCTOR_INFO.clinicName}</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="max-w-lg w-full bg-white border border-[#E5DEC9] rounded-2xl p-8 sm:p-10 text-center shadow-sm">
          <img
            src={DOCTOR_INFO.logoImage}
            alt="Logotipo oficial da Clínica ELO — Dra. Cibele Cristina"
            width={112}
            height={112}
            className="w-28 h-28 mx-auto mb-6 rounded-full object-cover shadow-sm"
          />
          <p className="section-kicker">Erro 404</p>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#333D22] mb-4">
            Página não encontrada
          </h1>
          <p className="text-[#505842] text-base leading-relaxed mb-8">
            O endereço que você tentou acessar não existe ou foi movido. Volte para a página inicial da Clínica ELO ou
            fale conosco pelo WhatsApp.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link to="/" className="btn-gold">
              Voltar à Página Inicial
            </Link>
            <a href={waUrl} target="_blank" rel="noopener noreferrer" className="btn-outline-gold">
              Falar no WhatsApp
            </a>
          </div>
        </div>
      </main>

      <footer className="site-footer">
        <div className="footer-bottom">
          <p>
            &copy; {new Date().getFullYear()} {DOCTOR_INFO.clinicFullName} — {DOCTOR_INFO.fullName} ({DOCTOR_INFO.crm} |{' '}
            {DOCTOR_INFO.rqe}).
          </p>
        </div>
      </footer>
    </div>
  );
}
