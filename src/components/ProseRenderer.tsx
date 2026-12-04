import React from 'react';

function renderInlineFormatting(text: string): React.ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-slate-900">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 text-[13px] font-mono bg-slate-100 text-slate-800 rounded"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{token}</React.Fragment>;
  });
}

export function ProseRenderer({ content }: { content: string }) {
  const lines = content.split('\n');
  const blocks: React.ReactNode[] = [];
  let listItems: { ordered: boolean; text: string }[] = [];

  const flushList = (keyPrefix: string) => {
    if (listItems.length === 0) return;
    const isOrdered = listItems[0].ordered;
    const Tag = isOrdered ? 'ol' : 'ul';
    blocks.push(
      <Tag
        key={`${keyPrefix}_list`}
        className={`my-2 space-y-1.5 pl-5 text-[15px] leading-relaxed text-slate-700 ${
          isOrdered ? 'list-decimal' : 'list-disc'
        }`}
      >
        {listItems.map((item, idx) => (
          <li key={idx}>{renderInlineFormatting(item.text)}</li>
        ))}
      </Tag>
    );
    listItems = [];
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(`b_${idx}`);
      return;
    }

    const bulletMatch = line.match(/^[-*•]\s+(.*)$/);
    const numberedMatch = line.match(/^\d+[.)]\s+(.*)$/);

    if (bulletMatch) {
      if (listItems.length > 0 && listItems[0].ordered) {
        flushList(`b_${idx}`);
      }
      listItems.push({ ordered: false, text: bulletMatch[1] });
      return;
    }

    if (numberedMatch) {
      if (listItems.length > 0 && !listItems[0].ordered) {
        flushList(`b_${idx}`);
      }
      listItems.push({ ordered: true, text: numberedMatch[1] });
      return;
    }

    flushList(`b_${idx}`);

    if (line.startsWith('### ')) {
      blocks.push(
        <h4
          key={`h_${idx}`}
          className="mt-3 mb-1 text-sm font-semibold text-slate-900"
        >
          {renderInlineFormatting(line.slice(4))}
        </h4>
      );
      return;
    }

    if (line.startsWith('## ')) {
      blocks.push(
        <h3
          key={`h_${idx}`}
          className="mt-3 mb-1 text-base font-semibold text-slate-900"
        >
          {renderInlineFormatting(line.slice(3))}
        </h3>
      );
      return;
    }

    blocks.push(
      <p key={`p_${idx}`} className="text-[15px] leading-relaxed text-slate-700">
        {renderInlineFormatting(line)}
      </p>
    );
  });

  flushList('end');

  return <div className="space-y-2.5">{blocks}</div>;
}
