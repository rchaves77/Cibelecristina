import React from 'react';

interface FormattedClinicalTextProps {
  text?: string | null;
  className?: string;
  compact?: boolean;
}

/**
 * Converte marcadores **negrito** em elementos React <strong> seguros
 * (sem HTML cru) preservando integralmente o conteúdo clínico original.
 */
function renderInlineBold(line: string): React.ReactNode[] {
  const parts = line.split(/(\*\*[^*]+?\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-bold text-stone-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

/**
 * Exibe textos clínicos (SOAP, adendos, observações, atestados) preservando
 * quebras de linha, parágrafos, listas com hífen/marcador e títulos em **negrito**.
 */
export const FormattedClinicalText: React.FC<FormattedClinicalTextProps> = ({
  text,
  className = '',
  compact = false
}) => {
  if (!text) return null;

  const normalized = text.replace(/\r\n/g, '\n').trim();
  if (!normalized) return null;

  if (compact) {
    return (
      <div className={`whitespace-pre-line break-words leading-relaxed ${className}`}>
        {renderInlineBold(normalized)}
      </div>
    );
  }

  const lines = normalized.split('\n');

  return (
    <div className={`space-y-1.5 break-words leading-relaxed ${className}`}>
      {lines.map((rawLine, index) => {
        const trimmed = rawLine.trim();

        // Linha em branco cria separação visual confortável entre parágrafos
        if (!trimmed) {
          return <div key={index} className="h-2" aria-hidden="true" />;
        }

        // Linha de título em destaque (ex: **CONDUTA REALIZADA:** ou **EXAME FÍSICO:**)
        const isStandaloneHeading =
          trimmed.startsWith('**') && trimmed.endsWith('**') && trimmed.indexOf('**', 2) === trimmed.length - 2;

        if (isStandaloneHeading) {
          return (
            <p
              key={index}
              className={`font-bold text-stone-900 tracking-tight ${index > 0 ? 'pt-2' : ''}`}
            >
              {trimmed.slice(2, -2)}
            </p>
          );
        }

        // Linha de lista iniciada por "- " ou "• "
        const bulletMatch = trimmed.match(/^([-•*])\s+(.*)$/);
        if (bulletMatch && !(trimmed.startsWith('**'))) {
          return (
            <div key={index} className="flex items-start gap-2 pl-2">
              <span className="text-[#1A3C34] font-bold select-none shrink-0 leading-relaxed">•</span>
              <span className="min-w-0 flex-1 whitespace-pre-wrap">{renderInlineBold(bulletMatch[2])}</span>
            </div>
          );
        }

        return (
          <p key={index} className="whitespace-pre-wrap">
            {renderInlineBold(rawLine)}
          </p>
        );
      })}
    </div>
  );
};
