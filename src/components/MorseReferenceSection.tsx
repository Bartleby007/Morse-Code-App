import { MORSE_ALPHABET, MORSE_DIGITS, MORSE_PUNCTUATION } from '../utils/morse';
import { MorseGlyphs } from './MorseGlyphs';

export function MorseReferenceSection() {
  return (
    <section
      id="morse-key"
      className="mt-12 pt-10 border-t border-[#D6D0C0]"
      aria-labelledby="morse-key-heading"
    >
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-6">
        <div>
          <h2
            id="morse-key-heading"
            className="font-display text-2xl font-bold text-[#1E2421] tracking-tight"
          >
            International Morse Code Reference
          </h2>
          <p className="text-sm text-[#5C645E] mt-1">
            Standard dot-and-dash table included when you enable the Morse key legend on your downloaded card.
          </p>
        </div>
        <div className="text-xs font-mono text-[#5C645E] tabular-nums whitespace-nowrap">
          26 letters · 10 digits · 6 punctuation marks
        </div>
      </div>

      <div className="bg-[#FCFBF7] border border-[#D6D0C0] rounded-lg p-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-7 gap-2.5">
          {MORSE_ALPHABET.map((item) => (
            <div
              key={item.char}
              className="flex items-center justify-between px-3 py-2 rounded bg-[#F6F3EA] border border-[#E3DDD0]"
            >
              <span className="font-mono text-sm font-semibold text-[#234B3A] tabular-nums">
                {item.char}
              </span>
              <MorseGlyphs code={item.code} size="sm" />
            </div>
          ))}
        </div>

        <div className="mt-5 pt-5 border-t border-[#E3DDD0] grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7">
            <div className="text-xs font-semibold text-[#5C645E] mb-2.5">
              Numbers (0–9)
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {MORSE_DIGITS.map((item) => (
                <div
                  key={item.char}
                  className="flex items-center justify-between px-2.5 py-2 rounded bg-[#F6F3EA] border border-[#E3DDD0]"
                >
                  <span className="font-mono text-xs font-semibold text-[#234B3A] tabular-nums">
                    {item.char}
                  </span>
                  <MorseGlyphs code={item.code} size="sm" />
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="text-xs font-semibold text-[#5C645E] mb-2.5">
              Common Punctuation
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {MORSE_PUNCTUATION.map((item) => (
                <div
                  key={item.char}
                  className="flex items-center justify-between px-2.5 py-2 rounded bg-[#F6F3EA] border border-[#E3DDD0]"
                >
                  <span className="font-mono text-xs font-semibold text-[#234B3A] tabular-nums">
                    {item.char}
                  </span>
                  <MorseGlyphs code={item.code} size="sm" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
