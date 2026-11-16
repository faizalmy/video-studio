import type React from 'react';
import { INK, PAPER } from '../lib';
import { Caret } from './line';
import { Opening } from './opening';
import { Construct } from './construct';
import { LogoSite } from './site';
import { Letters } from './wordmark';
import { AllViews } from './product';
import { LogoSwap } from './looks';
import { Final } from './final';

// Every scene, by the name the SCENES list in Film.tsx uses. `bg` is the colour of the scene's first frame:
// the scene before it wipes to this colour, so a removed or reordered scene still hands over without a flash.
// A new scene goes here once, with its own file.
export const ALL_SCENES = {
  line: { Scene: Caret, bg: PAPER },
  opening: { Scene: Opening, bg: PAPER },
  construct: { Scene: Construct, bg: PAPER },
  site: { Scene: LogoSite, bg: PAPER },
  wordmark: { Scene: Letters, bg: PAPER },
  product: { Scene: AllViews, bg: INK }, // its first product view is dark
  looks: { Scene: LogoSwap, bg: INK }, // its first look is dark
  final: { Scene: Final, bg: PAPER },
} satisfies Record<string, { Scene: React.FC; bg: string }>;
