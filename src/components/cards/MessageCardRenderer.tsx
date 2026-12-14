import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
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
    case 'handwritten': return 'font-body';
    case 'modern': return 'font-body font-semibold tracking-wide';
  }
};

const DecoRow = ({ card, size }: { card: BloomCard; size: number }) =>
  card.decoration !== 'none' ? (
    <div className="flex justify-center">
      <DecorationSVG decoration={card.decoration} size={size} animate={false} />
    </div>
  ) : null;

const Msg = ({ card, mini, expanded = false }: { card: BloomCard; mini: boolean; expanded?: boolean }) => {
  const textColor = card.fontColor || 'hsl(0 0% 15%)';
  const senderColor = card.fontColor
    ? card.fontColor
    : 'hsl(0 0% 30%)';

  return (
    <div className="text-center space-y-1.5">
      <DecoRow card={card} size={mini ? 16 : 26} />
      <p
        className={`leading-relaxed ${mini ? 'text-[10px]' : 'text-sm'} ${fontClasses(card.fontStyle)} ${!mini && !expanded ? 'max-h-36 overflow-y-auto' : ''} whitespace-pre-wrap break-words`}
        style={{
          color: textColor,
          textShadow: '0 1px 3px hsl(0 0% 100% / 0.5)',
        }}
      >
        {card.message || 'Your message...'}
      </p>
      {card.senderName && (
        <p
          className={`font-body ${mini ? 'text-[8px]' : 'text-xs'}`}
          style={{
            color: senderColor,
            textShadow: '0 1px 2px hsl(0 0% 100% / 0.4)',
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
        {card.senderName && (
          <p className={`text-background/60 font-body ${mini ? 'text-[7px]' : 'text-[10px]'}`}>
            with love ♡
          </p>
        )}
      </div>
    </div>
    <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-10 h-3 bg-foreground/15 rounded-sm rotate-1" />
  </div>
);

/* ── 2. Envelope Card ── */
const EnvelopeCard = ({ card, mini, expanded = false }: { card: BloomCard; mini: boolean; expanded?: boolean }) => {
  const [opened, setOpened] = useState(false);

  return (
    <div
      className={`relative ${mini ? 'max-w-[180px]' : 'max-w-xs w-full'} ${!opened && !mini ? 'cursor-pointer' : ''}`}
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
      <div
        className={`relative overflow-hidden border border-foreground/15 shadow-lg ${mini ? 'rounded-md' : 'rounded-lg'}`}
        style={{
          backgroundColor: `${card.cardColor}dd`,
          minHeight: mini ? 96 : opened ? 200 : 150,
          transition: 'min-height 0.4s ease',
        }}
      >
        <motion.div
          className={`absolute inset-x-2 z-10 border border-foreground/10 shadow-md ${mini ? 'top-1 p-2' : 'top-2 p-4'}`}
          style={{ backgroundColor: '#fff8ef' }}
          initial={false}
          animate={{ y: opened ? 0 : mini ? 22 : 42, opacity: opened ? 1 : 0 }}
          transition={{ duration: 0.45, delay: opened ? 0.25 : 0 }}
        >
          <Msg card={card} mini={mini} expanded={expanded} />
        </motion.div>

        <motion.svg
          viewBox="0 0 100 40"
          preserveAspectRatio="none"
          className="absolute top-0 left-0 right-0 z-30 h-[42%] w-full origin-top drop-shadow-sm"
          initial={false}
          animate={{ rotateX: opened ? 180 : 0 }}
          transition={{ duration: 0.6 }}
          style={{ backgroundColor: `${card.cardColor}bb`, backfaceVisibility: 'hidden' }}
        >
          <polygon points="0,0 50,40 100,0" fill="hsl(var(--foreground) / 0.08)" />
        </motion.svg>

        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className={`absolute inset-0 z-20 h-full w-full transition-opacity duration-300 ${opened ? 'opacity-0' : 'opacity-100'}`}
        >
          <polygon points="0,0 50,55 0,100" fill="hsl(var(--foreground) / 0.06)" />
          <polygon points="100,0 50,55 100,100" fill="hsl(var(--foreground) / 0.06)" />
          <polygon points="0,100 50,55 100,100" fill="hsl(var(--foreground) / 0.12)" />
          <path d="M0 0 50 55 100 0 M0 100 50 55 100 100" fill="none" stroke="hsl(var(--foreground) / 0.12)" strokeWidth="1" />
        </svg>

        {!opened && (
          <div className={`absolute z-40 left-1/2 -translate-x-1/2 rounded-full bg-primary/80 text-background shadow ${mini ? 'top-7 px-1 text-[6px]' : 'top-[30%] px-2 py-1 text-[9px]'}`}>
            ♡
          </div>
        )}

        <motion.div
          className={`absolute bottom-1 left-0 right-0 z-40 text-center font-body text-foreground/45 ${mini ? 'text-[6px]' : 'text-[9px]'}`}
          animate={{ opacity: opened ? 0 : 1 }}
        >
          tap to open
        </motion.div>
      </div>
    </div>
  );
};

/* ── 4. Classic Greeting Card ── */
const ClassicCard = ({ card, mini, expanded = false }: { card: BloomCard; mini: boolean; expanded?: boolean }) => {
  const [isOpen, setIsOpen] = useState(!mini);

  return (
    <div
      className={`relative ${mini ? 'max-w-[180px]' : 'max-w-xs w-full'} cursor-pointer`}
      style={{ perspective: '800px' }}
      onClick={() => !isOpen && setIsOpen(true)}
    >
      <div
        className={`border border-foreground/10 ${mini ? 'rounded-lg p-2' : 'rounded-xl p-5'}`}
        style={{ backgroundColor: `${card.cardColor}dd`, minHeight: mini ? '80px' : '140px' }}
      >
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
        <div className="bg-card border border-foreground/10 w-16 h-10 rounded-md relative overflow-hidden">
          <svg viewBox="0 0 100 50" className="absolute inset-0 w-full h-full">
            <polygon points="0,0 50,30 100,0" fill="currentColor" className="text-foreground/5" />
          </svg>
          <div className="absolute bottom-1 left-1 right-1 h-3 bg-foreground/5 rounded-sm" />
        </div>
      </div>
    ),
    classic: (
      <div className="h-16 flex items-center justify-center" style={{ perspective: '200px' }}>
        <div className="relative w-14 h-10">
          <div className="absolute inset-0 bg-card border border-foreground/10 rounded-md" />
          <div className="absolute inset-0 bg-card border border-foreground/10 rounded-md origin-left"
            style={{ transform: 'rotateY(-30deg)', backfaceVisibility: 'hidden' }}>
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
