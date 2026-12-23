// What the screener's page says, apart from the page so that it can be read without
// the controls the page is made of.

import { ASRS_PERIOD } from './asrs';

export const SCREENER_STRINGS = {
  title: 'Is a formal assessment worth seeking?',
  intro:
    'Six questions used by clinicians as a first step. It is not a diagnosis and it cannot ' +
    'be one: ADHD is diagnosed by a clinician, over time, from more than one source. This ' +
    'only tells you whether what you have described is the kind of thing worth taking to one.',
  adultsOnly:
    'These questions are for adults. If you are asking about a child, the Family space has a ' +
    'form made for that and this one would not mean anything.',
  period: `Answer for ${ASRS_PERIOD}.`,
  submit: 'See what this suggests',
  incomplete: 'Answer all six to see what they suggest.',
  again: 'Start again',

  worthSeeking:
    'What you have described is consistent with seeking a formal assessment. That is all this ' +
    'says: not that you have ADHD, and not how likely it is.',
  belowThreshold:
    'What you have described is not, on its own, consistent with seeking a formal assessment ' +
    'on the strength of this form. The threshold is a screening convention rather than a ' +
    'verdict, and it is drawn to miss as few people as possible rather than to be right about ' +
    'any one of them. If the concern persists, it is still worth raising.',

  nextTitle: 'What seeking an assessment involves',
  next: [
    'Routes differ by country, and differ again between public and private care. In most ' +
      'places the first step is a GP or family doctor, who refers on.',
    'A diagnosis is made over time and across settings, usually with information from ' +
      'someone who has known you a long while. One conversation is rarely the end of it.',
    'Waiting lists in public systems can be long. It is worth asking what the wait is when ' +
      'you ask for the referral, so you can decide knowing it.',
    'Taking a written account of specific examples — what happens, when, and what it costs ' +
      'you — makes the first appointment go further than trying to recall it in the room.',
  ],

  privacyNote:
    'Nothing you answer here is saved. Leave this page and it is gone, including from your ' +
    'own record: it is not part of anything you would show a clinician.',

  unavailableTitle: 'The screening questions are being checked',
  unavailable:
    'A screening instrument is only worth anything in its own published wording, with its ' +
    'own scoring. Both of the ones this app could use are copyrighted, and reproducing ' +
    'either needs written permission from the people who hold the rights. That has not been ' +
    'obtained, so there is nothing here yet. Something that looks official and is not would ' +
    'be worse than this page.',
} as const;
