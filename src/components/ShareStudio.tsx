import { useState } from 'react';
import { Check, Copy, Download, Eye, Send } from 'lucide-react';
import {
  buildShareUrl,
  buildWhatsAppHref,
  DEFAULT_MESSAGE,
  downloadKeepsakeCard,
  MESSAGE_TEMPLATES,
} from '../lib/greeting';

export interface ShareDraft {
  to: string;
  from: string;
  msg: string;
  blessing: string;
}

interface ShareStudioProps {
  draft: ShareDraft;
  onChangeDraft: (next: ShareDraft) => void;
  onPreviewRecipient: () => void;
}

export function ShareStudio({ draft, onChangeDraft, onPreviewRecipient }: ShareStudioProps) {
  const [copied, setCopied] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  const shareUrl = buildShareUrl(draft);
  const whatsappHref = buildWhatsAppHref(draft);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = shareUrl;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2200);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  const handleDownload = () => {
    downloadKeepsakeCard(draft);
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 2600);
  };

  const previewGreeting = draft.to.trim()
    ? `Happy New Year 2027, ${draft.to.trim()}!`
    : 'Happy New Year 2027!';
  const previewBody = draft.msg.trim() || DEFAULT_MESSAGE;

  return (
    <section
      id="share"
      className="max-w-6xl mx-auto px-6 py-20 md:py-24 scroll-mt-20 border-t border-white/10"
    >
      <div className="space-y-2 max-w-2xl mb-12">
        <p className="text-xs text-[#E6C27A] font-medium">04. WhatsApp Share Studio</p>
        <h2 className="text-3xl md:text-4xl font-display font-semibold tracking-tight text-balance">
          Personalize a link for family and friends
        </h2>
        <p className="text-sm md:text-base text-[#9CA3AF] leading-relaxed">
          Add a name, heartfelt note, and secret scratch-card blessing. Everything travels inside the WhatsApp link—no sign-up needed for anyone opening it.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Form controls */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-[#9CA3AF] mr-1">Starter note:</span>
            {MESSAGE_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() =>
                  onChangeDraft({
                    ...draft,
                    msg: tpl.message,
                    blessing: tpl.blessing,
                  })
                }
                className="px-3 py-1.5 rounded-md border border-white/10 bg-[#12141E] text-xs font-medium text-[#F5F2EB]/90 hover:border-[#E6C27A]/60 transition-colors whitespace-nowrap shrink-0 min-h-[36px]"
              >
                {tpl.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="share-to" className="block text-xs font-medium text-[#F5F2EB]/90">
                Sending to
              </label>
              <input
                id="share-to"
                type="text"
                maxLength={60}
                value={draft.to}
                onChange={(e) => onChangeDraft({ ...draft, to: e.target.value })}
                placeholder="e.g. Mom & Dad, Cousins"
                className="w-full min-h-[46px] px-4 rounded-lg bg-[#12141E] border border-white/10 text-sm text-[#F5F2EB] placeholder:text-[#9CA3AF]/60 focus:outline-none focus:border-[#E6C27A]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="share-from" className="block text-xs font-medium text-[#F5F2EB]/90">
                From
              </label>
              <input
                id="share-from"
                type="text"
                maxLength={60}
                value={draft.from}
                onChange={(e) => onChangeDraft({ ...draft, from: e.target.value })}
                placeholder="e.g. Aarav & Priya"
                className="w-full min-h-[46px] px-4 rounded-lg bg-[#12141E] border border-white/10 text-sm text-[#F5F2EB] placeholder:text-[#9CA3AF]/60 focus:outline-none focus:border-[#E6C27A]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="share-msg" className="font-medium text-[#F5F2EB]/90">
                Personal New Year message
              </label>
              <span className="text-[#9CA3AF] tabular-nums">{draft.msg.length} / 320</span>
            </div>
            <textarea
              id="share-msg"
              rows={4}
              maxLength={320}
              value={draft.msg}
              onChange={(e) => onChangeDraft({ ...draft, msg: e.target.value })}
              placeholder={DEFAULT_MESSAGE}
              className="w-full px-4 py-3 rounded-lg bg-[#12141E] border border-white/10 text-sm text-[#F5F2EB] placeholder:text-[#9CA3AF]/60 focus:outline-none focus:border-[#E6C27A] resize-none"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="share-blessing" className="font-medium text-[#F5F2EB]/90">
                Secret blessing under the gold scratch foil (optional)
              </label>
              <span className="text-[#9CA3AF] tabular-nums">{draft.blessing.length} / 180</span>
            </div>
            <input
              id="share-blessing"
              type="text"
              maxLength={180}
              value={draft.blessing}
              onChange={(e) => onChangeDraft({ ...draft, blessing: e.target.value })}
              placeholder="e.g. May 2027 bring our whole family back to the coast together."
              className="w-full min-h-[46px] px-4 rounded-lg bg-[#12141E] border border-white/10 text-sm text-[#F5F2EB] placeholder:text-[#9CA3AF]/60 focus:outline-none focus:border-[#E6C27A]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-lg bg-[#E6C27A] text-[#090A0F] text-sm font-semibold hover:bg-[#F2D8A0] transition-colors whitespace-nowrap shrink-0"
            >
              <Send className="w-4 h-4" />
              <span>Send on WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-lg border border-white/15 bg-[#12141E] text-sm font-medium text-[#F5F2EB] hover:border-[#E6C27A]/60 transition-colors whitespace-nowrap shrink-0"
            >
              {copied ? <Check className="w-4 h-4 text-[#E6C27A]" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Link Copied' : 'Copy Link'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-lg border border-white/15 bg-[#12141E] text-sm font-medium text-[#F5F2EB] hover:border-[#E6C27A]/60 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4" />
              <span>{downloaded ? 'Saved PNG' : 'Save Image Card'}</span>
            </button>
          </div>
        </div>

        {/* WhatsApp preview card */}
        <div className="lg:col-span-5 rounded-2xl border border-white/10 bg-[#12141E] p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <p className="text-xs font-medium text-[#E6C27A]">WhatsApp Message Preview</p>
            <button
              type="button"
              onClick={onPreviewRecipient}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F5F2EB]/85 hover:text-[#E6C27A] transition-colors whitespace-nowrap shrink-0"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Preview Their View</span>
            </button>
          </div>

          <div className="rounded-xl bg-[#182220] border border-white/10 p-4 space-y-3 text-sm leading-relaxed text-[#F5F2EB]/95">
            <p className="font-semibold text-[#F5F2EB]">{previewGreeting}</p>
            <p className="text-[#F5F2EB]/85">{previewBody}</p>
            {draft.from.trim() && (
              <p className="text-[#F5F2EB]/90">
                With love, <span className="font-medium">{draft.from.trim()}</span>
              </p>
            )}
            <div className="pt-2 border-t border-white/10 text-xs text-[#E6C27A] break-all">
              {shareUrl}
            </div>
          </div>

          <p className="text-xs text-[#9CA3AF] leading-relaxed">
            When they tap the link in WhatsApp, the greeting headline, letter, and hidden scratch-card blessing automatically personalize for them. You can also save the high-resolution PNG card above to drop straight into a family group chat.
          </p>
        </div>
      </div>
    </section>
  );
}
