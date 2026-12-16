import { motion, AnimatePresence } from 'framer-motion';
import { useId, useState } from 'react';
import { DecorationSVG } from '../DecorationSVG';
import type { BloomCard, CardStyle, FontStyle } from '@/types/bloom';

interface MessageCardRendererProps {
  card: BloomCard;
  mini?: boolean;
  expanded?: boolean;
}

export const MessageCardRenderer = ({ card, mini = false, expanded = false }: MessageCardRendererProps) => {
  switch (card.cardStyle) {
    case 'polaroid':
      return <PolaroidCard card={card} mini={mini} expanded={expanded} />;
    case 'envelope':
      return <EnvelopeCard card={card} mini={mini} expanded={expanded} />;
    case 'classic':
      return <ClassicCard card={card} mini={mini} expanded={expanded} />;
    default:
      return <ClassicCard card={card} mini={mini} expanded={expanded} />;
  }
};

/* ── Shared ── */
const fontClasses = (font: FontStyle) => {
  switch (font) {
    case 'romantic': return 'font-display italic';
    case 'handwritten': return 'font-handwritten';
    case 'modern': return 'font-modern font-semibold tracking-wide';
  }
};

const DecoRow = ({ card, size }: { card: BloomCard; size: number }) =>
  card.decoration !== 'none' ? (
    <div data-card-decoration={card.decoration} className="flex justify-center">
      <DecorationSVG decoration={card.decoration} size={size} animate={false} />
    </div>
  ) : null;

