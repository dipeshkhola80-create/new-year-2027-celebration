import { useEffect, useState } from 'react';
import { Heart, MessageCircle, Trash2 } from 'lucide-react';
import { DEFAULT_MESSAGE, type GreetingParams } from '../lib/greeting';

export interface WishEntry {
  id: string;
  author: string;
  circle: 'Family' | 'Friend' | 'Classic Toast';
  note: string;
  cheers: number;
  hearts: number;
  isUserEntry: boolean;
}

const STORAGE_KEY = 'year_2027_wishes_v1';

const STARTER_TOASTS: WishEntry[] = [
  {
    id: 'toast-1',
    author: 'For the Home',
    circle: 'Classic Toast',
    note: 'May our living room stay loud with stories, the kettle stay warm, and everyone we love stay healthy through every month of 2027.',
    cheers: 12,
    hearts: 18,
    isUserEntry: false,
  },
  {
    id: 'toast-2',
    author: 'For Long Friendships',
    circle: 'Classic Toast',
    note: 'Here is to the friends who turn ordinary weeknights into memories and check in without needing a holiday as an excuse.',
    cheers: 9,
    hearts: 14,
    isUserEntry: false,
  },
  {
    id: 'toast-3',
    author: 'For New Beginnings',
    circle: 'Classic Toast',
    note: 'May 2027 reward your quiet patience with open doors, softer mornings, and joyful surprises you never saw coming.',
    cheers: 7,
    hearts: 11,
    isUserEntry: false,
  },
];

function loadSavedWishes(): WishEntry[] {
  if (typeof window === 'undefined') return STARTER_TOASTS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return STARTER_TOASTS;
    const parsed = JSON.parse(raw) as WishEntry[];
    if (!Array.isArray(parsed) || parsed.length === 0) return STARTER_TOASTS;
    return parsed;
  } catch {
    return STARTER_TOASTS;
  }
}

interface WishWallProps {
  greeting: GreetingParams;
  onUseAsShareDraft: (author: string, note: string) => void;
}

