import { useEffect, useState, type CSSProperties, type JSX } from 'react';

import './guide.css';

import type { GuidePrompt, TargetRect } from '../contract';
import { resolveRect } from '../contract';
import { BilingualText } from '../content/BilingualText';
import { layoutCelebrationPieces } from './celebration';
import { useGuideOverlay, type GuideTarget } from './GuideProvider';
import { useNarration } from './NarrationProvider';
import { ReplayBubble } from './ReplayBubble';

/**
 * The DOM guide layer drawn above the game canvas (BR-8, CK-14, CK-34).
 *
 * The layer itself is pointer-transparent, so drags and taps reach the game;
 * only the bubble, the replay control, and the word card (rendered by the guide
 * provider) accept input. The pulse and ghost hand are always cues, never hit
 * areas. Every effect degrades to nothing when the target has no usable rect.
 */

/** True when a rect has area; an unresolved target hides the cue entirely. */
const isVisibleRect = (rect: TargetRect | null): rect is TargetRect =>
  rect !== null && rect.width > 0 && rect.height > 0;

/** Value equality, so a resize handler does not re-render on an unchanged rect. */
const sameRect = (first: TargetRect, second: TargetRect): boolean =>
  first.x === second.x &&
  first.y === second.y &&
  first.width === second.width &&
  first.height === second.height;

/**
 * Resolves a moving target and refreshes it on window resize.
 *
 * `key` re-resolves the target whenever a new escalation arrives, because the
 * game may have moved the object without a resize.
 */
const useResolvedRect = (target: GuideTarget | undefined, key: number): TargetRect | null => {
  const [rect, setRect] = useState<TargetRect | null>(null);

  useEffect(() => {
    if (target === undefined) {
      setRect(null);
      return;
    }
    const update = (): void => {
      const next = resolveRect(target);
      setRect((previous) => (previous !== null && sameRect(previous, next) ? previous : next));
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [target, key]);

  return rect;
};

/** The centre point of a rect, used to place the ghost hand. */
const centerOf = (rect: TargetRect): { x: number; y: number } => ({
  x: rect.x + rect.width / 2,
  y: rect.y + rect.height / 2,
});

/** A pulse ring around the target, remounted per escalation to restart its animation. */
const PulseRing = ({ target, pulseKey }: { target: GuideTarget; pulseKey: number }): JSX.Element | null => {
  const rect = useResolvedRect(target, pulseKey);
  if (!isVisibleRect(rect)) {
    return null;
  }
  return (
    <div
      className="guide-pulse"
      data-testid="guide-pulse"
      style={{ left: rect.x, top: rect.y, width: rect.width, height: rect.height }}
    />
  );
};

/** The ghost hand: a drag to `dragTo`, a press-and-wait for hold, or a tap. */
const GhostHand = ({
  target,
  dragTo,
  action,
  ghostKey,
}: {
  target: GuideTarget;
  dragTo?: GuideTarget;
  action: GuidePrompt['action'];
  ghostKey: number;
}): JSX.Element | null => {
  const from = useResolvedRect(target, ghostKey);
  const to = useResolvedRect(dragTo, ghostKey);
  if (!isVisibleRect(from)) {
    return null;
  }

  const origin = centerOf(from);
  const destination = isVisibleRect(to) ? centerOf(to) : null;
  const style: CSSProperties & { '--ghost-dx': string; '--ghost-dy': string } = {
    left: origin.x,
    top: origin.y,
    '--ghost-dx': `${destination ? destination.x - origin.x : 0}px`,
    '--ghost-dy': `${destination ? destination.y - origin.y : 0}px`,
  };

  return (
    <div
      className={`guide-ghost${destination ? ' guide-ghost--drag' : ''}${
        !destination && action === 'hold' ? ' guide-ghost--hold' : ''
      }`}
      data-testid="guide-ghost"
      style={style}
    >
      <img src="/assets/hub/ghost-hand.svg" alt="" aria-hidden="true" />
    </div>
  );
};

/** Fixed cheer layout: deterministic positions keep renders reproducible. */
const CHEER_PIECES = layoutCelebrationPieces({
  count: 12,
  spread: 8,
  offset: 3,
  delaySteps: 4,
});

/** The non-blocking celebration that accompanies auto-advance and word success. */
const CheerBurst = ({ cheerKey }: { cheerKey: number }): JSX.Element | null => {
  if (cheerKey === 0) {
    return null;
  }
  return (
    <div key={cheerKey} className="guide-cheer" data-testid="guide-cheer" aria-hidden="true">
      {CHEER_PIECES.map((piece, index) => (
        <span
          key={index}
          className="guide-cheer__piece"
          style={{ left: piece.left, animationDelay: piece.delay, background: piece.color }}
        />
      ))}
    </div>
  );
};

/**
 * The shared overlay the shell mounts once. It reads the guide's visual state
 * and the narration context, so the bubble and replay control are available on
 * every screen without any screen owning a second copy.
 */
export const GuideOverlay = (): JSX.Element => {
  const narration = useNarration();
  const { line, pulse, ghost, cheerKey } = useGuideOverlay();

  return (
    <div className="guide-overlay" data-testid="guide-overlay">
      <aside
        className={`guide-bubble${line ? '' : ' guide-bubble--compact'}`}
        data-testid={line ? 'guide-bubble' : 'guide-bubble-compact'}
        aria-live="polite"
      >
        {line ? <BilingualText text={line} size="title" /> : null}
        <ReplayBubble onReplay={narration.replayLastDisplay} />
      </aside>

      {pulse ? <PulseRing key={pulse.key} target={pulse.target} pulseKey={pulse.key} /> : null}
      {ghost ? (
        <GhostHand
          key={ghost.key}
          target={ghost.target}
          dragTo={ghost.dragTo}
          action={ghost.action}
          ghostKey={ghost.key}
        />
      ) : null}
      <CheerBurst cheerKey={cheerKey} />
    </div>
  );
};