/**
 * The About tab's diagnostics and storage/backup copy (CK-56, CK-57;
 * design §14.9).
 *
 * Step 30's section copy lives in three focused tables — this one, the privacy
 * bullets (`privacyStrings.ts`), and the notices/FAQ/recovery copy
 * (`helpStrings.ts`) — which `ui-strings.ts` re-exports into the shared
 * `UI_STRINGS` table so screens keep a single import. The privacy bullets
 * restate the design §14.9 statement; the design document is not duplicated.
 */

import type { BilingualText } from '../contract';
import { bi } from './bilingualPair';

// Diagnostics section

export const aboutStorageKind = bi('Storage kind', 'Loại lưu trữ');
export const aboutPersistence = bi('Persistent storage', 'Lưu trữ bền vững');
export const aboutStorageEstimate = bi('Storage used', 'Dung lượng đã dùng');
export const aboutVoiceStatus = bi('Voices', 'Giọng đọc');
export const aboutLastError = bi('Last error', 'Lỗi gần nhất');
export const aboutServiceWorker = bi('Service worker', 'Trình nền (service worker)');
export const aboutUpdateWaiting = bi('Update waiting', 'Cập nhật đang chờ');
export const aboutLastUpdateCheck = bi(
  'Last update check',
  'Lần kiểm tra cập nhật gần nhất',
);

export const storageKindIndexedDb = bi('IndexedDB', 'IndexedDB');
export const storageKindMemory = bi('In-memory only', 'Chỉ lưu tạm trên bộ nhớ');
export const persistenceGranted = bi('Granted', 'Đã cấp');
export const persistenceDenied = bi('Denied', 'Bị từ chối');
export const persistenceUnsupported = bi('Unsupported', 'Không hỗ trợ');
export const persistenceChecking = bi('Checking…', 'Đang kiểm tra…');
export const estimateUnavailable = bi('Unavailable', 'Không có');
export const voiceEnglish = bi('English', 'Tiếng Anh');
export const voiceVietnamese = bi('Vietnamese', 'Tiếng Việt');
export const voiceAvailable = bi('Available', 'Sẵn sàng');
export const voiceMissing = bi('Missing', 'Thiếu');
export const diagnosticsNoErrors = bi('No errors recorded.', 'Chưa có lỗi nào.');
export const serviceWorkerActive = bi('Active', 'Đang hoạt động');
export const serviceWorkerRegistering = bi('Registering', 'Đang đăng ký');
export const serviceWorkerWaiting = bi('Update waiting', 'Đang chờ cập nhật');
export const serviceWorkerUnsupported = bi('Not supported', 'Không hỗ trợ');
export const updateYes = bi('Yes', 'Có');
export const updateNo = bi('No', 'Không');

// Storage & backup section

