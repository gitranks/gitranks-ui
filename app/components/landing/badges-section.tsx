import type { FC } from 'react';

import { ReadmeSection } from './readme-section';
import type { ReadmeShowcase } from './readme-showcase';

/** "Put your rank on your README": live badges in a README, and the way into the builder. */
export const BadgesSection: FC<{ showcase: ReadmeShowcase }> = ({ showcase }) => <ReadmeSection showcase={showcase} />;