export function WishWall({ greeting, onUseAsShareDraft }: WishWallProps) {
  const [entries, setEntries] = useState<WishEntry[]>(() => loadSavedWishes());
  const [author, setAuthor] = useState('');
  const [circle, setCircle] = useState<'Family' | 'Friend'>('Family');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // Ignore storage quota issues quietly
    }
  }, [entries]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanNote = note.trim();
    const cleanAuthor = author.trim() || 'Anonymous';
    if (cleanNote.length < 4) {
      setError('Please write a short wish or 2026 memory first.');
      return;
    }
    setError('');
    const next: WishEntry = {
      id: `wish-${Date.now()}`,
      author: cleanAuthor,
      circle,
      note: cleanNote,
      cheers: 0,
      hearts: 1,
      isUserEntry: true,
    };
    setEntries((prev) => [next, ...prev]);
    setAuthor('');
    setNote('');
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2600);
  };

  const handleReact = (id: string, kind: 'cheers' | 'hearts') => {
    setEntries((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [kind]: item[kind] + 1 } : item))
    );
  };

  const handleDelete = (id: string) => {
    setEntries((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <section id="wishes" className="max-w-6xl mx-auto px-6 py-20 md:py-24 scroll-mt-20 border-t border-white/10">
      {/* Featured heirloom letter when opened with personal link params */}
      {(greeting.msg || greeting.from) && (
        <div className="mb-16 rounded-2xl border border-[#E6C27A]/30 bg-[#12141E] p-8 md:p-12 text-center">
          <p className="text-xs text-[#E6C27A] font-medium mb-3">
            {greeting.to ? `Letter for ${greeting.to}` : 'A Personal New Year Note'}
          </p>
          <p className="font-display text-2xl md:text-3xl leading-snug text-[#F5F2EB] max-w-3xl mx-auto text-balance">
            “{greeting.msg || DEFAULT_MESSAGE}”
          </p>
          {greeting.from && (
            <p className="mt-6 text-sm text-[#E6C27A] font-medium">With love, {greeting.from}</p>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-2">
            <p className="text-xs text-[#E6C27A] font-medium">03. Wishes & Memories</p>
            <h2 className="text-3xl md:text-4xl font-display font-semibold tracking-tight text-balance">
              Keep a wish for the new year
            </h2>
            <p className="text-sm md:text-base text-[#9CA3AF] leading-relaxed">
              Write down your favorite 2026 memory or a wish for 2027. Notes save privately on this device, and you can send any note straight to WhatsApp.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="wish-author" className="block text-xs font-medium text-[#F5F2EB]/90">
                Your name
              </label>
              <input
                id="wish-author"
                type="text"
                maxLength={50}
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="e.g. Rohan"
                className="w-full min-h-[46px] px-4 rounded-lg bg-[#12141E] border border-white/10 text-sm text-[#F5F2EB] placeholder:text-[#9CA3AF]/60 focus:outline-none focus:border-[#E6C27A]"
              />
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-[#F5F2EB]/90">Sending as</span>
              <div className="inline-flex p-1 bg-[#12141E] border border-white/10 rounded-lg gap-1">
                {(['Family', 'Friend'] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setCircle(option)}
                    className={`px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[36px] ${
                      circle === option
                        ? 'bg-[#E6C27A] text-[#090A0F]'
                        : 'text-[#9CA3AF] hover:text-[#F5F2EB]'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="wish-note" className="block text-xs font-medium text-[#F5F2EB]/90">
                Your 2027 wish or 2026 highlight
              </label>
              <textarea
                id="wish-note"
                rows={4}
                maxLength={280}
                value={note}
                onChange={(e) => {
                  setNote(e.target.value);
                  if (error) setError('');
                }}
                placeholder="What are you thankful for from 2026, or hoping for in 2027?"
                className="w-full px-4 py-3 rounded-lg bg-[#12141E] border border-white/10 text-sm text-[#F5F2EB] placeholder:text-[#9CA3AF]/60 focus:outline-none focus:border-[#E6C27A] resize-none"
              />
              {error && <p className="text-xs text-[#F2B8A2]">{error}</p>}
            </div>

            <div className="flex items-center gap-4">
              <button
                type="submit"
                className="min-h-[46px] px-6 rounded-lg bg-[#E6C27A] text-[#090A0F] text-sm font-semibold hover:bg-[#F2D8A0] transition-colors whitespace-nowrap shrink-0"
              >
                Save Wish
              </button>
              {savedNotice && <span className="text-xs text-[#E6C27A]">Saved to your keepsake</span>}
            </div>
          </form>
        </div>

        <div className="lg:col-span-7 divide-y divide-white/10 border-t lg:border-t-0 border-white/10">
          {entries.map((item) => (
            <article key={item.id} className="py-6 first:pt-0 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-xs text-[#9CA3AF]">
                  <span className="text-[#F5F2EB] font-medium">{item.author}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.circle}</span>
                </div>
                {item.isUserEntry && (
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    aria-label={`Remove wish from ${item.author}`}
                    className="p-2 text-[#9CA3AF] hover:text-[#F2B8A2] transition-colors rounded-md"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              <p className="text-base text-[#F5F2EB]/90 leading-relaxed">{item.note}</p>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleReact(item.id, 'hearts')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-white/10 text-xs text-[#F5F2EB]/85 hover:border-[#E6C27A]/50 transition-colors tabular-nums min-h-[36px]"
                  >
                    <Heart className="w-3.5 h-3.5 text-[#E6C27A]" />
                    <span>Heart {item.hearts}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleReact(item.id, 'cheers')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-white/10 text-xs text-[#F5F2EB]/85 hover:border-[#E6C27A]/50 transition-colors tabular-nums min-h-[36px]"
                  >
                    <span>Toast {item.cheers}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onUseAsShareDraft(item.author, item.note)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E6C27A] hover:text-[#F2D8A0] transition-colors whitespace-nowrap shrink-0 min-h-[36px]"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Send on WhatsApp</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
