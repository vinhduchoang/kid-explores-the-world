import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { BilingualText } from './BilingualText';

const SIZES = ['hero', 'title', 'body', 'caption', 'word'] as const;

const sample = { display: 'Tap to play', mother: 'Chạm để chơi' };

describe('BilingualText', () => {
  it('renders the display line before the mother line in one wrapper', () => {
    render(<BilingualText text={sample} />);

    const display = screen.getByTestId('bilingual-display');
    const mother = screen.getByTestId('bilingual-mother');
    const wrapper = display.parentElement;

    expect(wrapper).toBe(mother.parentElement);
    expect(wrapper?.children[0]).toBe(display);
    expect(wrapper?.children[1]).toBe(mother);
    expect(
      display.compareDocumentPosition(mother) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('marks each line with its stable display or mother class', () => {
    render(<BilingualText text={sample} />);

    expect(screen.getByTestId('bilingual-display')).toHaveClass('bilingual__display');
    expect(screen.getByTestId('bilingual-mother')).toHaveClass('bilingual__mother');
    expect(screen.getByTestId('bilingual-display').parentElement).toHaveClass(
      'bilingual',
      'bilingual--body',
    );
  });

  it.each(SIZES)('maps the %s size to its own wrapper class', (size) => {
    render(<BilingualText text={sample} size={size} />);

    expect(screen.getByTestId('bilingual-display').parentElement).toHaveClass(
      `bilingual--${size}`,
    );
  });

  it('keeps both language lines visible when a voice is missing', () => {
    // A missing voice is a narration concern (BR-12, CK-13): the renderer has
    // no voice awareness and must never hide the mother line.
    render(<BilingualText text={sample} />);

    expect(screen.getByTestId('bilingual-display')).toHaveTextContent('Tap to play');
    expect(screen.getByTestId('bilingual-mother')).toHaveTextContent('Chạm để chơi');
  });

  it('renders the requested element and merges a caller class', () => {
    render(<BilingualText as="h1" className="splash-title" text={sample} />);

    const heading = screen.getByRole('heading', { level: 1 });

    expect(heading).toHaveClass('bilingual', 'bilingual--body', 'splash-title');
  });
});

const globalCss = readFileSync(join(process.cwd(), 'src', 'styles', 'global.css'), 'utf8');

/** Returns the declaration body of a single CSS rule. */
const cssBlock = (selector: string): string => {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = new RegExp(`${escaped}\\s*\\{([^}]*)\\}`).exec(globalCss);

  if (!match) {
    throw new Error(`global.css is missing the ${selector} block`);
  }
  return match[1];
};

/** Reads a `--token: 12px` declaration from a CSS block. */
const pixelToken = (block: string, token: string): number => {
  const match = new RegExp(`--${token}:\\s*(\\d+(?:\\.\\d+)?)px`).exec(block);

  if (!match) {
    throw new Error(`global.css is missing --${token}`);
  }
  return Number(match[1]);
};

describe('bilingual typography tokens', () => {
  it.each(SIZES)(
    'keeps the display size strictly larger than the mother size for %s',
    (size) => {
      const block = cssBlock(`.bilingual--${size}`);

      expect(pixelToken(block, 'bilingual-display-size')).toBeGreaterThan(
        pixelToken(block, 'bilingual-mother-size'),
      );
    },
  );

  it('gives every size variant its own display and mother font size', () => {
    const displaySizes = SIZES.map((size) =>
      pixelToken(cssBlock(`.bilingual--${size}`), 'bilingual-display-size'),
    );
    const motherSizes = SIZES.map((size) =>
      pixelToken(cssBlock(`.bilingual--${size}`), 'bilingual-mother-size'),
    );

    expect(new Set(displaySizes).size).toBe(SIZES.length);
    expect(new Set(motherSizes).size).toBe(SIZES.length);
  });
});

describe('global kid-safe tokens', () => {
  it('sets the 96 px touch-target minimum', () => {
    expect(globalCss).toMatch(/--touch-target-min:\s*96px/);
  });

  it('disables double-tap zoom and text selection', () => {
    expect(globalCss).toMatch(/touch-action:\s*manipulation/);
    expect(globalCss).toMatch(/-webkit-user-select:\s*none/);
    expect(globalCss).toMatch(/user-select:\s*none/);
  });

  it('honours reduced-motion preferences', () => {
    expect(globalCss).toMatch(/@media\s*\(prefers-reduced-motion:\s*reduce\)/);
  });

  it('keeps fonts local with no webfont or remote stylesheet', () => {
    expect(globalCss).not.toMatch(/@font-face/);
    expect(globalCss).not.toMatch(/@import\s+url\(\s*['"]?https?:/);
    expect(globalCss).not.toMatch(/url\(\s*['"]?https?:/);
  });

  it('provides the landscape letterbox background token', () => {
    expect(globalCss).toMatch(/--letterbox-bg:\s*#[0-9a-f]{6}/i);
  });
});