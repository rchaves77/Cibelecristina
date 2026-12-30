import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import { DOCTOR_INFO } from '../data/medicinarteData';
import { ValidacaoAtestado, PrescricaoItem, EncaminhamentoEmitido } from '../types/clinical';
import { LOGO_ATESTADO_BASE64 } from '../assets/logoAtestadoBase64';

async function getBase64ImageFromUrl(url: string): Promise<string | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch (err) {
    console.warn('Não foi possível carregar a imagem da logo para o PDF:', err);
    return null;
  }
}

export interface GenerateAtestadoPdfOptions {
  validacao: ValidacaoAtestado;
  signatureDataUrl?: string;
  baseUrl?: string;
}

export async function generateAtestadoPdf({
  validacao,
  signatureDataUrl,
  baseUrl = window.location.origin
}: GenerateAtestadoPdfOptions): Promise<void> {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const contentWidth = pageWidth - margin * 2;

  // Carrega a logo oficial da Clínica ELO (LOGO_ATESTADO_BASE64) ou fallback da URL
  let logoDataUrl = LOGO_ATESTADO_BASE64;
  if (!logoDataUrl) {
    logoDataUrl = await getBase64ImageFromUrl('/logo.png') || '';
  }

  // 1. Moldura e Barra Superior Elegante posicionada no topo da folha
  doc.setFillColor(26, 60, 52); // #1A3C34 Verde Floresta
  doc.rect(margin, 5.5, contentWidth, 2.2, 'F');

  // Linha dourada sutil abaixo
  doc.setFillColor(197, 160, 89); // #C5A059 Ouro
  doc.rect(margin, 7.8, contentWidth, 0.6, 'F');

  // 2. Logo Oficial Clínica ELO no Cabeçalho (16x16mm centralizado em y=9.5mm -> termina em 25.5mm)
  const logoWidth = 16;
  const logoHeight = 16;
  const logoY = 9.5;

  if (logoDataUrl) {
    try {
      doc.addImage(logoDataUrl, 'PNG', pageWidth / 2 - logoWidth / 2, logoY, logoWidth, logoHeight);
    } catch (e) {
      console.error('Erro ao inserir logo no PDF:', e);
    }
  }

  // 3. Cabeçalho Oficial Clínica ELO
  let currentY = 31.5;
  doc.setTextColor(26, 60, 52);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('Clínica ELO', pageWidth / 2, currentY, { align: 'center' });

  currentY += 4.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(90, 100, 95);
  doc.text(`${DOCTOR_INFO.specialty} • Rio Branco - AC`, pageWidth / 2, currentY, { align: 'center' });
  
  currentY += 4;
  doc.text(`Responsável Técnica: ${DOCTOR_INFO.name} • ${DOCTOR_INFO.crm} • ${DOCTOR_INFO.rqe}`, pageWidth / 2, currentY, { align: 'center' });

  // Divisor sutil
  currentY += 4.5;
  doc.setDrawColor(220, 220, 215);
  doc.setLineWidth(0.4);
  doc.line(margin, currentY, pageWidth - margin, currentY);

  // 4. Título do Documento
  currentY += 12;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(26, 60, 52);

  const tituloFormatado = (validacao.tipo_documento || 'Atestado Médico').toUpperCase();
  doc.text(tituloFormatado, pageWidth / 2, currentY, { align: 'center' });

  // 5. Corpo do Documento
  currentY += 14;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(40, 40, 40);

  const dataEmissao = new Date(validacao.created_at).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });

  const horaEmissao = new Date(validacao.created_at).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit'
  });

  let textoDeclaratorio = validacao.conteudo_texto;
  if (!textoDeclaratorio) {
    if (validacao.tipo_documento === 'Declaração de Comparecimento') {
      textoDeclaratorio = `Declaro para os devidos fins trabalhistas e escolares que o(a) paciente ${validacao.paciente_nome} compareceu à Clínica ELO em ${dataEmissao}, às ${horaEmissao} horas, para realização de consulta e procedimentos de saúde.`;
    } else if (validacao.tipo_documento === 'Declaração de Comparecimento de Acompanhante') {
      textoDeclaratorio = `Declaro para os devidos fins trabalhistas e escolares (Art. 473 da CLT) que o(a) acompanhante esteve presente na Clínica ELO em ${dataEmissao}, prestando acompanhamento ao(à) paciente ${validacao.paciente_nome} durante a realização de consulta médica e avaliação de saúde.`;
    } else if (validacao.tipo_documento === 'Atestado Médico para Acompanhante' || validacao.tipo_documento === 'Atestado de Acompanhamento de Doente') {
      textoDeclaratorio = `Atesto para os devidos fins legais, trabalhistas e previdenciários (Art. 473 da CLT e resoluções do CFM) que o(a) acompanhante esteve prestando assistência e cuidados indispensáveis ao(à) paciente ${validacao.paciente_nome} nesta data em consulta médica ambulatorial, devendo permanecer afastado(a) de suas atividades laborais por ${validacao.dias_afastamento || 1} dia(s) a partir desta data para prestar suporte ao(à) paciente sob seus cuidados.`;
    } else {
      textoDeclaratorio = `Atesto para os devidos fins que o(a) paciente ${validacao.paciente_nome} esteve sob meus cuidados profissionais na presente data, necessitando de ${validacao.dias_afastamento || 1} dia(s) de repouso e afastamento de suas atividades habituais a partir desta data para recuperação de sua saúde.`;
    }
  }

  // Quebra de texto automática
  const splitText = doc.splitTextToSize(textoDeclaratorio, contentWidth);
  doc.text(splitText, margin, currentY, { lineHeightFactor: 1.6 });

  currentY = currentY + splitText.length * 7 + 10;

  if (validacao.cid) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.text(`Classificação Internacional de Doenças (CID-10): ${validacao.cid}`, margin, currentY);
    currentY += 10;
  }

  // 6. Localidade e Data
  currentY = Math.max(currentY, 150);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.text(`Rio Branco - AC, ${dataEmissao}.`, pageWidth / 2, currentY, { align: 'center' });

  // 7. Bloco de Assinatura e Carimbo
  const signatureY = currentY + 10;
  if (signatureDataUrl) {
    try {
      doc.addImage(signatureDataUrl, 'PNG', pageWidth / 2 - 35, signatureY, 70, 24);
    } catch (e) {
      console.error('Erro ao renderizar imagem da assinatura:', e);
    }
  }

  const lineY = signatureY + 25;
  doc.setDrawColor(26, 60, 52);
  doc.setLineWidth(0.5);
  doc.line(pageWidth / 2 - 45, lineY, pageWidth / 2 + 45, lineY);

  // Assinatura com grafia corrigida "Drª. Cibele Cristina"
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(26, 60, 52);
  doc.text('Drª. Cibele Cristina', pageWidth / 2, lineY + 5, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(80, 90, 85);
  doc.text(`${DOCTOR_INFO.specialty} • ${DOCTOR_INFO.crm} • ${DOCTOR_INFO.rqe}`, pageWidth / 2, lineY + 9.5, { align: 'center' });

  // 8. Bloco de Validação Pública com QR Code (sem nenhum texto vazando das bordas)
  const validationUrl = `${baseUrl}/validar/${validacao.id}`;
  try {
    const qrDataUrl = await QRCode.toDataURL(validationUrl, {
      errorCorrectionLevel: 'M',
      margin: 1,
      width: 120,
      color: {
        dark: '#1A3C34',
        light: '#FFFFFF'
      }
    });

    const boxHeight = 31;
    const footerBoxY = pageHeight - 39; // 297 - 39 = 258mm, termina em 289mm
    // Fundo cinza suave de autenticidade
    doc.setFillColor(248, 249, 247);
    doc.roundedRect(margin, footerBoxY, contentWidth, boxHeight, 2, 2, 'F');
    doc.setDrawColor(220, 225, 222);
    doc.roundedRect(margin, footerBoxY, contentWidth, boxHeight, 2, 2, 'S');

    // QR Code à esquerda: 25mm x 25mm
    doc.addImage(qrDataUrl, 'PNG', margin + 3.5, footerBoxY + 3, 25, 25);

    // Textos informativos de autenticidade dentro da largura disponível
    const textStartX = margin + 32;
    const availableTextWidth = contentWidth - 35; // 170 - 35 = 135mm

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(26, 60, 52);
    doc.text('DOCUMENTO MÉDICO COM AUTENTICIDADE VERIFICÁVEL', textStartX, footerBoxY + 5.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.2);
    doc.setTextColor(80, 85, 82);
    doc.text('Aponte a câmera para o QR Code ao lado ou acesse o link para conferir os dados originais.', textStartX, footerBoxY + 9.5);

    doc.setFontSize(6.0);
    doc.text(`Identificador: ${validacao.id}`, textStartX, footerBoxY + 14);
    doc.text(`Código: ${validacao.hash_autenticidade} • Emitido em: ${dataEmissao} às ${horaEmissao} • Clínica ELO`, textStartX, footerBoxY + 18);

    // Link clicável ajustado que NUNCA transborda da caixa (trunca display dinamicamente)
    doc.setFontSize(6.0);
    doc.setTextColor(180, 140, 60);
    let displayLink = `Acesse para validar: ${validationUrl}`;
    while (doc.getTextWidth(displayLink) > availableTextWidth && displayLink.length > 25) {
      displayLink = displayLink.slice(0, -4) + '...';
    }
    doc.textWithLink(displayLink, textStartX, footerBoxY + 22.5, { url: validationUrl });

    doc.setFontSize(5.3);
    doc.setTextColor(130, 135, 132);
    doc.text('Assinatura eletrônica em conformidade com a MP nº 2.200-2/2001 e Resolução CFM nº 2.299/2021.', textStartX, footerBoxY + 26.5);
  } catch (err) {
    console.error('Erro ao gerar QR Code:', err);
  }

  // Salva o PDF no navegador
  const fileName = `${validacao.tipo_documento.toLowerCase().replace(/\s+/g, '_')}_${validacao.paciente_nome.toLowerCase().replace(/\s+/g, '_')}.pdf`;
  doc.save(fileName);
}

