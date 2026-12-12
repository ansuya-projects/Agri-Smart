import { useState } from 'react';
import { AppShell } from '../components/AppShell';
import { StatusPill } from '../components/StatusPill';
import { useApp } from '../context/AppContext';
import { formatINR, rankMarketsForLoad } from '../data/agriData';

const PRESETS = [
  'Where should I sell my tomatoes?',
  'Which market has the highest net revenue?',
  'What will happen to onion prices next week?',
  'How much profit can I make from 20 quintals?',
  'ನನ್ನ ಟೊಮೇಟೊ ಎಲ್ಲಿ ಮಾರಾಟ ಮಾಡಬೇಕು?',
];

function generateReply(query, lang) {
  const q = query.toLowerCase();
  if (q.includes('ನನ್ನ') || q.includes('ಟೊಮೇಟೊ') || lang === 'kn') {
    const top = rankMarketsForLoad('tomato', 'hubballi', 40)[0];
    return `ಬೆಂಗಳೂರು (${top.shortName}) ಮಾರುಕಟ್ಟೆ ಉತ್ತಮವಾಗಿದೆ: ದರ ${formatINR(top.modalPrice)}/ಕ್ವಿಂಟಾಲ್. ಸಾಗಣೆ ಮತ್ತು ಮಂಡಿ ವೆಚ್ಚ ಕಳೆದ ನಂತರ ನಿವ್ವಳ ಆದಾಯ ${formatINR(top.netPerQtl)}/ಕ್ವಿಂಟಾಲ್.`;
  }
  if (q.includes('onion') || q.includes('ಈರುಳ್ಳಿ')) {
    const top = rankMarketsForLoad('onion', 'hubballi', 40)[0];
    return `Simulated forecast: Red Onion prices are strongest at ${top.name} (${formatINR(top.modalPrice)}/qtl, +4.8% projected 7d gain), while Hubballi stays steady around ₹2,180–₹2,290/qtl.`;
  }
  if (q.includes('maize') || q.includes('corn')) {
    const top = rankMarketsForLoad('maize', 'hubballi', 40)[0];
    return `For Maize (Yellow), ${top.name} offers ${formatINR(top.modalPrice)}/qtl with an estimated net return of ${formatINR(top.netPerQtl)}/qtl after freight.`;
  }
  if (q.includes('chilli') || q.includes('byadgi')) {
    const top = rankMarketsForLoad('chilli', 'hubballi', 40)[0];
    return `For Byadgi Chilli, ${top.name} is currently #1 in net margin at ${formatINR(top.netPerQtl)}/qtl (modal price ${formatINR(top.modalPrice)}/qtl).`;
  }
  if (q.includes('20 quintal') || q.includes('profit')) {
    const top = rankMarketsForLoad('tomato', 'hubballi', 20)[0];
    return `For 20 qtl of Tomato sold in ${top.name} at ${formatINR(top.modalPrice)}/qtl: Gross ${formatINR(top.gross)} minus ${formatINR(top.totalCosts)} transport & charges = ${formatINR(top.net)} net revenue (${formatINR(top.netPerQtl)}/qtl).`;
  }
  if (q.includes('highest net revenue') || q.includes('best market')) {
    const ranked = rankMarketsForLoad('tomato', 'hubballi', 40);
    return `${ranked[0].name} ranks #1 today with ${formatINR(ranked[0].net)} estimated net revenue on a 40 qtl tomato load, followed by ${ranked[1].name} at ${formatINR(ranked[1].net)}.`;
  }
  const top = rankMarketsForLoad('tomato', 'hubballi', 40)[0];
  return `Recommended Market: ${top.name} at ${formatINR(top.modalPrice)}/qtl due to a supply shortage (S/D ratio ${top.sdRatio}). Net revenue after ${formatINR(top.transportPerQtl)}/qtl transport is ${formatINR(top.netPerQtl)}/qtl.`;
}