const hexLuminance = (color: string) => {
  if (!/^#[\da-f]{3}(?:[\da-f]{3})?$/i.test(color)) return null;
  const hex = color.length === 4
    ? color.slice(1).split('').map(channel => channel + channel).join('')
    : color.slice(1);
  const channels = [0, 2, 4].map(index => parseInt(hex.slice(index, index + 2), 16) / 255);
  const linear = channels.map(channel => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
  return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
};

const cardMarkOutline = (color: string) => {
  const luminance = hexLuminance(color);
  if (luminance === null) return '#fff';

  const blackContrast = (luminance + 0.05) / 0.05;
  const whiteContrast = 1.05 / (luminance + 0.05);
  return whiteContrast > blackContrast ? '#fff' : '#000';
};

const Msg = ({ card, mini, expanded = false, surfaceColor, letterStyle = false }: {
  card: BloomCard;
  mini: boolean;
  expanded?: boolean;
  surfaceColor?: string;
  letterStyle?: boolean;
}) => {
  const preferredColor = card.fontColor || 'hsl(0 0% 15%)';
  const surfaceLuminance = !letterStyle && surfaceColor ? hexLuminance(surfaceColor) : null;
  const textLuminance = hexLuminance(preferredColor);
  const contrast = surfaceLuminance !== null && textLuminance !== null
    ? (Math.max(surfaceLuminance, textLuminance) + 0.05) / (Math.min(surfaceLuminance, textLuminance) + 0.05)
    : Infinity;
  const contrastTextColor = contrast >= 4.5
    ? preferredColor
    : surfaceLuminance !== null
      ? surfaceLuminance < 0.18 ? '#fff8ef' : '#1a1a26'
      : preferredColor;
  const textColor = letterStyle ? preferredColor : contrastTextColor;
  const senderColor = card.fontColor ? textColor : 'hsl(0 0% 30%)';
  const selectedFontClass = fontClasses(card.fontStyle);

  return (
    <div className={letterStyle ? 'text-left space-y-3' : 'text-center space-y-1.5'}>
      <DecoRow card={card} size={mini ? 16 : 26} />
      <p
        className={`${letterStyle ? 'leading-[1.55]' : 'leading-relaxed'} ${selectedFontClass} ${mini ? 'text-[10px]' : letterStyle ? 'text-lg' : 'text-sm'} ${!mini && !expanded && !letterStyle ? 'max-h-36 overflow-y-auto' : ''} whitespace-pre-wrap break-words`}
        style={{
          color: textColor,
          textShadow: letterStyle ? 'none' : '0 1px 3px hsl(0 0% 100% / 0.5)',
        }}
      >
        {card.message || 'Your message...'}
      </p>
      {card.senderName && (
        <p
          className={`${selectedFontClass} ${mini ? 'text-[8px]' : letterStyle ? 'text-base' : 'text-xs'}`}
          style={{
            color: senderColor,
            textShadow: letterStyle ? 'none' : '0 1px 2px hsl(0 0% 100% / 0.4)',
          }}
        >
          — {card.senderName}
        </p>
      )}
      <DecoRow card={card} size={mini ? 12 : 18} />
    </div>
  );
};

/* ── 1. Polaroid Card ── */
const PolaroidCard = ({ card, mini, expanded = false }: { card: BloomCard; mini: boolean; expanded?: boolean }) => (
  <div
    data-card-style="polaroid"
    className="relative"
    style={{ transform: 'rotate(-2deg)' }}
  >
    <div
      className={`bg-foreground/95 shadow-2xl ${mini ? 'p-1.5 pb-4 max-w-[180px]' : 'p-3 pb-10 max-w-xs'}`}
      style={{ borderRadius: '2px' }}
    >
      <div
        className={`${mini ? 'h-16' : expanded ? 'min-h-[180px]' : 'h-45'} flex items-center justify-center ${expanded ? '' : 'overflow-hidden'}`}
        style={{ backgroundColor: `${card.cardColor}ee`, borderRadius: '1px' }}
      >
        <Msg card={{ ...card, fontStyle: card.fontStyle }} mini={mini} expanded={expanded} />
      </div>
      <div className={`text-center ${mini ? 'mt-1' : 'mt-2'}`}>
        <p className={`text-background/60 font-body ${mini ? 'text-[7px]' : 'text-[10px]'}`}>
          with love ৻ꪆ
        </p>
      </div>
    </div>
    <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-10 h-3 bg-foreground/15 rounded-sm rotate-1" />
  </div>
);

/* ── 2. Envelope Card ── */
const EnvelopeCard = ({ card, mini, expanded = false }: { card: BloomCard; mini: boolean; expanded?: boolean }) => {
  const [opened, setOpened] = useState(false);
  const gradientId = `envelope-${useId().replace(/:/g, '')}`;
  const paperColor = card.cardColor;

  return (
    <div
      data-card-style="envelope"
      className={`relative w-full ${mini ? 'max-w-[180px]' : 'max-w-xs'} ${!opened && !mini ? 'cursor-pointer' : ''}`}
      role={!mini ? 'button' : undefined}
      tabIndex={!mini ? 0 : undefined}
      aria-label={!mini ? (opened ? 'Envelope opened' : 'Open envelope') : undefined}
      aria-expanded={!mini ? opened : undefined}
      onClick={() => !mini && setOpened(true)}
      onKeyDown={event => {
        if (!mini && !opened && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault();
          setOpened(true);
        }
      }}
    >
      {/* Reserve space for the paper's maximum overhang around the fixed envelope frame. */}
      {!mini && (
        <div
          data-envelope-top-space
          aria-hidden="true"
          style={{ height: 'max(0px, calc(min(20vh, 210px) - 95px + 12px))' }}
        />
      )}
      <div
        data-envelope-frame
        className="relative w-full"
        style={{ aspectRatio: '1.58', minHeight: mini ? 108 : 190, perspective: '1000px' }}
      >
        <div
          className="absolute inset-0 overflow-hidden rounded-xl border border-white/15"
          style={{
            backgroundColor: paperColor,
            backgroundImage: 'linear-gradient(145deg, rgba(255,255,255,0.12), rgba(0,0,0,0.16))',
            boxShadow: '0 18px 38px hsl(0 0% 0% / 0.38), inset 0 1px 0 hsl(0 0% 100% / 0.24)',
          }}
        >
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_25%_10%,hsl(0_0%_100%_/_0.16),transparent_55%)]" />
        </div>

        <motion.div
          data-envelope-paper
          className="absolute z-[45] overflow-hidden border border-[#8b6a45]/25"
          style={{
            left: '5%',
            top: '50%',
            width: '90%',
            maxHeight: mini ? undefined : 'min(40vh, 420px)',
            backgroundColor: paperColor,
            clipPath: 'polygon(1% 2%, 5% 1%, 3% 6%, 2% 15%, 4% 24%, 2% 34%, 3% 45%, 1% 56%, 3% 67%, 2% 79%, 4% 90%, 2% 97%, 12% 98%, 22% 96%, 32% 100%, 43% 97%, 54% 100%, 65% 97%, 76% 99%, 87% 96%, 98% 98%, 97% 88%, 99% 77%, 97% 66%, 99% 55%, 97% 44%, 99% 33%, 97% 22%, 99% 12%, 96% 3%, 86% 2%, 75% 4%, 64% 1%, 53% 3%, 42% 1%, 31% 4%, 20% 1%, 10% 3%)',
            filter: 'drop-shadow(0 8px 10px hsl(24 35% 12% / 0.24))',
          }}
          initial={false}
          animate={{
            y: opened ? '-50%' : '-45%',
            opacity: opened ? 1 : 0,
            scale: opened ? 1 : 0.92,
          }}
          transition={{ duration: 0.65, delay: opened ? 0.18 : 0, ease: [0.22, 1, 0.36, 1] }}
        >
          <div
            className="relative box-border w-full overflow-y-auto px-5 py-5"
            data-envelope-scroll-container
            style={{
              minHeight: mini ? undefined : '160px',
              maxHeight: mini ? undefined : 'min(40vh, 420px)',
            }}
          >
            <div
              data-paper-lines
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundImage: 'repeating-linear-gradient(0deg, rgba(115, 81, 41, 0.07) 0 1px, transparent 1px 5px)',
                mixBlendMode: 'multiply',
                opacity: 0.7,
              }}
            />
            <div
              data-paper-burn
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundImage: [
                  'radial-gradient(ellipse at 0% 0%, rgba(70, 38, 20, 0.22), transparent 16%)',
                  'radial-gradient(ellipse at 100% 0%, rgba(70, 38, 20, 0.18), transparent 15%)',
                  'radial-gradient(ellipse at 0% 100%, rgba(70, 38, 20, 0.2), transparent 17%)',
                  'radial-gradient(ellipse at 100% 100%, rgba(70, 38, 20, 0.22), transparent 16%)',
                  'linear-gradient(90deg, rgba(70, 38, 20, 0.08), transparent 7%, transparent 93%, rgba(70, 38, 20, 0.08))',
                  'linear-gradient(0deg, rgba(70, 38, 20, 0.08), transparent 5%, transparent 95%, rgba(70, 38, 20, 0.08))',
                ].join(', '),
                mixBlendMode: 'multiply',
              }}
            />
            <div data-envelope-letter-content className="relative pt-3 pr-9 pb-9 text-left">
              <Msg card={card} mini={mini} expanded={expanded} surfaceColor={paperColor} letterStyle />
            </div>
            <svg
              data-envelope-flower
              className="pointer-events-none absolute bottom-5 right-5 z-10 h-10 w-8 opacity-55"
              viewBox="0 0 40 56"
              fill="none"
              stroke="#60452f"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path d="M20 52V27M20 42c-7-8-12-5-11-1 1 4 6 5 11 1Zm0 4c7-8 12-5 11-1-1 4-6 5-11 1Z" />
              <path d="M20 9c-2-5-8-3-7 1-5-2-8 4-4 7-3 4 1 9 6 7 1 5 8 5 10 0 5 2 9-3 6-7 4-4 0-9-5-8-1-5-7-5-8 0Z" />
              <circle cx="20" cy="17" r="2" fill="#60452f" stroke="none" />
            </svg>
          </div>
        </motion.div>

        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 z-20 h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`${gradientId}-fold`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fff" stopOpacity=".2" />
              <stop offset="100%" stopColor="#000" stopOpacity=".12" />
            </linearGradient>
          </defs>
          <polygon points="0,0 50,53 0,100" fill={`url(#${gradientId}-fold)`} />
          <polygon points="100,0 50,53 100,100" fill={`url(#${gradientId}-fold)`} />
          <polygon points="0,100 50,53 100,100" fill="#000" fillOpacity=".1" />
          <path d="M0 0 50 53 100 0 M0 100 50 53 100 100" fill="none" stroke="#fff" strokeOpacity=".3" strokeWidth=".7" />
        </svg>

        <motion.svg
          viewBox="0 0 100 56"
          preserveAspectRatio="none"
          className="absolute left-0 top-0 z-30 h-[56%] w-full origin-top drop-shadow-md"
          initial={false}
          animate={{ rotateX: opened ? 180 : 0 }}
          transition={{ duration: 0.62, ease: [0.4, 0, 0.2, 1] }}
          style={{ backfaceVisibility: 'hidden' }}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`${gradientId}-flap`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={card.cardColor} />
              <stop offset="100%" stopColor="#000" stopOpacity=".2" />
            </linearGradient>
          </defs>
          <polygon points="0,0 100,0 50,56" fill={`url(#${gradientId}-flap)`} />
          <path d="M1 1 50 55 99 1" fill="none" stroke="#fff" strokeOpacity=".3" strokeWidth=".8" />
        </motion.svg>

        {!mini && (
          <motion.div
            className="absolute inset-0 z-40 grid place-items-center"
            animate={{ opacity: opened ? 0 : 1 }}
            transition={{ duration: 0.2 }}
            aria-hidden="true"
          >
            <div
              className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#f1d18a] shadow-[0_3px_8px_hsl(0_0%_0%_/_0.4)]"
              style={{
                background: 'radial-gradient(circle at 34% 28%, #f6a0a3 0%, #d5687c 48%, #9f3f5b 100%)',
                boxShadow: '0 2px 6px hsl(0 0% 0% / 0.45), inset 0 1px 2px hsl(0 0% 100% / 0.5)',
              }}
            >
              <span className="font-display text-base leading-none text-[#ffe3b0] drop-shadow">✿</span>
            </div>
          </motion.div>
        )}

        {!opened && !mini && (
          <div className="pointer-events-none absolute bottom-2 left-0 right-0 z-40 text-center font-body text-[9px] text-white/65">
            tap to open
          </div>
        )}
      </div>
      {!mini && (
        <div
          data-envelope-bottom-space
          aria-hidden="true"
          style={{ height: 'max(0px, calc(min(22vh, 231px) - 95px))' }}
        />
      )}
    </div>
  );
};

