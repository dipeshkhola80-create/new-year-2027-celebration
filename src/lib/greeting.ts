export interface GreetingParams {
  to: string;
  from: string;
  msg: string;
  blessing: string;
  isPersonalized: boolean;
}

export const IMAGES = {
  heroFireworks: '/src/assets/images/hero_midnight_fireworks_1798693252387.jpg',
  familyToast: '/src/assets/images/card_family_toast_1798693253554.jpg',
  skyLanterns: '/src/assets/images/card_sky_lanterns_1798693252222.jpg',
  waxEnvelope: '/src/assets/images/card_wax_envelope_1798693253673.jpg',
} as const;

export const DEFAULT_MESSAGE =
  'सुनो 🥳 ऊपर से गिरा बम... 💣 2026 हुआ खत्म! 😆 नीचे से निकला आलू... 🥔 2027 चालू! 🤣 Happy New Year 2027!';

export const MESSAGE_TEMPLATES = [
  {
    id: 'family',
    label: 'Warm Family',
    message:
      'Thank you for being our home in every season of 2026. Wishing all of us good health, unhurried Sundays, loud laughter at dinner, and a peaceful, bright 2027.',
    blessing: 'May our home stay full of health, warmth, and second helpings all year long.',
  },
  {
    id: 'friends',
    label: 'Close Friends',
    message:
      'Here is to late-night plans, spontaneous coffee runs, and friendships that made 2026 genuinely unforgettable. Let us make 2027 even bolder together.',
    blessing: 'Your next favorite memory is closer than you think—say yes to the weekend trip.',
  },
  {
    id: 'sweet',
    label: 'Short & Sweet',
    message:
      'Sending you the warmest hug for the New Year. Hoping 2027 brings kind surprises, good news, and deep calm to your days.',
    blessing: 'A quiet door you stopped knocking on will open right on time in 2027.',
  },
  {
    id: 'grateful',
    label: 'Grateful Heart',
    message:
      'I am truly grateful to have you in my corner as we step into 2027. Wishing you renewed energy, bright mornings, and everything you worked quietly for.',
    blessing: 'Patience planted in 2026 is ready to bloom steadily across 2027.',
  },
] as const;

export const SCRATCH_BLESSINGS: { title: string; line: string }[] = [
  {
    title: 'Steady Joy',
    line: 'May 2027 bring you unhurried mornings, good health, and the kind of laughter that makes your cheeks ache.',
  },
  {
    title: 'Warm Gatherings',
    line: 'This year, may your table stay full of people who feel like home and stories worth retelling.',
  },
  {
    title: 'Open Roads',
    line: 'A journey you have been putting off for years will finally line up effortlessly in 2027.',
  },
  {
    title: 'Quiet Strength',
    line: 'Everything you handled gently and patiently in 2026 turns into peace and clarity in the months ahead.',
  },
  {
    title: 'Bright News',
    line: 'An unexpected message early this year will give you a very good reason to celebrate with your favorite people.',
  },
  {
    title: 'Full Hearts',
    line: 'May small kindnesses find their way back to you tenfold, right when you need them most.',
  },
  {
    title: 'New Chapters',
    line: 'You are stepping into 2027 lighter, wiser, and ready for something genuinely wonderful to begin.',
  },
  {
    title: 'Peaceful Nights',
    line: 'May your worries grow smaller, your rest grow deeper, and your mornings greet you with fresh hope.',
  },
];

export const LANTERN_PROMPTS = [
  'Good health',
  'More laughs',
  'Safe travels',
  'Peace at home',
  'Big dreams',
  'Warm dinners',
];