export const backupLastExport = bi('Last export', 'Lần xuất gần nhất');
export const backupNeverExported = bi('Never exported yet.', 'Chưa xuất lần nào.');
export const backupExportHint = bi(
  'Downloads one JSON file with settings and progress. The PIN is never included.',
  'Tải về một tệp JSON gồm cài đặt và tiến độ. Mã PIN không bao giờ được đưa vào.',
);
export const backupExportButton = bi('Export backup', 'Xuất bản sao lưu');
export const backupExportFailed = bi(
  'The backup could not be saved. Try again.',
  'Không thể lưu bản sao lưu. Hãy thử lại.',
);
export const backupImportLabel = bi('Import backup', 'Nhập bản sao lưu');
export const backupImportTooLarge = bi(
  'The file is too large to be a backup. Your current data is unchanged.',
  'Tệp quá lớn, không phải bản sao lưu. Dữ liệu hiện tại vẫn giữ nguyên.',
);
export const backupImportInvalidJson = bi(
  'The file is not valid JSON. Your current data is unchanged.',
  'Tệp không phải JSON hợp lệ. Dữ liệu hiện tại vẫn giữ nguyên.',
);
export const backupImportInvalid = bi(
  'The file could not be imported. Your current data is unchanged.',
  'Không thể nhập tệp này. Dữ liệu hiện tại vẫn giữ nguyên.',
);
export const backupImportNewer = bi(
  'This backup comes from a newer version. Update the app first; your current data is unchanged.',
  'Bản sao lưu này đến từ phiên bản mới hơn. Hãy cập nhật ứng dụng trước; dữ liệu hiện tại vẫn giữ nguyên.',
);
export const backupImportOverwrite = bi(
  'Importing replaces the current settings and progress with the backup.',
  'Nhập sẽ thay thế cài đặt và tiến độ hiện tại bằng bản sao lưu.',
);
export const backupImportConfirm = bi('Replace current data', 'Thay thế dữ liệu hiện tại');
export const backupImportCancel = bi('Keep current data', 'Giữ dữ liệu hiện tại');
export const backupImportSuccess = bi(
  'Backup imported. Stars, words, and settings are restored.',
  'Đã nhập bản sao lưu. Sao, từ vựng và cài đặt đã được khôi phục.',
);
export const backupImportFailed = bi(
  'The import could not be written. Your current data is unchanged.',
  'Không thể ghi dữ liệu nhập. Dữ liệu hiện tại vẫn giữ nguyên.',
);
export const backupPinRequiredNotice = bi(
  'The import removed the PIN. Set a new 4-digit PIN now.',
  'Việc nhập đã xóa mã PIN. Hãy đặt mã PIN 4 số mới ngay bây giờ.',
);
export const backupPinSaved = bi('New PIN saved.', 'Đã lưu mã PIN mới.');
export const pinSetupInvalid = bi('Enter exactly 4 digits.', 'Nhập đúng 4 chữ số.');
export const pinSetupSubmit = bi('Save PIN', 'Lưu mã PIN');

export const durabilityNotPersistent = bi(
  'Storage is not protected from cleanup. Export a backup below.',
  'Bộ nhớ không được bảo vệ khỏi bị dọn dẹp. Hãy xuất bản sao lưu ở dưới.',
);
export const durabilityQuotaPressure = bi(
  'Storage is nearly full. Export a backup soon.',
  'Bộ nhớ gần đầy. Hãy xuất bản sao lưu sớm.',
);
export const durabilityWriteFailure = bi(
  'A save failed recently. Export a backup before closing the app.',
  'Một lần lưu gần đây đã thất bại. Hãy xuất bản sao lưu trước khi đóng ứng dụng.',
);

/** The diagnostics and storage/backup table, spread into `UI_STRINGS`. */
export const ABOUT_STRINGS = {
  aboutStorageKind,
  aboutPersistence,
  aboutStorageEstimate,
  aboutVoiceStatus,
  aboutLastError,
  aboutServiceWorker,
  aboutUpdateWaiting,
  aboutLastUpdateCheck,
  storageKindIndexedDb,
  storageKindMemory,
  persistenceGranted,
  persistenceDenied,
  persistenceUnsupported,
  persistenceChecking,
  estimateUnavailable,
  voiceEnglish,
  voiceVietnamese,
  voiceAvailable,
  voiceMissing,
  diagnosticsNoErrors,
  serviceWorkerActive,
  serviceWorkerRegistering,
  serviceWorkerWaiting,
  serviceWorkerUnsupported,
  updateYes,
  updateNo,
  backupLastExport,
  backupNeverExported,
  backupExportHint,
  backupExportButton,
  backupExportFailed,
  backupImportLabel,
  backupImportTooLarge,
  backupImportInvalidJson,
  backupImportInvalid,
  backupImportNewer,
  backupImportOverwrite,
  backupImportConfirm,
  backupImportCancel,
  backupImportSuccess,
  backupImportFailed,
  backupPinRequiredNotice,
  backupPinSaved,
  pinSetupInvalid,
  pinSetupSubmit,
  durabilityNotPersistent,
  durabilityQuotaPressure,
  durabilityWriteFailure,
} as const satisfies Record<string, BilingualText>;