// Gerador de PDF para Prescrições e Solicitações de Exames
export interface GeneratePrescricaoPdfOptions {
  pacienteNome: string;
  tipo: 'Receita Médica' | 'Pedido de Exames' | 'Plano de Cuidado';
  itens: PrescricaoItem[];
  observacoes?: string;
  dataEmissao?: string;
  signatureDataUrl?: string;
  baseUrl?: string;
}

export async function generatePrescricaoPdf({
  pacienteNome,
  tipo,
  itens,
  observacoes,
  dataEmissao = new Date().toLocaleDateString('pt-BR'),
  signatureDataUrl
}: GeneratePrescricaoPdfOptions): Promise<void> {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const contentWidth = pageWidth - margin * 2;

  // Carrega a logo oficial da Clínica ELO
  let logoDataUrl = LOGO_ATESTADO_BASE64;
  if (!logoDataUrl) {
    logoDataUrl = await getBase64ImageFromUrl('/logo.png') || '';
  }

  // Moldura decorativa no topo da folha
  doc.setFillColor(26, 60, 52);
  doc.rect(margin, 5.5, contentWidth, 2.2, 'F');
  doc.setFillColor(197, 160, 89);
  doc.rect(margin, 7.8, contentWidth, 0.6, 'F');

  // Logo Oficial Clínica ELO no Cabeçalho (16x16mm centralizado)
  const logoWidth = 16;
  const logoHeight = 16;
  const logoY = 9.5;

  if (logoDataUrl) {
    try {
      doc.addImage(logoDataUrl, 'PNG', pageWidth / 2 - logoWidth / 2, logoY, logoWidth, logoHeight);
    } catch {
      // ignore
    }
  }

  // Cabeçalho Institucional Clínica ELO
  let currentY = 31.5;
  doc.setTextColor(26, 60, 52);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('Clínica ELO', pageWidth / 2, currentY, { align: 'center' });

  currentY += 4.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(90, 100, 95);
  doc.text(`${DOCTOR_INFO.specialty} • Rio Branco - AC`, pageWidth / 2, currentY, { align: 'center' });
  
  currentY += 4;
  doc.text(`Responsável Técnica: ${DOCTOR_INFO.name} • ${DOCTOR_INFO.crm} • ${DOCTOR_INFO.rqe}`, pageWidth / 2, currentY, { align: 'center' });

  currentY += 4.5;
  doc.setDrawColor(220, 220, 215);
  doc.setLineWidth(0.4);
  doc.line(margin, currentY, pageWidth - margin, currentY);

  // Faixa do Paciente
  currentY += 5;
  doc.setFillColor(248, 250, 248);
  doc.roundedRect(margin, currentY, contentWidth, 14, 2, 2, 'F');
  doc.setDrawColor(225, 230, 226);
  doc.roundedRect(margin, currentY, contentWidth, 14, 2, 2, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(26, 60, 52);
  doc.text(`Paciente: ${pacienteNome}`, margin + 5, currentY + 7);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 110, 105);
  doc.text(`Data: ${dataEmissao}`, pageWidth - margin - 5, currentY + 7, { align: 'right' });

  // Título da Receita / Pedido
  currentY += 21;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(26, 60, 52);
  doc.text(tipo.toUpperCase(), margin, currentY);

  // Itens
  currentY += 8;
  doc.setFont('helvetica', 'normal');

  itens.forEach((item, index) => {
    if (currentY > pageHeight - 65) {
      doc.addPage();
      currentY = 25;
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(26, 60, 52);
    const itemHeader = `${index + 1}. ${item.nome} ${item.quantidade ? `(${item.quantidade})` : ''} ${item.via ? `[Via ${item.via}]` : ''}`;
    doc.text(itemHeader, margin, currentY);

    currentY += 5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(50, 55, 52);

    const instrucaoLines = doc.splitTextToSize(item.posologia_ou_instrucao, contentWidth - 8);
    doc.text(instrucaoLines, margin + 5, currentY);

    currentY += instrucaoLines.length * 4.8 + 4;
  });

  if (observacoes && observacoes.trim()) {
    if (currentY > pageHeight - 55) {
      doc.addPage();
      currentY = 25;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(197, 160, 89);
    doc.text('ORIENTAÇÕES COMPLEMENTARES:', margin, currentY + 2);
    currentY += 7;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(70, 75, 72);
    const obsLines = doc.splitTextToSize(observacoes, contentWidth);
    doc.text(obsLines, margin, currentY);
    currentY += obsLines.length * 4.5 + 8;
  }

  // Bloco de Assinatura com grafia corrigida "Drª. Cibele Cristina"
  const signBlockY = pageHeight - 45;
  if (signatureDataUrl) {
    try {
      doc.addImage(signatureDataUrl, 'PNG', pageWidth / 2 - 30, signBlockY - 18, 60, 20);
    } catch {
      // ignore
    }
  }

  doc.setDrawColor(26, 60, 52);
  doc.setLineWidth(0.5);
  doc.line(pageWidth / 2 - 40, signBlockY, pageWidth / 2 + 40, signBlockY);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(26, 60, 52);
  doc.text('Drª. Cibele Cristina', pageWidth / 2, signBlockY + 4.5, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(80, 90, 85);
  doc.text(`${DOCTOR_INFO.specialty} • ${DOCTOR_INFO.crm} • ${DOCTOR_INFO.rqe}`, pageWidth / 2, signBlockY + 8.5, { align: 'center' });

  const fileName = `${tipo.toLowerCase().replace(/\s+/g, '_')}_${pacienteNome.toLowerCase().replace(/\s+/g, '_')}.pdf`;
  doc.save(fileName);
}

// Gerador de PDF para Encaminhamento Médico
export interface GenerateEncaminhamentoPdfOptions {
  encaminhamento: EncaminhamentoEmitido;
  signatureDataUrl?: string;
  incluirAssinaturaEletronica?: boolean;
}

function detectJsPdfImageFormat(dataUrl: string): 'JPEG' | 'PNG' {
  if (dataUrl.startsWith('data:image/jpeg') || dataUrl.startsWith('data:image/jpg')) {
    return 'JPEG';
  }
  return 'PNG';
}

export async function generateEncaminhamentoPdf({
  encaminhamento,
  signatureDataUrl,
  incluirAssinaturaEletronica
}: GenerateEncaminhamentoPdfOptions): Promise<void> {
  const usarAssinaturaEletronica =
    incluirAssinaturaEletronica !== undefined
      ? incluirAssinaturaEletronica
      : encaminhamento.assinatura_eletronica ?? true;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 18;
  const contentWidth = pageWidth - margin * 2;

  // Carrega a logo oficial da Clínica Elo (priorizando o brasão oficial atual)
  let logoDataUrl = await getBase64ImageFromUrl(DOCTOR_INFO.logoImage);
  if (!logoDataUrl) {
    logoDataUrl = LOGO_ATESTADO_BASE64 || (await getBase64ImageFromUrl('/logo.png')) || '';
  }

  const drawHeader = () => {
    // Barra institucional superior
    doc.setFillColor(26, 60, 52); // #1A3C34
    doc.rect(margin, 6, contentWidth, 2.2, 'F');
    doc.setFillColor(197, 160, 89); // #C5A059
    doc.rect(margin, 8.4, contentWidth, 0.7, 'F');

    // Logo centralizada
    const logoSize = 18;
    if (logoDataUrl) {
      try {
        const format = detectJsPdfImageFormat(logoDataUrl);
        doc.addImage(logoDataUrl, format, pageWidth / 2 - logoSize / 2, 10.5, logoSize, logoSize);
      } catch (e) {
        console.warn('Erro ao inserir logo no PDF de encaminhamento:', e);
      }
    }

    // Título Institucional
    let y = 33;
    doc.setTextColor(26, 60, 52);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13.5);
    doc.text(DOCTOR_INFO.clinicFullName, pageWidth / 2, y, { align: 'center' });

    y += 4.5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(85, 95, 90);
    doc.text(
      `${DOCTOR_INFO.fullName} • ${DOCTOR_INFO.specialty} • ${DOCTOR_INFO.crm} | ${DOCTOR_INFO.rqe}`,
      pageWidth / 2,
      y,
      { align: 'center' }
    );

    y += 4;
    doc.setFontSize(7.8);
    doc.setTextColor(110, 116, 110);
    doc.text(
      `${DOCTOR_INFO.addressShort} • WhatsApp: ${DOCTOR_INFO.phone}`,
      pageWidth / 2,
      y,
      { align: 'center' }
    );

    y += 4.5;
    doc.setDrawColor(215, 210, 198);
    doc.setLineWidth(0.4);
    doc.line(margin, y, pageWidth - margin, y);

    return y + 7;
  };

  let currentY = drawHeader();

  // Título do Documento
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(26, 60, 52);
  doc.text('ENCAMINHAMENTO MÉDICO', pageWidth / 2, currentY, { align: 'center' });
  currentY += 6.5;

  // Data formatada
  const dataParts = encaminhamento.data_emissao ? encaminhamento.data_emissao.split('-') : [];
  const dataFormatada =
    dataParts.length === 3
      ? `${dataParts[2]}/${dataParts[1]}/${dataParts[0]}`
      : new Date(encaminhamento.created_at).toLocaleDateString('pt-BR');

  const dataExtenso = (() => {
    const dt =
      dataParts.length === 3
        ? new Date(Number(dataParts[0]), Number(dataParts[1]) - 1, Number(dataParts[2]))
        : new Date(encaminhamento.created_at);
    return dt.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
  })();

  // Bloco 1: Dados do Paciente
  const hasExtras =
    encaminhamento.incluir_resumo_paciente &&
    ((encaminhamento.resumo_alergias && encaminhamento.resumo_alergias.length > 0) ||
      (encaminhamento.resumo_condicoes && encaminhamento.resumo_condicoes.length > 0));

  const patientBoxLines: string[] = [];
  if (hasExtras) {
    if (encaminhamento.resumo_alergias && encaminhamento.resumo_alergias.length > 0) {
      patientBoxLines.push(`Alergias: ${encaminhamento.resumo_alergias.join(', ')}`);
    }
    if (encaminhamento.resumo_condicoes && encaminhamento.resumo_condicoes.length > 0) {
      patientBoxLines.push(`Antecedentes / Condições crônicas: ${encaminhamento.resumo_condicoes.join(', ')}`);
    }
  }

  const extraWrapped = patientBoxLines.flatMap((line) => doc.splitTextToSize(line, contentWidth - 10));
  const patientBoxHeight = 20 + (extraWrapped.length > 0 ? extraWrapped.length * 4.2 + 3 : 0);

  doc.setFillColor(250, 248, 243);
  doc.roundedRect(margin, currentY, contentWidth, patientBoxHeight, 2, 2, 'F');
  doc.setDrawColor(224, 218, 202);
  doc.roundedRect(margin, currentY, contentWidth, patientBoxHeight, 2, 2, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(143, 112, 48);
  doc.text('DADOS DO PACIENTE', margin + 5, currentY + 5.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(95, 102, 95);
  doc.text(`Data: ${dataFormatada}`, pageWidth - margin - 5, currentY + 5.5, { align: 'right' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(28, 33, 20);
  doc.text(encaminhamento.paciente_nome, margin + 5, currentY + 11.5);

  const infoSecundaria = [
    encaminhamento.paciente_cpf ? `CPF: ${encaminhamento.paciente_cpf}` : null,
    encaminhamento.paciente_data_nascimento ? `Nasc.: ${encaminhamento.paciente_data_nascimento}` : null,
    encaminhamento.paciente_telefone ? `Tel.: ${encaminhamento.paciente_telefone}` : null
  ]
    .filter(Boolean)
    .join('   •   ');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(75, 82, 75);
  doc.text(infoSecundaria || 'Identificação registrada no prontuário clínico', margin + 5, currentY + 16.5);

  if (extraWrapped.length > 0) {
    doc.setFontSize(8);
    doc.setTextColor(90, 60, 40);
    doc.text(extraWrapped, margin + 5, currentY + 21.5);
  }

  currentY += patientBoxHeight + 5.5;

  // Bloco 2: Especialidade de Destino e Caráter
  doc.setFillColor(244, 247, 245);
  doc.roundedRect(margin, currentY, contentWidth, 14, 2, 2, 'F');
  doc.setDrawColor(215, 224, 219);
  doc.roundedRect(margin, currentY, contentWidth, 14, 2, 2, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.8);
  doc.setTextColor(26, 60, 52);
  doc.text('ENCAMINHAMENTO PARA / ESPECIALIDADE', margin + 5, currentY + 5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(28, 33, 20);
  doc.text(encaminhamento.especialidade_destino || 'Avaliação Especializada', margin + 5, currentY + 10.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(143, 112, 48);
  doc.text(`Prioridade: ${encaminhamento.prioridade}`, pageWidth - margin - 5, currentY + 10.5, {
    align: 'right'
  });

  currentY += 19.5;

  // Bloco 3: Hipótese Diagnóstica + CID-10
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(26, 60, 52);
  doc.text('HIPÓTESE DIAGNÓSTICA', margin, currentY);
  currentY += 2;
  doc.setDrawColor(197, 160, 89);
  doc.setLineWidth(0.45);
  doc.line(margin, currentY, margin + 45, currentY);
  currentY += 5.5;

  const hipoteseTexto = encaminhamento.hipotese_diagnostica?.trim() || 'Em investigação clínica.';
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(35, 38, 35);
  const hipLines = doc.splitTextToSize(hipoteseTexto, contentWidth);
  doc.text(hipLines, margin, currentY, { lineHeightFactor: 1.45 });
  currentY += hipLines.length * 5.2 + 2;

  if (encaminhamento.cids && encaminhamento.cids.length > 0) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(65, 75, 68);
    const cidLine = `CID-10: ${encaminhamento.cids.join('  |  ')}`;
    const cidWrapped = doc.splitTextToSize(cidLine, contentWidth);
    doc.text(cidWrapped, margin, currentY, { lineHeightFactor: 1.4 });
    currentY += cidWrapped.length * 4.8 + 3;
  } else {
    currentY += 3;
  }

  // Bloco 4: Descrição do Encaminhamento
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(26, 60, 52);
  doc.text('DESCRIÇÃO DO ENCAMINHAMENTO / RESUMO CLÍNICO', margin, currentY);
  currentY += 2;
  doc.setDrawColor(197, 160, 89);
  doc.setLineWidth(0.45);
  doc.line(margin, currentY, margin + 82, currentY);
  currentY += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(35, 38, 35);

  const descParagraphs = (encaminhamento.descricao || '').split('\n');
  const maxBodyY = pageHeight - 62;

  for (const paragraph of descParagraphs) {
    if (!paragraph.trim()) {
      currentY += 3.5;
      continue;
    }
    const wrapped = doc.splitTextToSize(paragraph, contentWidth);
    for (const line of wrapped) {
      if (currentY > maxBodyY) {
        doc.addPage();
        currentY = drawHeader();
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        doc.setTextColor(35, 38, 35);
      }
      doc.text(line, margin, currentY);
      currentY += 5.4;
    }
    currentY += 1.2;
  }

  // Garante espaço confortável para Local/Data + Assinatura da Dra. Cibele
  if (currentY > pageHeight - 66) {
    doc.addPage();
    currentY = drawHeader();
  }

  const signBaseY = Math.max(currentY + 12, pageHeight - 60);

  // Localidade e Data
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(60, 65, 60);
  doc.text(`Rio Branco - AC, ${dataExtenso}.`, pageWidth / 2, signBaseY - 10, { align: 'center' });

  // Bloco de Assinatura (Eletrônica marcada vs Espaço em branco para assinatura manual)
  const lineY = signBaseY + 15;
  if (usarAssinaturaEletronica) {
    if (signatureDataUrl) {
      try {
        const sigFormat = detectJsPdfImageFormat(signatureDataUrl);
        doc.addImage(signatureDataUrl, sigFormat, pageWidth / 2 - 32, lineY - 22, 64, 21);
      } catch (e) {
        console.warn('Erro ao inserir assinatura no PDF de encaminhamento:', e);
      }
    } else {
      // Assinatura eletrônica caligráfica padrão pronta para uso imediato
      doc.setFont('times', 'italic');
      doc.setFontSize(17);
      doc.setTextColor(26, 60, 52);
      doc.text(DOCTOR_INFO.fullName, pageWidth / 2, lineY - 5, { align: 'center' });
    }
  }

  doc.setDrawColor(26, 60, 52);
  doc.setLineWidth(0.5);
  doc.line(pageWidth / 2 - 46, lineY, pageWidth / 2 + 46, lineY);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(26, 60, 52);
  doc.text(DOCTOR_INFO.fullName, pageWidth / 2, lineY + 5, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(80, 90, 85);
  doc.text(
    `${DOCTOR_INFO.specialty} • ${DOCTOR_INFO.crm} • ${DOCTOR_INFO.rqe}`,
    pageWidth / 2,
    lineY + 9.5,
    { align: 'center' }
  );

  if (usarAssinaturaEletronica) {
    const issuedAt = new Date(encaminhamento.created_at || Date.now());
    const horaEmissao = issuedAt.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit'
    });

    doc.setFillColor(246, 249, 247);
    doc.roundedRect(pageWidth / 2 - 66, lineY + 13, 132, 11.5, 1.8, 1.8, 'F');
    doc.setDrawColor(208, 222, 215);
    doc.setLineWidth(0.3);
    doc.roundedRect(pageWidth / 2 - 66, lineY + 13, 132, 11.5, 1.8, 1.8, 'S');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.8);
    doc.setTextColor(26, 60, 52);
    doc.text(
      `ASSINADO ELETRONICAMENTE POR ${DOCTOR_INFO.fullName.toUpperCase()} (${DOCTOR_INFO.crm})`,
      pageWidth / 2,
      lineY + 17.5,
      { align: 'center' }
    );

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.2);
    doc.setTextColor(95, 105, 100);
    doc.text(
      `Emitido em ${dataFormatada} às ${horaEmissao} • MP nº 2.200-2/2001 e Resolução CFM nº 2.299/2021`,
      pageWidth / 2,
      lineY + 21.8,
      { align: 'center' }
    );
  }

  // Rodapé institucional discreto
  doc.setDrawColor(228, 224, 214);
  doc.setLineWidth(0.3);
  doc.line(margin, pageHeight - 16, pageWidth - margin, pageHeight - 16);
  doc.setFontSize(7.2);
  doc.setTextColor(120, 125, 120);
  doc.text(
    `${DOCTOR_INFO.clinicFullName} • ${DOCTOR_INFO.addressShort} • WhatsApp: ${DOCTOR_INFO.phone}`,
    pageWidth / 2,
    pageHeight - 11,
    { align: 'center' }
  );

  const safeSpec = (encaminhamento.especialidade_destino || 'especialista')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '_');
  const safePac = encaminhamento.paciente_nome
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '_');

  doc.save(`encaminhamento_${safeSpec}_${safePac}.pdf`);
}
