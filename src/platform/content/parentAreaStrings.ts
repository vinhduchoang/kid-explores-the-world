/**
 * The parent-area copy: the parent gate, its tabs, the About section headings,
 * and the Games, Language, Audio, and Progress control labels.
 *
 * `ui-strings.ts` re-exports this table into the shared `UI_STRINGS` record so
 * screens keep one import and every line exists in both languages (BR-10,
 * BR-14).
 */

import type { BilingualText } from '../contract';
import { bi } from './bilingualPair';

// Parent gate and chrome
export const parentAreaTitle = bi('Parent Area', 'Khu vực của bố mẹ');
export const parentHoldHint = bi('Hold the gear for 3 seconds', 'Giữ bánh răng trong 3 giây');
export const closeButton = bi('Close', 'Đóng');
export const pinSetTitle = bi('Set a 4-digit PIN', 'Đặt mã PIN gồm 4 số');
export const pinConfirmTitle = bi('Enter the PIN again', 'Nhập lại mã PIN');
export const pinEnterTitle = bi('Enter your PIN', 'Nhập mã PIN');
export const pinMismatch = bi('The PINs do not match. Try again.', 'Mã PIN không khớp. Thử lại nhé.');
export const pinIncorrect = bi('Incorrect PIN. Try again.', 'Mã PIN không đúng. Thử lại nhé.');
export const pinUnavailable = bi(
  'PIN is unavailable on this device. Close and try again.',
  'Thiết bị này không dùng được mã PIN. Hãy đóng và thử lại.',
);

// Parent tabs
export const tabGames = bi('Games', 'Trò chơi');
export const tabLanguage = bi('Language', 'Ngôn ngữ');
export const tabAudio = bi('Audio', 'Âm thanh');
export const tabProgress = bi('Progress', 'Tiến độ');
export const tabAbout = bi('About', 'Giới thiệu');

// About section headings (bodies are appended by step 30)
export const aboutVersion = bi('Version', 'Phiên bản');
export const aboutDiagnostics = bi('Diagnostics', 'Chẩn đoán');
export const aboutStorageBackup = bi('Storage & backup', 'Lưu trữ & sao lưu');
export const aboutPrivacy = bi('Privacy', 'Quyền riêng tư');
export const aboutNotices = bi('Notices & FAQ', 'Thông báo & Hỏi đáp');

// About Version section build stamp (step 29)
export const aboutAppVersion = bi('App version', 'Phiên bản ứng dụng');
export const aboutGitSha = bi('Git SHA', 'Mã Git');
export const aboutBuildTime = bi('Build time', 'Thời gian dựng');
export const aboutSchemaVersion = bi('Schema version', 'Phiên bản lưu trữ');
export const aboutEnvironment = bi('Environment', 'Môi trường');

// Games tab
export const toggleOn = bi('On', 'Bật');
export const toggleOff = bi('Off', 'Tắt');
export const gamesTargetWords = bi('Words to learn', 'Các từ sẽ học');

// Language tab
export const languageDisplayLabel = bi('Display language (large text)', 'Ngôn ngữ hiển thị (chữ lớn)');
export const languageMotherLabel = bi('Mother language (small text)', 'Tiếng mẹ đẻ (chữ nhỏ)');
export const languagePreview = bi('Preview', 'Xem trước');
export const voiceWarning = bi(
  'A voice is missing on this device. Both languages stay on screen.',
  'Thiết bị thiếu một giọng đọc. Cả hai ngôn ngữ vẫn hiển thị.',
);

// Audio tab
export const audioMusicLabel = bi('Music volume', 'Âm lượng nhạc');
export const audioEffectsLabel = bi('Sound effects volume', 'Âm lượng hiệu ứng');

// Progress tab
export const progressStars = bi('Stars', 'Ngôi sao');
export const progressResetGame = bi('Reset stars for this game', 'Đặt lại sao của trò chơi này');
export const progressResetAll = bi('Reset all stars', 'Đặt lại tất cả sao');
export const progressKeepsWords = bi('Reset keeps word history.', 'Đặt lại sao không xóa lịch sử từ.');

/** The parent-area table, spread into `UI_STRINGS`. */
export const PARENT_AREA_STRINGS = {
  parentAreaTitle,
  parentHoldHint,
  closeButton,
  pinSetTitle,
  pinConfirmTitle,
  pinEnterTitle,
  pinMismatch,
  pinIncorrect,
  pinUnavailable,
  tabGames,
  tabLanguage,
  tabAudio,
  tabProgress,
  tabAbout,
  aboutVersion,
  aboutDiagnostics,
  aboutStorageBackup,
  aboutPrivacy,
  aboutNotices,
  aboutAppVersion,
  aboutGitSha,
  aboutBuildTime,
  aboutSchemaVersion,
  aboutEnvironment,
  toggleOn,
  toggleOff,
  gamesTargetWords,
  languageDisplayLabel,
  languageMotherLabel,
  languagePreview,
  voiceWarning,
  audioMusicLabel,
  audioEffectsLabel,
  progressStars,
  progressResetGame,
  progressResetAll,
  progressKeepsWords,
} as const satisfies Record<string, BilingualText>;