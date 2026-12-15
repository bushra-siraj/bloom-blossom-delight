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
