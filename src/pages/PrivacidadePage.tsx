import React from 'react';
import { Link } from 'react-router-dom';
import { DOCTOR_INFO, buildClinicWhatsAppUrl } from '../data/medicinarteData';
import { usePageSeo } from '../hooks/usePageSeo';

export function PrivacidadePage() {
  usePageSeo({
    title: 'Política de Privacidade (LGPD) | Clínica Elo - O Cuidado que cria vínculos',
    description:
      'Política de Privacidade e Proteção de Dados da Clínica Elo - O Cuidado que cria vínculos — Dra. Cibele Cristina (CRM-AC 1810 | RQE 1078) em conformidade com a LGPD e o CFM.',
    canonicalPath: '/privacidade',
    robots: 'index, follow',
    ogType: 'website',
  });

  const waUrl = buildClinicWhatsAppUrl(
    'Olá, Clínica ELO! Gostaria de falar sobre privacidade e proteção de dados (LGPD).'
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F0] text-[#222818]">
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

          <nav className="header-nav" aria-label="Navegação da Política">
            <Link to="/" className="nav-link">← Início</Link>
            <Link to="/lavagem-de-ouvido-rio-branco" className="nav-link">Lavagem de Ouvido</Link>
            <a href="#contato-dpo" className="nav-link">Canal de Privacidade</a>
          </nav>

          <div className="header-desktop-actions">
            <a href={waUrl} target="_blank" rel="noopener noreferrer" className="btn-gold text-sm">
              <span>Falar no WhatsApp</span>
            </a>
          </div>
        </div>
      </header>

      <main className="flex-1 py-12 px-4 sm:px-6 bg-[#FAF7F0]">
        <article className="max-w-3xl mx-auto bg-white p-6 sm:p-12 rounded-2xl border border-[#E5DEC9] shadow-sm">
          <div className="mb-8 pb-6 border-b border-[#E5DEC9]">
            <span className="section-kicker">Transparência & Conformidade Regulatória</span>
            <h1 className="font-serif text-2xl sm:text-4xl font-bold text-[#333D22] mt-2 mb-3">
              Política de Privacidade e Proteção de Dados (LGPD)
            </h1>
            <p className="text-sm text-[#505842]">
              {DOCTOR_INFO.clinicFullName}
              <br />
              Responsável Médica: {DOCTOR_INFO.fullName} — {DOCTOR_INFO.crm} | {DOCTOR_INFO.rqe}
              <br />
              Última atualização: Dezembro de 2026
            </p>
          </div>

          <div className="space-y-8 text-[#222818] text-base leading-relaxed">
            <section>
              <h2 className="font-serif text-xl font-bold text-[#333D22] mb-3">
                1. Compromisso Ético e Enquadramento Legal
              </h2>
              <p className="mb-3">
                A <strong>{DOCTOR_INFO.clinicFullName}</strong>, sob atendimento da médica especialista em Medicina de
                Família e Comunidade <strong>{DOCTOR_INFO.fullName}</strong>, tem como pilar fundamental o respeito à
                dignidade humana, à confidencialidade clínica e à privacidade de seus pacientes.
              </p>
              <p>
                Esta política segue a <strong>Lei Geral de Proteção de Dados Pessoais (Lei nº 13.709/2018 — LGPD)</strong>,
                o Marco Civil da Internet (Lei nº 12.965/2014) e as normas éticas do{' '}
                <strong>Conselho Federal de Medicina (CFM)</strong> e do CRM-AC.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-xl font-bold text-[#333D22] mb-3">
                2. Dados Coletados e Finalidades do Tratamento
              </h2>
              <p className="mb-3">
                Coletamos apenas as informações estritamente necessárias para o agendamento e a prestação do cuidado em
                saúde:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-[#505842]">
                <li>
                  <strong className="text-[#222818]">Dados Cadastrais de Contato (Formulário e WhatsApp):</strong> nome
                  completo, telefone/WhatsApp e serviço de interesse para identificação inicial e agendamento com hora
                  marcada.
                </li>
                <li>
                  <strong className="text-[#222818]">Dados Pessoais Sensíveis de Saúde (Consulta Médica):</strong>{' '}
                  histórico clínico, queixas, exames, diagnósticos e registros de prontuário para tutela da saúde e
                  cumprimento de obrigação legal (Art. 7º, VIII e Art. 11, II, &quot;f&quot; da LGPD).
                </li>
              </ul>
            </section>

            <section>
              <h2 className="font-serif text-xl font-bold text-[#333D22] mb-3">
                3. Sigilo Profissional e Segurança da Informação
              </h2>
              <p className="mb-3">
                Todos os dados de saúde são protegidos pelo <strong>sigilo médico</strong> (Art. 73 do Código de Ética
                Médica). Adotamos medidas técnicas e administrativas de controle de acesso, teleconsultas em conformidade
                com a Resolução CFM nº 2.314/2022 e emissão de documentos digitais com certificação ICP-Brasil.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-xl font-bold text-[#333D22] mb-3">
                4. Não Compartilhamento e Exceções Legais
              </h2>
              <p className="mb-3">
                A {DOCTOR_INFO.clinicName} <strong>não comercializa nem compartilha dados pessoais com fins publicitários</strong>.
                Eventuais compartilhamentos ocorrem somente mediante apresentação de receita/pedido pelo paciente,
                notificação sanitária obrigatória ou determinação judicial.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-xl font-bold text-[#333D22] mb-3">
                5. Guarda e Temporalidade do Prontuário Médico
              </h2>
              <p>
                Nos termos da Lei nº 13.787/2018 e da Resolução CFM nº 1.821/2007, o prontuário eletrônico deve ser
                conservado pelo <strong>prazo mínimo de 20 (vinte) anos</strong> a partir do último registro.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-xl font-bold text-[#333D22] mb-3">
                6. Seus Direitos como Titular de Dados
              </h2>
              <p className="mb-2">Conforme o Art. 18 da LGPD, você pode solicitar:</p>
              <ul className="list-disc pl-6 space-y-1 text-[#505842]">
                <li>Confirmação da existência de tratamento dos seus dados;</li>
                <li>Acesso aos seus dados e cópia do seu prontuário médico;</li>
                <li>Correção de dados cadastrais incompletos ou desatualizados;</li>
                <li>Esclarecimentos sobre o tratamento realizado para fins assistenciais.</li>
              </ul>
            </section>

            <section id="contato-dpo" className="bg-[#F3EEE2] p-6 rounded-xl border border-[#E5DEC9]">
              <h2 className="font-serif text-lg font-bold text-[#333D22] mb-2">
                7. Canal de Contato — Clínica ELO
              </h2>
              <p className="text-sm text-[#505842] mb-3">
                Para exercer seus direitos de titular ou esclarecer dúvidas sobre privacidade:
              </p>
              <p className="text-sm text-[#222818] leading-relaxed">
                <strong className="text-[#333D22]">{DOCTOR_INFO.clinicFullName}</strong>
                <br />
                {DOCTOR_INFO.fullName} — {DOCTOR_INFO.crm} | {DOCTOR_INFO.rqe}
                <br />
                {DOCTOR_INFO.address}
                <br />
                WhatsApp:{' '}
                <a href={waUrl} target="_blank" rel="noopener noreferrer" className="font-bold text-[#7A5B1F] underline">
                  {DOCTOR_INFO.phone}
                </a>
                <br />
                {DOCTOR_INFO.schedulingNote}
              </p>
            </section>
          </div>

          <div className="mt-10 text-center">
            <Link to="/" className="btn-gold">
              ← Voltar à Página Inicial
            </Link>
          </div>
        </article>
      </main>

      <footer className="site-footer">
        <div className="footer-bottom">
          <p>
            &copy; {new Date().getFullYear()} {DOCTOR_INFO.clinicFullName} — {DOCTOR_INFO.fullName} ({DOCTOR_INFO.crm} |{' '}
            {DOCTOR_INFO.rqe}). Tratamento ético de dados em conformidade com a LGPD e o CFM.
          </p>
        </div>
      </footer>
    </div>
  );
}
