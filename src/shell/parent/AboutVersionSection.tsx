import type { JSX } from 'react';

import {
  formatBuildStamp,
  readBuildStamp,
  type FormattedBuildStamp,
} from '../../platform/build/buildStamp';
import type { BilingualText as BilingualTextContent } from '../../platform/contract';
import { BilingualText } from '../../platform/content/BilingualText';
import {
  aboutAppVersion,
  aboutBuildTime,
  aboutEnvironment,
  aboutGitSha,
  aboutSchemaVersion,
} from '../../platform/content/ui-strings';

/**
 * The build stamp inside the About tab's Version section (CK-53, CK-54;
 * design §14.9).
 *
 * Every shipped artifact must be identifiable: app version, git SHA, build time,
 * storage schema version, and environment. The values come only from the
 * compile-time stamp — no `package.json` read at runtime and no network call.
 * The PWA running-version/update status renders beside this section, and step
 * 30 composes both into the final About tab.
 */

type VersionField = {
  id: keyof FormattedBuildStamp;
  label: BilingualTextContent;
};

/** The five stamp fields in display order, each with its bilingual label. */
const VERSION_FIELDS: readonly VersionField[] = [
  { id: 'appVersion', label: aboutAppVersion },
  { id: 'gitSha', label: aboutGitSha },
  { id: 'buildTime', label: aboutBuildTime },
  { id: 'schemaVersion', label: aboutSchemaVersion },
  { id: 'environment', label: aboutEnvironment },
];

export const AboutVersionSection = (): JSX.Element => {
  const stamp = formatBuildStamp(readBuildStamp());

  return (
    <dl className="about-version" data-testid="about-version-section">
      {VERSION_FIELDS.map((field) => (
        <div
          key={field.id}
          className="about-version__row"
          data-testid={`about-version-${field.id}`}
        >
          <dt className="about-version__label">
            <BilingualText text={field.label} size="caption" as="span" />
          </dt>
          <dd
            className="about-version__value"
            data-testid={`about-version-${field.id}-value`}
          >
            {stamp[field.id]}
          </dd>
        </div>
      ))}
    </dl>
  );
};