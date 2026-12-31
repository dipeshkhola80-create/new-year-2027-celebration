import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Flame,
  Gift,
  MailOpen,
  MessageCircle,
  PartyPopper,
  Send,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { FirecrackerCanvas } from './components/FirecrackerCanvas';
import { ScratchModal, ShareModal, type ShareDraft } from './components/SurpriseModal';
import {
  IMAGES,
  parseGreetingFromUrl,
  type GreetingParams,
} from './lib/greeting';
import {
  playSoftChime,
  unlockAudio,
  vibrateCelebrate,
} from './lib/sound';

const CELEBRATION_VIDEO_SRC =
  '/assets/aistudio/WhatsApp_Video_2026-12-31_at_7.50.14_PM_a8d339ee.mp4';
const BG_MUSIC_SRC =
  '/assets/aistudio/bombinsound-new-year-holidays-version-7-new-yearx27s-flame-642081_4f292dc3.mp3';
const CHEER_SFX_SRC = '/assets/aistudio/es_human-crowd-studio-34-sfx-producer_7766dc5c.mp3';

const HINDI_POEM_LINES: { text: string; accent?: boolean }[] = [
  { text: 'सुनो 🥳', accent: true },
  { text: 'ऊपर से गिरा बम... 💣' },
  { text: '2026 हुआ खत्म! 😆', accent: true },
  { text: 'नीचे से निकला आलू... 🥔' },
  { text: '2027 चालू! 🤣', accent: true },
];