/* ── 4. Classic Greeting Card ── */
const ClassicCard = ({ card, mini, expanded = false }: { card: BloomCard; mini: boolean; expanded?: boolean }) => {
  const [isOpen, setIsOpen] = useState(!mini);

  return (
    <div
      data-card-style="classic"
      className={`relative ${mini ? 'max-w-[180px]' : 'max-w-xs w-full'} cursor-pointer`}
      style={{ perspective: '800px' }}
      onClick={() => !isOpen && setIsOpen(true)}
    >
      <div
        className={`relative border border-foreground/10 ${mini ? 'rounded-lg p-2' : 'rounded-xl p-5'}`}
        style={{ backgroundColor: `${card.cardColor}dd`, minHeight: mini ? '80px' : '140px' }}
      >
        <span
          aria-hidden="true"
          className={`absolute right-2 top-2 text-primary/70 leading-none ${mini ? 'text-[9px]' : 'text-sm'}`}
          style={{ WebkitTextStroke: `0.75px ${cardMarkOutline(card.cardColor)}` }}
        >
          ㅤꨄ︎
        </span>
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.4 }}
            >
              <Msg card={card} mini={mini} expanded={expanded} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <motion.div
        className={`absolute inset-0 border border-foreground/10 origin-left ${mini ? 'rounded-lg' : 'rounded-xl'}`}
        style={{ backgroundColor: `${card.cardColor}ee`, backfaceVisibility: 'hidden' }}
        initial={false}
        animate={{ rotateY: isOpen ? -170 : 0 }}
        transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1] }}
      >
        <span
          aria-hidden="true"
          className={`absolute right-2 top-2 text-primary/70 leading-none ${mini ? 'text-[9px]' : 'text-sm'}`}
          style={{ WebkitTextStroke: `0.75px ${cardMarkOutline(card.cardColor)}` }}
        >
          ㅤꨄ︎
        </span>
        <div className="flex flex-col items-center justify-center h-full gap-1.5">
          <DecoRow card={card} size={mini ? 20 : 32} />
          <p className={`font-display italic text-foreground/50 ${mini ? 'text-[9px]' : 'text-xs'}`}>
            for you ♡
          </p>
          {!isOpen && (
            <p className={`text-foreground/25 font-body ${mini ? 'text-[7px]' : 'text-[9px]'} mt-1`}>
              tap to open
            </p>
          )}
        </div>
      </motion.div>
    </div>
  );
};

