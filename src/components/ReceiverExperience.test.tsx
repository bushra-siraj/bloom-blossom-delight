// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { ReceiverExperience } from './ReceiverExperience';
import { MessageCardRenderer } from './cards/MessageCardRenderer';
import { defaultCard } from '@/types/bloom';

const { stopPlayback } = vi.hoisted(() => ({ stopPlayback: vi.fn() }));

vi.mock('@/lib/sounds', () => ({
  playBloomChime: vi.fn(),
  playPaperUnfold: vi.fn(),
  startBloomMelody: () => ({ ready: Promise.resolve(true), stop: stopPlayback }),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('ReceiverExperience', () => {
  it('stops the melody when the page becomes hidden', () => {
    render(<ReceiverExperience card={defaultCard} onReset={vi.fn()} enableMelody />);

    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' });
    document.dispatchEvent(new Event('visibilitychange'));

    expect(stopPlayback).toHaveBeenCalledOnce();
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' });
  });
});

describe('MessageCardRenderer', () => {
  it.each(['bow', 'hearts', 'vines', 'sparkles'] as const)(
    'shows the selected %s decoration on envelope letters',
    decoration => {
      const { container } = render(
        <MessageCardRenderer card={{ ...defaultCard, cardStyle: 'envelope', decoration }} />,
      );
      const decorationElements = container.querySelectorAll<HTMLElement>(
        '[data-envelope-letter-content] [data-card-decoration]',
      );

      expect([...decorationElements].map(element => element.dataset.cardDecoration)).toEqual([decoration, decoration]);
      expect([...decorationElements].every(element => element.querySelector('svg'))).toBe(true);
    },
  );

  it('uses the selected card color and card style', () => {
    const selectedColor = '#f4cb92';
    const { container, rerender } = render(
      <MessageCardRenderer card={{ ...defaultCard, cardColor: selectedColor }} mini />,
    );

    const paper = container.querySelector<HTMLElement>('[data-envelope-paper]');
    const selectedPaperColor = paper?.style.backgroundColor;
    expect(paper?.style.clipPath).toContain('polygon');
    expect(container.querySelector('[data-card-style="envelope"]')).not.toBeNull();
    expect(selectedPaperColor).toBe('rgb(244, 203, 146)');

    rerender(<MessageCardRenderer card={{ ...defaultCard, cardStyle: 'polaroid', cardColor: '#4f81d4' }} mini />);
    expect(container.querySelector('[data-card-style="polaroid"]')).not.toBeNull();
    expect(container.querySelector('[data-envelope-paper]')).toBeNull();
  });

  it('keeps the decorated letter scrollable and adds subtle edge burns', () => {
    const message = 'A little note, just for you. '.repeat(40);
    const fontColor = '#c23a72';
    const cardColor = '#397ac8';
    const { container, rerender } = render(
      <MessageCardRenderer card={{ ...defaultCard, message, fontStyle: 'modern', fontColor, cardColor }} />,
    );

    const paper = container.querySelector<HTMLElement>('[data-envelope-paper]');
    const envelope = container.querySelector<HTMLElement>('[data-card-style="envelope"]');
    const frame = container.querySelector<HTMLElement>('[data-envelope-frame]');
    const letterScroll = container.querySelector<HTMLElement>('[data-envelope-scroll-container]');
    const letterContent = container.querySelector<HTMLElement>('[data-envelope-letter-content]');
    const messageText = container.querySelector('p.font-modern.tracking-wide');
    const texture = paper?.querySelector<HTMLElement>('[data-paper-lines]');
    const burn = paper?.querySelector<HTMLElement>('[data-paper-burn]');
    const flower = container.querySelector('[data-envelope-flower]');

    expect(paper?.style.height).toBe('');
    expect(paper?.style.maxHeight).toBe('min(40vh, 420px)');
    expect(paper?.style.backgroundColor).toBe('rgb(57, 122, 200)');
    expect(envelope?.firstElementChild?.hasAttribute('data-envelope-top-space')).toBe(true);
    expect(frame?.style.aspectRatio).toBe('1.58');
    expect(envelope?.lastElementChild?.hasAttribute('data-envelope-bottom-space')).toBe(true);
    expect(letterScroll?.className).toContain('overflow-y-auto');
    expect(letterScroll?.style.maxHeight).toBe('min(40vh, 420px)');
    expect(letterContent?.textContent).toContain(message);
    expect(letterContent?.className).toContain('text-left');
    expect(messageText).not.toBeNull();
    expect(messageText?.className).not.toContain('max-h-36');
    expect(letterContent?.querySelector('div svg')).not.toBeNull();
    expect(messageText?.getAttribute('style')).toContain('rgb(194, 58, 114)');
    expect(texture).not.toBeNull();
    expect(burn).not.toBeNull();
    expect(flower).not.toBeNull();
    expect(flower?.tagName.toLowerCase()).toBe('svg');
    expect(flower?.getAttribute('class')).toContain('bottom-5');
    expect(container.textContent).not.toContain('🌸');

    rerender(<MessageCardRenderer card={{ ...defaultCard, message, fontStyle: 'handwritten', fontColor, cardColor }} />);
    expect(container.querySelector('p.font-handwritten')).not.toBeNull();
  });

  it('uses the handwritten font on every card style and always shows the Polaroid sign-off', () => {
    const { container, rerender } = render(
      <MessageCardRenderer card={{ ...defaultCard, cardStyle: 'polaroid', fontStyle: 'handwritten', senderName: '' }} mini />,
    );

    expect(container.querySelector('[data-card-style="polaroid"] p.font-handwritten')).not.toBeNull();
    expect(container.textContent).toContain('with love ৻ꪆ');

    rerender(
      <MessageCardRenderer card={{ ...defaultCard, cardStyle: 'classic', fontStyle: 'handwritten' }} />,
    );
    expect(container.querySelector('[data-card-style="classic"] p.font-handwritten')).not.toBeNull();

    rerender(
      <MessageCardRenderer card={{ ...defaultCard, cardStyle: 'envelope', fontStyle: 'handwritten' }} mini />,
    );
    expect(container.querySelector('[data-card-style="envelope"] p.font-handwritten')).not.toBeNull();
  });

  it('shows the mark with a contrasting black or white outline', () => {
    const { container, rerender } = render(
      <MessageCardRenderer card={{ ...defaultCard, cardStyle: 'classic', cardColor: '#111111' }} mini />,
    );
    expect(container.textContent).toContain('ㅤꨄ︎');
    const marks = [...container.querySelectorAll('span')].filter(span => span.textContent === 'ㅤꨄ︎');
    expect(marks).toHaveLength(2);
    const getOutlineColors = () => [...container.querySelectorAll('span')]
      .filter(span => span.textContent === 'ㅤꨄ︎')
      .map(mark => mark.style.WebkitTextStroke);

    expect(getOutlineColors()).toEqual(['0.75px #fff', '0.75px #fff']);

    rerender(
      <MessageCardRenderer card={{ ...defaultCard, cardStyle: 'classic', cardColor: '#ffffff' }} mini />,
    );
    expect(getOutlineColors()).toEqual(['0.75px #000', '0.75px #000']);
  });
});
