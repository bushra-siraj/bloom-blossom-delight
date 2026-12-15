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
