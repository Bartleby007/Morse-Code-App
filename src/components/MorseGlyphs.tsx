interface MorseGlyphsProps {
  code: string;
  size?: 'md' | 'sm';
}

export function MorseGlyphs({ code, size = 'md' }: MorseGlyphsProps) {
  const dotClass =
    size === 'md'
      ? 'w-2.5 h-2.5 rounded-full bg-[#1E2421]'
      : 'w-1.5 h-1.5 rounded-full bg-[#1E2421]';
  const dashClass =
    size === 'md'
      ? 'w-6 h-2.5 rounded-full bg-[#1E2421]'
      : 'w-3.5 h-1.5 rounded-full bg-[#1E2421]';
  const gapClass = size === 'md' ? 'gap-1.5' : 'gap-1';

  return (
    <span
      className={`inline-flex items-center ${gapClass}`}
      aria-label={code
        .split('')
        .map((c) => (c === '.' ? 'dot' : 'dash'))
        .join(' ')}
    >
      {code.split('').map((symbol, idx) => (
        <span
          key={idx}
          className={symbol === '.' ? dotClass : dashClass}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}
