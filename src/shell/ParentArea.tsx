import { useState, type JSX } from 'react';

import type { BilingualText } from '../platform/contract';
import { BilingualText as BilingualPair } from '../platform/content/BilingualText';
import {
  closeButton,
  parentAreaTitle,
  tabAbout,
  tabAudio,
  tabGames,
  tabLanguage,
  tabProgress,
} from '../platform/content/ui-strings';
import { useNavigation } from './navigation';
import { AboutTab } from './parent/AboutTab';
import { AudioTab } from './parent/AudioTab';
import { GamesTab } from './parent/GamesTab';
import { LanguageTab } from './parent/LanguageTab';
import { PARENT_TABS, type ParentTabId } from './parent/parentTabs';
import { ProgressTab } from './parent/ProgressTab';
import type { ScreenSlotProps } from './Shell';
import { StorageWarning } from './StorageWarning';

import './parentArea.css';
import './parent/parentTabs.css';
import './parent/parentAboutTab.css';

/**
 * The five-tab parent area (BR-4, BR-10, BR-15; CK-18).
 *
 * Tabs render from the frozen `PARENT_TABS` order — Games, Language, Audio,
 * Progress, About — each with a bilingual label. The close button routes
 * through `exitParentArea`, which re-locks the gate before returning to the
 * clubhouse, so no navigation path leaves the parent area unlocked. The
 * storage warning stays visible above whichever tab is active.
 */

/** The one bilingual label per frozen tab ID. */
const TAB_LABELS: Record<ParentTabId, BilingualText> = {
  games: tabGames,
  language: tabLanguage,
  audio: tabAudio,
  progress: tabProgress,
  about: tabAbout,
};

export const ParentArea = ({ catalogue, enabledGameIds }: ScreenSlotProps): JSX.Element => {
  const navigation = useNavigation();
  const [activeTab, setActiveTab] = useState<ParentTabId>('games');

  return (
    <div className="parent-area" data-testid="parent-area">
      <header className="parent-area__header">
        <BilingualPair text={parentAreaTitle} size="title" />
        <button
          type="button"
          className="parent-area__close"
          data-testid="parent-area-close"
          onClick={navigation.exitParentArea}
        >
          <BilingualPair text={closeButton} size="caption" />
        </button>
      </header>

      <nav className="parent-area__tabs" role="tablist" aria-label={parentAreaTitle.display}>
        {PARENT_TABS.map((tabId) => (
          <button
            key={tabId}
            type="button"
            role="tab"
            aria-selected={activeTab === tabId}
            className="parent-area__tab"
            data-testid={`parent-tab-${tabId}`}
            onClick={() => setActiveTab(tabId)}
          >
            <BilingualPair text={TAB_LABELS[tabId]} size="caption" />
          </button>
        ))}
      </nav>

      <div className="parent-area__content" role="tabpanel" data-testid={`parent-panel-${activeTab}`}>
        <StorageWarning />
        {activeTab === 'games' ? (
          <GamesTab catalogue={catalogue} enabledGameIds={enabledGameIds} />
        ) : null}
        {activeTab === 'language' ? <LanguageTab /> : null}
        {activeTab === 'audio' ? <AudioTab /> : null}
        {activeTab === 'progress' ? <ProgressTab catalogue={catalogue} /> : null}
        {activeTab === 'about' ? <AboutTab /> : null}
      </div>
    </div>
  );
};

/** The shell slot imports the default export, matching the other screens. */
export default ParentArea;