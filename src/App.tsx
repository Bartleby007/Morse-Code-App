import { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Download,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { MorseGlyphs } from './components/MorseGlyphs';
import { MorseReferenceSection } from './components/MorseReferenceSection';
import { encodeMessage } from './utils/morse';
import { downloadMorseCard, ExportFormat } from './utils/morseCanvas';

const DEFAULT_MESSAGE = 'MEET BY THE BIG OAK TREE';
const DEFAULT_TITLE = 'Backyard Scout Clue';

export default function App() {
  const [messageText, setMessageText] = useState(DEFAULT_MESSAGE);
  const [cardTitle, setCardTitle] = useState(DEFAULT_TITLE);
  const [includeTitle, setIncludeTitle] = useState(true);
  const [exportFormat, setExportFormat] = useState<ExportFormat>('png');
  const [includeLegend, setIncludeLegend] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadStatus, setDownloadStatus] = useState<'idle' | 'done' | 'error'>('idle');
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [regenerateNonce, setRegenerateNonce] = useState(0);
  const [regeneratedFeedback, setRegeneratedFeedback] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const encoded = useMemo(() => encodeMessage(messageText), [messageText]);

  const handleRegenerate = () => {
    setRegenerateNonce((n) => n + 1);
    setDownloadStatus('idle');
    setDownloadError(null);
    setRegeneratedFeedback(true);
    setTimeout(() => setRegeneratedFeedback(false), 1200);
  };

  const handleClear = () => {
    setMessageText('');
    setDownloadStatus('idle');
    setDownloadError(null);
    setRegeneratedFeedback(false);
    textareaRef.current?.focus();
  };

  const handleDownload = async () => {
    if (!encoded.hasContent || isDownloading) return;

    setIsDownloading(true);
    setDownloadStatus('idle');
    setDownloadError(null);

    try {
      await downloadMorseCard({
        encoded,
        title: cardTitle,
        includeTitle,
        format: exportFormat,
        includeLegend,
      });
      setDownloadStatus('done');
      setTimeout(() => {
        setDownloadStatus((prev) => (prev === 'done' ? 'idle' : prev));
      }, 2400);
    } catch (err) {
      setDownloadStatus('error');
      setDownloadError(
        err instanceof Error ? err.message : 'Unable to export challenge card.'
      );
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F3EA] text-[#1E2421] flex flex-col">
      {/* Three-Zone Top Bar */}
      <header className="border-b border-[#D6D0C0] bg-[#FCFBF7]">
        <div className="max-w-[1240px] mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <a
            href="#composer"
            className="font-display text-xl font-bold tracking-tight text-[#1E2421] whitespace-nowrap shrink-0"
          >
            Scout Morse Manual
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5C645E]"
          >
            <a
              href="#composer"
              className="hover:text-[#1E2421] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Composer
            </a>
            <a
              href="#preview"
              className="hover:text-[#1E2421] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Preview
            </a>
            <a
              href="#morse-key"
              className="hover:text-[#1E2421] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Morse Key
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handleDownload}
              disabled={!encoded.hasContent || isDownloading}
              className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 text-sm font-semibold rounded-md bg-[#234B3A] text-white hover:bg-[#1B3B2D] disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#234B3A]"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>
                {isDownloading
                  ? 'Saving...'
                  : `Download ${exportFormat.toUpperCase()}`}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Laptop Workspace */}
      <main className="flex-1 max-w-[1240px] w-full mx-auto px-6 py-8">
        <div className="mb-7 max-w-2xl">
          <h1
            className="font-display text-3xl sm:text-4xl font-bold text-[#1E2421] tracking-tight"
            style={{ textWrap: 'balance' }}
          >
            Create a Secret Morse Code Challenge
          </h1>
          <p className="text-[15px] leading-relaxed text-[#5C645E] mt-2">
            Type your message to see the Morse code with matching letters underneath on screen.
            When you download the image card, only the Morse code is saved so kids can solve the puzzle.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Zone: Message Composer & Export Controls */}
          <section
            id="composer"
            aria-labelledby="composer-heading"
            className="lg:col-span-5 bg-[#FCFBF7] border border-[#D6D0C0] rounded-lg p-6"
          >
            <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-[#E3DDD0]">
              <h2
                id="composer-heading"
                className="font-display text-lg font-bold text-[#1E2421]"
              >
                1. Write Your Message
              </h2>
              <span className="text-xs font-mono text-[#5C645E] tabular-nums whitespace-nowrap">
                {encoded.letterCount} {encoded.letterCount === 1 ? 'char' : 'chars'} ·{' '}
                {encoded.wordCount} {encoded.wordCount === 1 ? 'word' : 'words'}
              </span>
            </div>

            <div className="mt-5 space-y-5">
              <div>
                <label
                  htmlFor="card-title"
                  className="block text-sm font-semibold text-[#1E2421] mb-1.5"
                >
                  Challenge Card Title (Optional)
                </label>
                <input
                  id="card-title"
                  type="text"
                  value={cardTitle}
                  onChange={(e) => setCardTitle(e.target.value)}
                  disabled={!includeTitle}
                  maxLength={60}
                  placeholder="Secret Morse Challenge"
                  className="w-full min-h-[42px] px-3.5 py-2 text-[15px] bg-[#F6F3EA] border border-[#CFC7B4] rounded-md text-[#1E2421] placeholder:text-[#8A8474] disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:border-[#234B3A] focus:ring-1 focus:ring-[#234B3A]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="secret-message"
                    className="block text-sm font-semibold text-[#1E2421]"
                  >
                    Secret Message
                  </label>
                  <span className="text-xs text-[#5C645E]">
                    Letters A–Z, numbers 0–9
                  </span>
                </div>
                <textarea
                  ref={textareaRef}
                  id="secret-message"
                  rows={4}
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder="Type a secret clue for kids to decode..."
                  className="w-full px-3.5 py-3 text-[15px] leading-relaxed bg-[#F6F3EA] border border-[#CFC7B4] rounded-md text-[#1E2421] placeholder:text-[#8A8474] resize-y focus:outline-none focus:border-[#234B3A] focus:ring-1 focus:ring-[#234B3A]"
                />

                {encoded.unsupportedChars.length > 0 && (
                  <div
                    role="status"
                    className="mt-2.5 flex items-start gap-2 px-3 py-2 rounded-md bg-[#FAF3E4] border border-[#E5CFA0] text-xs text-[#7C460B]"
                  >
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#9A5B13]" aria-hidden="true" />
                    <span>
                      Skipped unsupported {encoded.unsupportedChars.length === 1 ? 'character' : 'characters'}:{' '}
                      <span className="font-mono font-semibold">
                        {encoded.unsupportedChars.join(' ')}
                      </span>
                    </span>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleRegenerate}
                  className="flex-1 inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 text-sm font-semibold rounded-md border border-[#234B3A] text-[#234B3A] bg-transparent hover:bg-[#EDF3EF] transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#234B3A]"
                >
                  {regeneratedFeedback ? (
                    <>
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>Updated</span>
                    </>
                  ) : (
                    <>
                      <RefreshCw className="w-4 h-4" aria-hidden="true" />
                      <span>Regenerate</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleClear}
                  disabled={!messageText}
                  className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 text-sm font-medium rounded-md border border-[#D6D0C0] text-[#5C645E] hover:text-[#1E2421] hover:bg-[#F6F3EA] disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#234B3A]"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                  <span>Clear</span>
                </button>
              </div>
            </div>

            {/* Export Options */}
            <div className="mt-6 pt-5 border-t border-[#E3DDD0] space-y-4">
              <h3 className="font-display text-base font-bold text-[#1E2421]">
                2. Download Challenge Card
              </h3>

              <div className="flex items-center justify-between gap-4">
                <span className="text-sm font-medium text-[#1E2421]">
                  Image Format
                </span>
                <div
                  role="group"
                  aria-label="Image format selection"
                  className="inline-flex items-center p-1 rounded-md bg-[#EDE8DA] border border-[#D6D0C0]"
                >
                  <button
                    type="button"
                    onClick={() => setExportFormat('png')}
                    className={`min-h-[34px] px-4 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap ${
                      exportFormat === 'png'
                        ? 'bg-[#FCFBF7] text-[#1E2421] shadow-xs'
                        : 'text-[#5C645E] hover:text-[#1E2421]'
                    }`}
                  >
                    PNG
                  </button>
                  <button
                    type="button"
                    onClick={() => setExportFormat('jpeg')}
                    className={`min-h-[34px] px-4 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap ${
                      exportFormat === 'jpeg'
                        ? 'bg-[#FCFBF7] text-[#1E2421] shadow-xs'
                        : 'text-[#5C645E] hover:text-[#1E2421]'
                    }`}
                  >
                    JPEG
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="flex items-center gap-3 min-h-[36px] py-1 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={includeTitle}
                    onChange={(e) => setIncludeTitle(e.target.checked)}
                    className="w-4 h-4 rounded border-[#B5AE9B] accent-[#234B3A] cursor-pointer"
                  />
                  <span className="text-sm text-[#1E2421]">
                    Include title on downloaded card
                  </span>
                </label>

                <label className="flex items-center gap-3 min-h-[36px] py-1 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={includeLegend}
                    onChange={(e) => setIncludeLegend(e.target.checked)}
                    className="w-4 h-4 rounded border-[#B5AE9B] accent-[#234B3A] cursor-pointer"
                  />
                  <span className="text-sm text-[#1E2421]">
                    Include Morse key legend on downloaded card
                  </span>
                </label>
              </div>

              <button
                type="button"
                onClick={handleDownload}
                disabled={!encoded.hasContent || isDownloading}
                className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 text-sm font-semibold rounded-md bg-[#234B3A] text-white hover:bg-[#1B3B2D] disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#234B3A]"
              >
                {downloadStatus === 'done' ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>Downloaded {exportFormat.toUpperCase()} Card</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {isDownloading
                        ? 'Generating Image...'
                        : `Download ${exportFormat.toUpperCase()} Card (Morse Only)`}
                    </span>
                  </>
                )}
              </button>

              {downloadError && (
                <p role="alert" className="text-xs text-[#9A2E2E]">
                  {downloadError}
                </p>
              )}

              <p className="text-xs text-[#5C645E] leading-relaxed">
                Answer letters shown on screen are automatically omitted from the downloaded file.
              </p>
            </div>
          </section>

          {/* Right Zone: On-Screen Field Manual Preview (Morse + Letters Underneath) */}
          <section
            id="preview"
            aria-labelledby="preview-heading"
            className="lg:col-span-7"
          >
            <div className="bg-[#FCFBF7] border-2 border-[#234B3A] rounded-lg p-2">
              <div
                key={regenerateNonce}
                className="border border-[#D6D0C0] rounded px-6 py-7 sm:px-8 sm:py-8 min-h-[420px] flex flex-col justify-between transition-opacity duration-150"
              >
                <div>
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-4 border-b border-[#E3DDD0]">
                    <div>
                      {includeTitle ? (
                        <h2
                          id="preview-heading"
                          className="font-display text-2xl font-bold text-[#1E2421] tracking-tight"
                        >
                          {cardTitle.trim() || 'Secret Morse Challenge'}
                        </h2>
                      ) : (
                        <h2
                          id="preview-heading"
                          className="text-sm font-medium text-[#5C645E]"
                        >
                          Untitled Challenge Card
                        </h2>
                      )}
                    </div>
                    <div className="text-xs text-[#5C645E] whitespace-nowrap">
                      On-screen verification · Letters hidden in download
                    </div>
                  </div>

                  {encoded.hasContent ? (
                    <div className="mt-7 space-y-7">
                      {encoded.lines.map((line, lineIdx) =>
                        line.words.length === 0 ? (
                          <div key={lineIdx} className="h-3" aria-hidden="true" />
                        ) : (
                          <div
                            key={lineIdx}
                            className="flex flex-wrap items-start gap-x-6 gap-y-6"
                          >
                            {line.words.map((word, wordIdx) => (
                              <div
                                key={wordIdx}
                                className="inline-flex flex-wrap items-start gap-x-4 gap-y-4"
                              >
                                {word.tokens.map((token, charIdx) => (
                                  <div
                                    key={charIdx}
                                    className="inline-flex flex-col items-center min-w-[28px]"
                                  >
                                    <div className="h-7 flex items-center justify-center pb-1.5 border-b border-[#CFC7B4] w-full">
                                      <MorseGlyphs code={token.code} size="md" />
                                    </div>
                                    <span className="mt-1.5 font-mono text-sm font-semibold text-[#234B3A] tabular-nums">
                                      {token.char}
                                    </span>
                                  </div>
                                ))}

                                {wordIdx < line.words.length - 1 && (
                                  <span
                                    aria-hidden="true"
                                    className="self-start h-7 flex items-center text-base font-mono text-[#A8A08E] pl-2 select-none"
                                  >
                                    /
                                  </span>
                                )}
                              </div>
                            ))}
                          </div>
                        )
                      )}
                    </div>
                  ) : (
                    <div className="py-20 text-center">
                      <p className="font-display text-lg font-semibold text-[#1E2421]">
                        Ready for your secret message
                      </p>
                      <p className="text-sm text-[#5C645E] mt-1.5 max-w-md mx-auto">
                        Type words in the composer on the left to generate Morse code with helper letters underneath.
                      </p>
                    </div>
                  )}
                </div>

                <div className="mt-8 pt-4 border-t border-[#E3DDD0] flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C645E]">
                  <span>
                    Download output: Morse code only
                    {includeLegend ? ' · Includes A–Z & 0–9 key legend' : ' · No key legend'}
                  </span>
                  <span className="font-mono tabular-nums">
                    Format: {exportFormat.toUpperCase()}
                  </span>
                </div>
              </div>
            </div>
          </section>
        </div>

        <MorseReferenceSection />
      </main>

      <footer className="border-t border-[#D6D0C0] bg-[#FCFBF7] mt-12">
        <div className="max-w-[1240px] mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4 text-xs text-[#5C645E]">
          <span>Scout Morse Field Manual</span>
          <span>Runs 100% in your browser · No external requests or AI services</span>
        </div>
      </footer>
    </div>
  );
}