/* ── Preview thumbnails for creator step ── */
export const CardStylePreview = ({ style, selected, onClick }: {
  style: CardStyle; selected: boolean; onClick: () => void;
}) => {
  const labels: Record<CardStyle, string> = {
    polaroid: 'Polaroid',
    envelope: 'Envelope',
    classic: 'Classic',
  };

  const previews: Record<CardStyle, React.ReactNode> = {
    polaroid: (
      <div className="h-16 flex items-center justify-center" style={{ transform: 'rotate(-2deg)' }}>
        <div className="bg-foreground/90 p-1 pb-3 w-14 rounded-[1px] shadow-md">
          <div className="bg-primary/15 h-7 rounded-[1px]" />
        </div>
      </div>
    ),
    envelope: (
      <div className="h-16 flex items-center justify-center">
        <div className="relative h-10 w-16 overflow-hidden rounded-sm shadow-md" style={{ background: 'linear-gradient(145deg, #a54f68, #6d2d49)' }}>
          <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
            <polygon points="0,0 50,53 0,100" fill="#f4b9a2" fillOpacity=".18" />
            <polygon points="100,0 50,53 100,100" fill="#3b1830" fillOpacity=".16" />
            <polygon points="0,100 50,53 100,100" fill="#54213f" fillOpacity=".22" />
            <path d="M0 0 50 53 100 0 M0 100 50 53 100 100" fill="none" stroke="#f8c5ac" strokeOpacity=".55" strokeWidth="2" />
          </svg>
          <svg viewBox="0 0 100 56" className="absolute left-0 top-0 h-[56%] w-full drop-shadow-sm">
            <polygon points="0,0 100,0 50,56" fill="#a94f68" />
            <path d="M1 1 50 55 99 1" fill="none" stroke="#f4c3ac" strokeOpacity=".55" strokeWidth="2" />
          </svg>
          <div className="absolute inset-0 z-10 grid place-items-center">
            <div className="h-3 w-3 rounded-full border border-[#f1d18a] bg-[#d5687c] shadow-sm" />
          </div>
        </div>
      </div>
    ),
    classic: (
      <div className="h-16 flex items-center justify-center" style={{ perspective: '200px' }}>
        <div className="relative w-14 h-10">
          <div className="absolute inset-0 bg-card border border-foreground/10 rounded-md" />
          <div className="absolute inset-0 bg-card border border-foreground/10 rounded-md origin-left"
            style={{ transform: 'rotateY(-30deg)', backfaceVisibility: 'hidden' }}>
            <span aria-hidden="true" className="absolute right-1 top-1 text-primary/70 text-[5px] leading-none">ㅤꨄ︎</span>
            <div className="flex items-center justify-center h-full">
              <span className="text-foreground/25 text-[7px]">♡</span>
            </div>
          </div>
        </div>
      </div>
    ),
  };

  return (
    <button
      onClick={onClick}
      className={`glass-card p-3 text-center text-sm font-body transition-all duration-300 hover:scale-[1.02] ${
        selected
          ? 'ring-2 ring-primary/60 shadow-[0_0_20px_hsl(330_60%_65%/0.2)]'
          : 'hover:ring-1 hover:ring-foreground/10'
      }`}
    >
      {previews[style]}
      <span className="text-[10px] text-foreground/60 mt-1 block">{labels[style]}</span>
    </button>
  );
};
