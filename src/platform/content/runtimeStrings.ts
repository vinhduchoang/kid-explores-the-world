/**
 * Runtime status and failure copy: storage, offline, and update warnings, the
 * PWA update state, game loading, and the napping failure screen.
 *
 * `ui-strings.ts` re-exports this table into the shared `UI_STRINGS` record so
 * screens keep one import and every line exists in both languages (BR-10,
 * BR-14).
 */

import type { BilingualText } from '../contract';
import { bi } from './bilingualPair';

// Storage, offline, and update warnings
export const storageFallbackWarning = bi(
  'Progress cannot be saved on this device. Play can continue, but stars will be lost when the app closes.',
  'Không thể lưu tiến trình trên thiết bị này. Bé vẫn chơi được, nhưng sao sẽ mất khi đóng ứng dụng.',
);
export const storageDurabilityWarning = bi(
  'Storage is almost full or may be cleared. Export a backup in About.',
  'Dung lượng lưu trữ gần đầy hoặc có thể bị xóa. Hãy xuất bản sao lưu trong mục Giới thiệu.',
);
export const offlineBanner = bi('You are offline. Games still work.', 'Đang ngoại tuyến. Trò chơi vẫn chạy được.');
export const updateAvailableBanner = bi(
  'A new version is ready. Open About to update.',
  'Đã có phiên bản mới. Mở mục Giới thiệu để cập nhật.',
);

// PWA update status (step 21): About owns the actionable controls; the Games
// banner stays text-only.
export const pwaRunningVersion = bi('Running version', 'Phiên bản đang chạy');
export const pwaUpToDate = bi(
  'You are running the latest version.',
  'Bạn đang dùng phiên bản mới nhất.',
);
export const pwaOfflineReady = bi('Ready to play offline.', 'Sẵn sàng chơi ngoại tuyến.');
export const pwaUpdateReady = bi('A new version is ready.', 'Đã có phiên bản mới sẵn sàng.');
export const pwaAvailableSince = bi('Available since', 'Có từ');
export const pwaUpdateRecommended = bi(
  'This update has been waiting a while. Updating soon is recommended.',
  'Bản cập nhật đã chờ khá lâu. Nên cập nhật sớm.',
);
export const pwaApplyUpdate = bi('Update now', 'Cập nhật ngay');
export const pwaNotNow = bi('Not now', 'Để sau');
export const pwaDeclined = bi(
  'The current version keeps working. You can update later.',
  'Phiên bản hiện tại vẫn chạy. Bố mẹ có thể cập nhật sau.',
);
export const pwaUpdateFailed = bi(
  'The update could not start. Try again later.',
  'Không thể bắt đầu cập nhật. Hãy thử lại sau.',
);

// Game hosting (step 17)
export const gameLoading = bi('Getting the game ready…', 'Đang chuẩn bị trò chơi…');

// Failure containment
export const nappingTitle = bi('This game is napping', 'Trò chơi này đang ngủ trưa');
export const nappingBody = bi("Let's play something else.", 'Mình chơi trò khác nhé.');

/** The runtime status table, spread into `UI_STRINGS`. */
export const RUNTIME_STRINGS = {
  storageFallbackWarning,
  storageDurabilityWarning,
  offlineBanner,
  updateAvailableBanner,
  pwaRunningVersion,
  pwaUpToDate,
  pwaOfflineReady,
  pwaUpdateReady,
  pwaAvailableSince,
  pwaUpdateRecommended,
  pwaApplyUpdate,
  pwaNotNow,
  pwaDeclined,
  pwaUpdateFailed,
  gameLoading,
  nappingTitle,
  nappingBody,
} as const satisfies Record<string, BilingualText>;