export default function App() {
  const initialGreeting = useMemo<GreetingParams>(() => parseGreetingFromUrl(), []);

  const [greeting, setGreeting] = useState<GreetingParams>(initialGreeting);
  const [previewing, setPreviewing] = useState(false);
  const [opened, setOpened] = useState(false);
  const [salvoSignal, setSalvoSignal] = useState(0);
  const [confettiSignal, setConfettiSignal] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [scratchOpen, setScratchOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  const bgAudioRef = useRef<HTMLAudioElement | null>(null);
  const cheerAudioRef = useRef<HTMLAudioElement | null>(null);
  const senderDisplay = greeting.from || 'AMIT YADAV';

  const [draft, setDraft] = useState<ShareDraft>({
    to: initialGreeting.to,
    from: initialGreeting.from || 'AMIT YADAV',
    msg: initialGreeting.msg,
    blessing: initialGreeting.blessing,
  });

  // Start background music immediately on site open (with first-tap fallback if browser blocks autoplay)
  useEffect(() => {
    const audio = bgAudioRef.current;
    if (!audio) return;
    audio.volume = 0.45;

    if (!soundEnabled) {
      audio.pause();
      return;
    }

    const tryPlay = () => {
      if (!audio.paused) return;
      audio.volume = 0.45;
      audio.play().catch(() => {});
    };

    tryPlay();

    const unlockEvents = ['pointerdown', 'keydown', 'touchstart'] as const;
    const onFirstInteract = () => {
      tryPlay();
      if (!audio.paused) {
        unlockEvents.forEach((ev) => window.removeEventListener(ev, onFirstInteract));
      }
    };

    unlockEvents.forEach((ev) =>
      window.addEventListener(ev, onFirstInteract, { passive: true })
    );

    return () => {
      unlockEvents.forEach((ev) => window.removeEventListener(ev, onFirstInteract));
    };
  }, [soundEnabled]);

  const startBgMusic = useCallback(() => {
    const audio = bgAudioRef.current;
    if (!audio) return;
    audio.volume = 0.45;
    audio.play().catch(() => {});
  }, []);

  const playCrowdCheer = useCallback(() => {
    const cheer = cheerAudioRef.current;
    if (!cheer) return;
    cheer.currentTime = 0;
    cheer.volume = 0.95;
    cheer.play().catch(() => {});
  }, []);

  const triggerSalvo = useCallback(() => {
    unlockAudio();
    vibrateCelebrate();
    setSalvoSignal((s) => s + 1);
  }, []);

  const triggerConfetti = useCallback(() => {
    unlockAudio();
    setConfettiSignal((c) => c + 1);
  }, []);

  const handleOpenCard = () => {
    unlockAudio();
    vibrateCelebrate();
    setOpened(true);
    setSalvoSignal((s) => s + 1);
    setConfettiSignal((c) => c + 1);
    if (soundEnabled) {
      startBgMusic();
      playCrowdCheer();
    }
  };

  const handleToggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      const audio = bgAudioRef.current;
      const cheer = cheerAudioRef.current;
      if (next) {
        unlockAudio();
        if (audio) {
          audio.volume = 0.45;
          audio.play().catch(() => {});
        } else {
          playSoftChime();
        }
      } else {
        audio?.pause();
        if (cheer) {
          cheer.pause();
          cheer.currentTime = 0;
        }
      }
      return next;
    });
  };

  const handlePreview = () => {
    setGreeting({
      to: draft.to.trim(),
      from: draft.from.trim(),
      msg: draft.msg.trim(),
      blessing: draft.blessing.trim(),
      isPersonalized: Boolean(
        draft.to.trim() || draft.from.trim() || draft.msg.trim() || draft.blessing.trim()
      ),
    });
    setPreviewing(true);
    setShareOpen(false);
    setOpened(false);
  };

  const handleExitPreview = () => {
    setGreeting(initialGreeting);
    setPreviewing(false);
    setOpened(false);
  };

  const replyText = `Same to you ${senderDisplay}! Happy New Year 2027!`;
  const replyHref = `https://wa.me/918199077913?text=${encodeURIComponent(replyText)}`;

  return (
    <div className="relative min-h-[100dvh] w-full overflow-hidden bg-[#090A0F] text-[#F5F2EB] flex flex-col">
      {/* Looping celebratory background music + crowd Happy New Year cheer */}
      <audio ref={bgAudioRef} src={BG_MUSIC_SRC} loop autoPlay preload="auto" />
      <audio ref={cheerAudioRef} src={CHEER_SFX_SRC} preload="auto" />

      {/* Ambient backdrop photo */}
      <img
        src={IMAGES.heroFireworks}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="fixed inset-0 w-full h-full object-cover opacity-35 pointer-events-none select-none"
      />
      <div
        aria-hidden="true"
        className="fixed inset-0 bg-gradient-to-b from-[#090A0F]/65 via-[#090A0F]/45 to-[#090A0F]/90 pointer-events-none"
      />

      {/* Full-screen interactive loud firecrackers + twin confetti cannons */}
      <FirecrackerCanvas
        active={opened}
        salvoSignal={salvoSignal}
        confettiSignal={confettiSignal}
        soundEnabled={soundEnabled}
      />

      {/* Compact top bar */}
      <header className="relative z-20 h-14 px-5 sm:px-8 flex items-center justify-between gap-4 pointer-events-none shrink-0">
        <span className="font-display text-base sm:text-lg font-semibold tracking-tight text-[#F5F2EB] pointer-events-auto whitespace-nowrap">
          Year of 2027
        </span>

        <div className="flex items-center gap-2 pointer-events-auto">
          <button
            type="button"
            onClick={handleToggleSound}
            aria-label={soundEnabled ? 'Mute sound' : 'Turn sound on'}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#12141E]/80 border border-white/10 text-xs text-[#F5F2EB]/90 hover:border-[#E6C27A]/50 transition-colors min-h-[38px]"
          >
            {soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5 text-[#E6C27A]" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-[#9CA3AF]" />
            )}
            <span className="hidden sm:inline">{soundEnabled ? 'Sound On' : 'Sound Off'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShareOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#E6C27A] text-[#090A0F] text-xs font-semibold hover:bg-[#F2D8A0] transition-colors whitespace-nowrap min-h-[38px]"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Share</span>
          </button>
        </div>
      </header>

      {/* Preview return notice */}
      {previewing && (
        <div className="relative z-20 mx-auto mt-1 px-4 py-1.5 rounded-lg bg-[#181B27]/95 border border-[#E6C27A]/35 flex items-center gap-3 text-xs">
          <span className="text-[#F5F2EB]/90">
            Previewing for {greeting.to || 'recipient'}
          </span>
          <button
            type="button"
            onClick={handleExitPreview}
            className="inline-flex items-center gap-1 text-[#E6C27A] font-medium hover:text-[#F2D8A0]"
          >
            <X className="w-3.5 h-3.5" />
            <span>Exit</span>
          </button>
        </div>
      )}

      {/* Single centered viewport stage */}
      <main className="relative z-20 flex-1 flex flex-col items-center justify-center px-4 py-3 sm:py-4 pointer-events-none">
        {!opened ? (
          /* Sealed Surprise Envelope */
          <div className="pointer-events-auto w-full max-w-sm rounded-2xl overflow-hidden border border-[#E6C27A]/35 bg-[#12141E]/92 backdrop-blur-md shadow-2xl">
            <div className="relative aspect-[16/10] w-full overflow-hidden">
              <img
                src={IMAGES.waxEnvelope}
                alt="Sealed midnight envelope with gold wax stamp"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#12141E] via-transparent to-transparent"
              />
            </div>

            <div className="px-6 pb-6 pt-3 text-center space-y-4">
              <div className="space-y-1">
                <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#F5F2EB] text-balance">
                  {greeting.to ? `For ${greeting.to}` : 'Happy New Year 2027'}
                </h1>
                <p className="font-display text-base sm:text-lg font-semibold text-[#E6C27A]">
                  From {senderDisplay}
                </p>
              </div>

              <button
                type="button"
                onClick={handleOpenCard}
                className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-lg bg-[#E6C27A] text-[#090A0F] text-sm font-semibold hover:bg-[#F2D8A0] active:scale-[0.98] transition-all"
              >
                <MailOpen className="w-4 h-4" />
                <span>Open Card for Your Surprise</span>
              </button>
            </div>
          </div>
        ) : (
          /* Compact Opened Greeting Card */
          <div className="pointer-events-auto w-full max-w-md rounded-2xl border border-[#E6C27A]/35 bg-[#12141E]/82 backdrop-blur-md px-5 py-5 sm:px-6 sm:py-5 text-center space-y-3.5 shadow-2xl">
            <div className="space-y-0.5">
              <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#F5F2EB] text-balance leading-tight">
                {greeting.to ? `Happy New Year 2027, ${greeting.to}!` : 'Happy New Year 2027!'}
              </h1>
              <p className="font-display text-lg sm:text-xl font-semibold text-[#E6C27A]">
                From {senderDisplay}
              </p>
            </div>

            {/* Embedded celebratory reaction video */}
            <div className="mx-auto w-48 sm:w-52 aspect-[25/18] rounded-xl overflow-hidden border border-[#E6C27A]/35 bg-[#090A0F] shadow-lg">
              <video
                src={CELEBRATION_VIDEO_SRC}
                autoPlay
                loop
                muted
                playsInline
                preload="auto"
                className="w-full h-full object-cover object-center"
                aria-label="New Year celebration reaction sticker"
              />
            </div>

            {/* Typed wish message with no background image */}
            {greeting.msg ? (
              <p className="text-sm sm:text-base text-[#F5F2EB]/92 leading-relaxed">
                “{greeting.msg}”
              </p>
            ) : (
              <div className="space-y-0.5 text-[15px] sm:text-base leading-snug">
                {HINDI_POEM_LINES.map((line) => (
                  <p
                    key={line.text}
                    className={
                      line.accent
                        ? 'font-semibold text-[#F2D8A0]'
                        : 'text-[#F5F2EB]/92'
                    }
                  >
                    {line.text}
                  </p>
                ))}
              </div>
            )}

            {/* Compact 2x2 interactive buttons */}
            <div className="grid grid-cols-2 gap-2 pt-0.5">
              <button
                type="button"
                onClick={triggerSalvo}
                className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 rounded-lg bg-[#E6C27A] text-[#090A0F] text-xs sm:text-sm font-semibold hover:bg-[#F2D8A0] active:scale-[0.98] transition-all whitespace-nowrap"
              >
                <Flame className="w-4 h-4 shrink-0" />
                <span>Burst More</span>
              </button>

              <button
                type="button"
                onClick={triggerConfetti}
                className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 rounded-lg bg-[#F2D8A0] text-[#090A0F] text-xs sm:text-sm font-semibold hover:bg-[#E6C27A] active:scale-[0.98] transition-all whitespace-nowrap"
              >
                <PartyPopper className="w-4 h-4 shrink-0" />
                <span>Pop Confetti</span>
              </button>

              <button
                type="button"
                onClick={() => setScratchOpen(true)}
                className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 rounded-lg border border-[#E6C27A]/40 bg-[#090A0F]/60 text-[#F5F2EB] text-xs sm:text-sm font-medium hover:border-[#E6C27A] transition-colors whitespace-nowrap"
              >
                <Gift className="w-4 h-4 text-[#E6C27A] shrink-0" />
                <span>Scratch Gift</span>
              </button>

              <a
                href={replyHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 rounded-lg border border-[#E6C27A]/40 bg-[#090A0F]/60 text-[#F5F2EB] text-xs sm:text-sm font-medium hover:border-[#E6C27A] transition-colors whitespace-nowrap truncate"
              >
                <MessageCircle className="w-4 h-4 text-[#E6C27A] shrink-0" />
                <span className="truncate">Reply to {senderDisplay}</span>
              </a>
            </div>

            <button
              type="button"
              onClick={() => setShareOpen(true)}
              className="w-full inline-flex items-center justify-center gap-2 text-xs font-medium text-[#E6C27A] hover:text-[#F2D8A0] transition-colors pt-0.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Personalize & send on WhatsApp</span>
            </button>
          </div>
        )}

        {opened && (
          <p className="mt-2.5 text-xs text-[#F5F2EB]/65 select-none">
            Tap anywhere in the sky to burst loud crackers
          </p>
        )}
      </main>

      {/* Compact modals for scratch blessing & WhatsApp share */}
      <ScratchModal
        open={scratchOpen}
        customBlessing={greeting.blessing}
        senderName={senderDisplay}
        soundEnabled={soundEnabled}
        onClose={() => setScratchOpen(false)}
        onCelebrate={() => {
          triggerSalvo();
          triggerConfetti();
        }}
      />

      <ShareModal
        open={shareOpen}
        draft={draft}
        onChangeDraft={setDraft}
        onPreview={handlePreview}
        onClose={() => setShareOpen(false)}
      />
    </div>
  );
}
