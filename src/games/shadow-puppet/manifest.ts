/**
 * Shadow Puppet Festival's manifest: pure data loaded eagerly by the registry
 * (BR-1, BR-3, HR-3).
 *
 * The folder name, the manifest ID, and the icon path all carry the same game
 * ID, so discovery pairs this folder with its lazy module without any shell
 * edit. The target list imports the canonical `SHADOW_WORD_IDS` array from the
 * game's own content module, so the manifest can never drift from the six
 * shared-lexicon words the game teaches.
 *
 * Purity matters here: eager loading means nothing in this module may touch
 * the DOM, Phaser, or a browser API, and nothing may throw during module
 * evaluation, because one failing manifest would break the whole catalogue.
 */

import type { GameManifest } from '../../platform/contract';
import { SHADOW_WORD_IDS } from './content/words';

const manifest: GameManifest = {
  id: 'shadow-puppet',
  title: { display: 'Shadow Puppet Festival', mother: 'Lễ hội rối bóng' },
  blurb: {
    display: 'Help Cô Đèn light the lamp and bring the shadow puppets to life on Lantern Festival night.',
    mother:
      'Giúp Cô Đèn thắp đèn và làm sống động những con rối bóng trong đêm hội đèn lồng.',
  },
  icon: '/assets/games/shadow-puppet/icon.svg',
  // No station art: the hub draws the square icon, so this game needs no
  // clubhouse asset (D14 keeps the duplicate Cog host next to Teach Cog).
  hostPup: 'cog',
  accent: '#d9822b',
  version: 1,
  targetWordIds: [...SHADOW_WORD_IDS],
};

export default manifest;