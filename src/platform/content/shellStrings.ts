/**
 * The kid-facing shell, splash, clubhouse, and guide word copy.
 *
 * `ui-strings.ts` re-exports this table into the shared `UI_STRINGS` record so
 * screens keep one import and every line exists in both languages (BR-10,
 * BR-14).
 */

import type { BilingualText } from '../contract';
import { bi } from './bilingualPair';

// Shell, splash, and clubhouse
export const appTitle = bi('Science Pups', 'Những chú cún khoa học');
export const splashTapToPlay = bi('Tap to play', 'Chạm để chơi');
export const hubTitle = bi('Clubhouse', 'Ngôi nhà câu lạc bộ');
export const hubWelcome = bi('Welcome, little scientist!', 'Chào mừng nhà khoa học nhí!');
export const homeButton = bi('Home', 'Về nhà');
export const parentGearLabel = bi('Parent settings', 'Cài đặt của bố mẹ');
export const wordGarden = bi('Word Garden', 'Vườn từ');
export const wordGardenEmpty = bi('Play to collect word cards!', 'Chơi để sưu tầm thẻ từ nhé!');
export const stickerWall = bi('Sticker Wall', 'Tường nhãn dán');
export const stickerWallEmpty = bi('Earn stars to fill the wall!', 'Nhận sao để lấp đầy bức tường nhé!');
export const replayLastLine = bi('Say it again', 'Nói lại lần nữa');

// Guide word moment
export const findItPrompt = bi('Find it!', 'Tìm nào!');
export const wordCardSkip = bi('Skip', 'Bỏ qua');

/** The shell and clubhouse table, spread into `UI_STRINGS`. */
export const SHELL_STRINGS = {
  appTitle,
  splashTapToPlay,
  hubTitle,
  hubWelcome,
  homeButton,
  parentGearLabel,
  wordGarden,
  wordGardenEmpty,
  stickerWall,
  stickerWallEmpty,
  replayLastLine,
  findItPrompt,
  wordCardSkip,
} as const satisfies Record<string, BilingualText>;