export function AIFarmerAssistant() {
  const { language, setLanguage } = useApp();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 'm1',
      role: 'assistant',
      text: 'Namaskara! Ask me where to sell your harvest, what prices are forecasted next week, or how much net profit you can earn after transport.',
    },
    { id: 'm2', role: 'user', text: 'Where should I sell my tomatoes?' },
    {
      id: 'm3',
      role: 'assistant',
      text: 'Recommended Market: Bengaluru (Yeshwanthpur). Modal price is ₹3,120/qtl due to a 38% supply shortage. Even after ₹180/qtl transport from Hubballi, your net revenue is ₹2,885/qtl—higher than Dharwad (₹2,790/qtl) or Hubballi (₹2,585/qtl).',
    },
  ]);

  const handleSend = (textToSend) => {
    const clean = (textToSend ?? input).trim();
    if (!clean) return;
    const reply = generateReply(clean, language);
    setMessages((prev) => [
      ...prev,
      { id: 'u_' + Date.now(), role: 'user', text: clean },
      { id: 'a_' + Date.now() + '_r', role: 'assistant', text: reply },
    ]);
    if (textToSend === undefined) setInput('');
  };

  return (
    <AppShell>
      {/* Header */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-on-surface">AI Farmer Assistant</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Ask questions in plain English or ಕನ್ನಡ about crop prices, best markets, and expected profit.
          </p>
        </div>

        <div className="inline-flex rounded bg-surface border border-outline-variant p-1 self-start sm:self-auto" role="group" aria-label="Assistant Language">
          <button
            type="button"
            onClick={() => setLanguage('en')}
            className={`px-3.5 py-1.5 rounded font-label text-label-md transition-colors duration-state-change ${
              language === 'en' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => setLanguage('kn')}
            className={`px-3.5 py-1.5 rounded font-label text-label-md transition-colors duration-state-change ${
              language === 'kn' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            ಕನ್ನಡ
          </button>
        </div>
      </section>

      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Chat Interface */}
        <article className="xl:col-span-8 bg-surface border border-outline-variant rounded-md shadow-sm flex flex-col">
          <header className="px-6 py-4 border-b border-outline-variant flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">smart_toy</span>
              </span>
              <div>
                <h2 className="font-headline text-title-md text-on-surface">AgriSmart Assistant</h2>
                <p className="font-body text-body-sm text-on-surface-variant">Connected to live market &amp; simulated forecast data</p>
              </div>
            </div>
            <StatusPill tone="success">Ready</StatusPill>
          </header>

          <div className="p-6 flex flex-col gap-4 max-h-[460px] overflow-y-auto">
            {messages.map((m) =>
              m.role === 'user' ? (
                <div key={m.id} className="flex items-start justify-end gap-3">
                  <div className="p-3.5 rounded-md bg-primary text-on-primary max-w-lg">
                    <p className="font-body text-body-md">{m.text}</p>
                  </div>
                </div>
              ) : (
                <div key={m.id} className="flex items-start gap-3 max-w-2xl">
                  <span className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">smart_toy</span>
                  </span>
                  <div className="p-4 rounded-md bg-surface-container-low text-on-surface flex flex-col gap-1.5">
                    <p className="font-body text-body-md">{m.text}</p>
                  </div>
                </div>
              )
            )}
          </div>

          <form
            className="p-3 sm:p-4 border-t border-outline-variant flex items-center gap-2 sm:gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                language === 'kn'
                  ? 'ಬೆಲೆ, ಮಾರುಕಟ್ಟೆ ಅಥವಾ ಲಾಭದ ಬಗ್ಗೆ ಕೇಳಿ...'
                  : 'Ask about tomato prices, best market, or profit...'
              }
              aria-label="Ask AgriSmart AI Assistant"
              className="flex-1 min-w-0 min-h-[44px] rounded border border-outline-variant bg-background px-3.5 sm:px-4 py-2.5 text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded bg-primary text-on-primary hover:bg-secondary font-label text-label-lg transition-colors duration-state-change shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">send</span>
              <span>Ask</span>
            </button>
          </form>
        </article>

        {/* Suggested Questions */}
        <aside className="xl:col-span-4 bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
          <h2 className="font-headline text-title-lg text-on-surface">Suggested Questions</h2>
          <p className="font-body text-body-sm text-on-surface-variant">Tap any question below to ask the assistant immediately:</p>

          <div className="flex flex-col gap-2.5">
            {PRESETS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => handleSend(q)}
                className="text-left p-3 rounded border border-outline-variant hover:border-primary hover:bg-surface-container-low transition-colors duration-state-change flex items-center justify-between gap-2"
              >
                <span className="font-label text-label-md text-on-surface">{q}</span>
                <span className="material-symbols-outlined text-primary text-[18px] shrink-0" aria-hidden="true">
                  {q.includes('ನನ್ನ') ? 'translate' : 'arrow_forward'}
                </span>
              </button>
            ))}
          </div>
        </aside>
      </section>
    </AppShell>
  );
}