function sanitizeParam(raw: string | null, maxLen: number): string {
  if (!raw) return '';
  return raw.replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

export function parseGreetingFromUrl(search?: string): GreetingParams {
  const qs = typeof search === 'string' ? search : typeof window !== 'undefined' ? window.location.search : '';
  const params = new URLSearchParams(qs);
  const to = sanitizeParam(params.get('to'), 60);
  const from = sanitizeParam(params.get('from'), 60);
  const msg = sanitizeParam(params.get('msg'), 320);
  const blessing = sanitizeParam(params.get('blessing'), 180);

  return {
    to,
    from,
    msg,
    blessing,
    isPersonalized: Boolean(to || from || msg || blessing),
  };
}

export function buildShareUrl(draft: { to: string; from: string; msg: string; blessing: string }): string {
  const base =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : 'https://year-of-2027.app/';
  const params = new URLSearchParams();
  const to = sanitizeParam(draft.to, 60);
  const from = sanitizeParam(draft.from, 60);
  const msg = sanitizeParam(draft.msg, 320);
  const blessing = sanitizeParam(draft.blessing, 180);

  if (to) params.set('to', to);
  if (from) params.set('from', from);
  if (msg) params.set('msg', msg);
  if (blessing) params.set('blessing', blessing);

  const query = params.toString();
  return query ? `${base}?${query}` : base;
}

export function buildWhatsAppText(draft: { to: string; from: string; msg: string; blessing: string }): string {
  const url = buildShareUrl(draft);
  const greeting = draft.to.trim() ? `Happy New Year 2027, ${draft.to.trim()}!` : 'Happy New Year 2027!';
  const signOff = draft.from.trim() ? `\n\nWith love,\n${draft.from.trim()}` : '';
  const body = draft.msg.trim()
    ? `\n\n${draft.msg.trim()}`
    : `\n\n${DEFAULT_MESSAGE}`;

  return `${greeting}${body}${signOff}\n\nOpen your interactive card:\n${url}`;
}

export function buildWhatsAppHref(draft: { to: string; from: string; msg: string; blessing: string }): string {
  return `https://wa.me/?text=${encodeURIComponent(buildWhatsAppText(draft))}`;
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function downloadKeepsakeCard(draft: { to: string; from: string; msg: string; blessing: string }): void {
  const width = 1080;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, '#090A0F');
  grad.addColorStop(0.5, '#121521');
  grad.addColorStop(1, '#090A0F');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Subtle ambient radial glow
  const glow = ctx.createRadialGradient(width / 2, 340, 40, width / 2, 340, 480);
  glow.addColorStop(0, 'rgba(230, 194, 122, 0.16)');
  glow.addColorStop(1, 'rgba(230, 194, 122, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Delicate double gold frame
  ctx.strokeStyle = 'rgba(230, 194, 122, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(56, 56, width - 112, height - 112);

  ctx.strokeStyle = 'rgba(230, 194, 122, 0.16)';
  ctx.lineWidth = 1;
  ctx.strokeRect(72, 72, width - 144, height - 144);

  // Header line
  ctx.fillStyle = '#E6C27A';
  ctx.textAlign = 'center';
  ctx.font = '500 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('A NEW YEAR KEEPSAKE', width / 2, 180);

  // Giant 2027 display numeral
  ctx.fillStyle = '#F5F2EB';
  ctx.font = '600 184px "Fraunces", Georgia, serif';
  ctx.fillText('2027', width / 2, 390);

  // Thin ornamental divider
  ctx.strokeStyle = 'rgba(230, 194, 122, 0.5)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 90, 448);
  ctx.lineTo(width / 2 + 90, 448);
  ctx.stroke();

  // Recipient heading
  const recipientLine = draft.to.trim() ? `Dear ${draft.to.trim()},` : 'Dear Family & Friends,';
  ctx.fillStyle = '#E6C27A';
  ctx.font = '500 42px "Fraunces", Georgia, serif';
  ctx.fillText(recipientLine, width / 2, 540);

  // Main message
  const messageText = draft.msg.trim() || DEFAULT_MESSAGE;
  ctx.fillStyle = '#F5F2EB';
  ctx.font = '400 32px "Plus Jakarta Sans", system-ui, sans-serif';
  const lines = wrapCanvasText(ctx, messageText, 780).slice(0, 7);
  let y = 635;
  for (const line of lines) {
    ctx.fillText(line, width / 2, y);
    y += 52;
  }

  // Blessing footer quote
  if (draft.blessing.trim()) {
    ctx.fillStyle = 'rgba(245, 242, 235, 0.72)';
    ctx.font = 'italic 26px "Fraunces", Georgia, serif';
    const bLines = wrapCanvasText(ctx, `"${draft.blessing.trim()}"`, 720).slice(0, 3);
    let by = Math.max(y + 70, 990);
    for (const line of bLines) {
      ctx.fillText(line, width / 2, by);
      by += 40;
    }
  }

  // Sign-off
  const signOff = draft.from.trim() ? `Warmly, ${draft.from.trim()}` : 'Wishing you a joyful year ahead';
  ctx.fillStyle = '#E6C27A';
  ctx.font = '500 30px "Fraunces", Georgia, serif';
  ctx.fillText(signOff, width / 2, 1185);

  ctx.fillStyle = 'rgba(156, 163, 175, 0.75)';
  ctx.font = '400 20px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('January 1, 2027', width / 2, 1235);

  const link = document.createElement('a');
  const safeName = (draft.to.trim() || 'family-friends').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  link.download = `happy-new-year-2027-${safeName}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
