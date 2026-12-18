/**
 * The one home of the game's local static-audit scan patterns.
 *
 * The three local audit suites (`sceneAudit`, `scenePolicyAudit`,
 * `sceneModuleAudits`) each defined their own copies of the same forbidden
 * shapes — canvas text, random sources, timers, audio entry points, shipped
 * audio files, network calls, remote URLs, empty catches — so one policy edit
 * had to be repeated three times or the audits drifted apart. This module is
 * the single owner (reuse-existing-helpers). Test-only: runtime code never
 * imports it, and the audits exclude this folder, so the patterns cannot
 * match their own definitions.
 */

/** A rendered canvas text factory (CK-18). */
export const TEXT_FACTORY = /\.add\s*\.text\s*\(/;

/** A canvas text constructor (CK-18). */
export const TEXT_CONSTRUCTOR = /new\s+Phaser\s*\.\s*GameObjects\s*\.\s*Text/;

/** Both canvas text forms, for the modules that scan them as one. */
export const TEXT_NODE =
  /\.add\s*\.text\s*\(|new\s+Phaser\s*\.\s*GameObjects\s*\.\s*Text/;

/** A non-deterministic motion source, which would make a replay differ (CK-28). */
export const RANDOM = /Math\s*\.\s*random|Phaser\s*\.\s*Math\s*\.\s*(RND|Between|FloatBetween)/;

/** A countdown or scheduled timer; the game has no timer of any kind (CK-15). */
export const TIMER = /\bsetTimeout\s*\(|\bsetInterval\s*\(|\btime\s*\.\s*(addEvent|delayedCall|addTimer)\b/;

/**
 * Every audio entry point a game could reach (CK-19): a Web Audio API name or
 * one of Phaser's loader audio methods (`load.audio`, `load.audioSprite`),
 * which ship audio without naming a Web Audio API.
 */
export const AUDIO_ENTRY_POINT =
  /\b(?:AudioContext|webkitAudioContext|createOscillator|createGain|createBufferSource|AudioBuffer|OscillatorNode|GainNode|load\s*\.\s*audio\w*)\b/;

/** A shipped audio file extension; the game ships synthesized sound only. */
export const AUDIO_FILE = /\.(?:mp3|ogg|wav|m4a|aac|flac|opus|weba)$/i;

/** A runtime network call; the game is fully offline (CK-19). */
export const NETWORK_CALL = /\bfetch\s*\(|\bXMLHttpRequest\b|\bWebSocket\b|\bsendBeacon\s*\(/;

/** A remote URL string in runtime data; citations live in comments only. */
export const REMOTE_URL = /https?:\/\//i;

/** An empty swallow, the one catch shape the rule forbids outright (CK-27). */
export const EMPTY_CATCH = /catch\s*(?:\([^)]*\))?\s*\{\s*\}/;

/** The import of the save commit; `storyPorts.ts` must be its only importer. */
export const COMMIT_IMPORT = /import\s*\{[^}]*\bcommit\b[^}]*\}\s*from\s*'\.\.\/storySave'/;