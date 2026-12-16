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
  it('tints the envelope letter paper with the selected color', () => {
    const selectedColor = '#f4cb92';
    const { container, rerender } = render(
      <MessageCardRenderer card={{ ...defaultCard, cardColor: selectedColor }} mini />,
    );

    const paper = container.querySelector<HTMLElement>('[data-envelope-paper]');
    const selectedPaperColor = paper?.style.backgroundColor;
    expect(paper?.style.clipPath).toContain('polygon');

    rerender(<MessageCardRenderer card={{ ...defaultCard, cardColor: '#4f81d4' }} mini />);
    expect(paper?.style.backgroundColor).not.toBe(selectedPaperColor);
  });

  it('sizes the envelope letter from its message and keeps the selected font with a drawn flower accent', () => {
    const message = 'A little note, just for you.';
    const { container } = render(
      <MessageCardRenderer card={{ ...defaultCard, message, fontStyle: 'modern' }} />,
    );

    const paper = container.querySelector<HTMLElement>('[data-envelope-paper]');
    const letterContent = container.querySelector<HTMLElement>('[data-envelope-letter-content]');
    const messageText = container.querySelector('p.font-body.tracking-wide');
    const texture = paper?.querySelector<HTMLElement>('[data-paper-lines]');
    const flower = container.querySelector('[data-envelope-flower]');

    expect(paper?.style.height).toBe('');
    expect(paper?.style.backgroundImage).toBe('');
    expect(letterContent?.textContent).toContain(message);
    expect(letterContent?.className).toContain('text-left');
    expect(messageText).not.toBeNull();
    expect(texture).not.toBeNull();
    expect(flower).not.toBeNull();
    expect(flower?.tagName.toLowerCase()).toBe('svg');
    expect(flower?.getAttribute('class')).toContain('bottom-5');
    expect(container.textContent).not.toContain('🌸');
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
