// What the evidence says about the four tools whose first build was one module
// (ADR-058): the Focus timer, Tasks, If-then plans, and Routines. The claims are the
// ones that module's own entry and docs/02-evidence-rubric.md already make, and no
// others. A tier is the rubric's, and Routines, which has none, says so.

import type { Citation, LibraryEntry, Tier } from '../kernel/registry/types';

/** An entry as the other tools have it, for a tool that may carry no tier yet. */
export type ToolEntry = Omit<LibraryEntry, 'tier'> & { tier?: Tier };

const OSTINELLI: Citation = {
  title:
    'Comparative efficacy and acceptability of pharmacological, psychological, and ' +
    'neurostimulatory interventions for ADHD in adults: a systematic review and component ' +
    'network meta-analysis',
  authors: 'Ostinelli EG, et al.',
  year: 2025,
  venue: 'Lancet Psychiatry',
  doi_or_url: 'doi:10.1016/S2215-0366(24)00360-2',
};

const GOSLING: Citation = {
  title:
    'Benefits and harms of ADHD interventions: umbrella review and platform for shared ' +
    'decision making',
  authors: 'Gosling CJ, et al.',
  year: 2025,
  venue: 'BMJ',
  doi_or_url: 'doi:10.1136/bmj-2025-085875',
};

const SAFREN: Citation = {
  title:
    'Cognitive behavioral therapy vs relaxation with educational support for ' +
    'medication-treated adults with ADHD and persistent symptoms',
  authors: 'Safren SA, et al.',
  year: 2010,
  venue: 'JAMA',
  doi_or_url: 'doi:10.1001/jama.2010.1192',
};

const SOLANTO: Citation = {
  title: 'Efficacy of meta-cognitive therapy for adult ADHD',
  authors: 'Solanto MV, et al.',
  year: 2010,
  venue: 'American Journal of Psychiatry',
  doi_or_url: 'doi:10.1176/appi.ajp.2009.09081123',
};

const DALEY: Citation = {
  title:
    'Behavioral interventions in attention-deficit/hyperactivity disorder: a meta-analysis ' +
    'of randomized controlled trials across multiple outcome domains',
  authors: 'Daley D, et al.',
  year: 2014,
  venue: 'Journal of the American Academy of Child and Adolescent Psychiatry',
  doi_or_url: 'doi:10.1016/j.jaac.2014.05.013',
};

const REVIEW = { reviewed: '2026-12', nextReview: '2027-12' } as const;

/** What was tested, said the same way wherever a tool comes out of it. */
const PROGRAMMES =
  'Cognitive behavioural therapy written for adults with ADHD has repeated trial support. A ' +
  '2025 network meta-analysis of 113 trials found it better than placebo on symptoms rated by ' +
  'clinicians at about 12 weeks, and not on people’s own ratings of themselves. A 2025 ' +
  'umbrella review put the certainty of that at moderate. ';

export const TIMER_ENTRY: ToolEntry = {
  tier: 'C',
  whatItIs:
    'A timer that runs a stretch on one thing, then a break if you want one, then another. ' +
    'What is left of it stays in sight wherever you are in the app.',
  whatTheEvidenceSays:
    'Timers of this kind have no trials behind them in adults with ADHD. The familiar lengths, ' +
    'twenty-five minutes of work and five of break, are a method somebody published in the ' +
    'nineteen-nineties rather than anything that was measured, and they are offered here as ' +
    'lengths to choose from because that is what they are. What is reasonable about it is the ' +
    'mechanism rather than the numbers: putting time somewhere you can see it, and making ' +
    'starting a smaller decision than finishing. The review below is of treatments that have ' +
    'been tested in adults. A timer on its own is not one of them.',
  whatItWontDo:
    'It will not interrupt you, and it cannot: there is no sound and no notification anywhere ' +
    'in this app. If a stretch ends while you are finally going, nothing stops you, and nothing ' +
    'counts the stretch you did not take. It keeps no total, and it has no opinion about how ' +
    'long is long enough.',
  citations: [OSTINELLI],
  ...REVIEW,
};

export const TASKS_ENTRY: ToolEntry = {
  tier: 'C',
  whatItIs:
    'Things to do, each of which can be broken into steps small enough to start, with a clock ' +
    'for the one you are on and how long you thought it would take beside how long it has ' +
    'taken so far.',
  whatTheEvidenceSays:
    PROGRAMMES +
    'Planning, breaking a job into steps and estimating time are parts of those programmes. ' +
    'What the trials tested, though, was the programme: a course of sessions with a therapist, ' +
    'over weeks. They did not test a list in an app, and no single planning tool has been ' +
    'trialled alone. That is why this says plausible and no more.',
  whatItWontDo:
    'It will not make you do any of it. Nothing here counts what you finished, keeps a run ' +
    'going, or compares this week with last: there is no score to lose and nothing to be behind ' +
    'on. It is not a therapy course, and using it is not the same as doing one. It cannot tell ' +
    'you which things matter, and it will not decide anything for you.',
  citations: [OSTINELLI, GOSLING, SAFREN, SOLANTO],
  ...REVIEW,
};

export const PLANS_ENTRY: ToolEntry = {
  tier: 'C',
  whatItIs:
    'A plan in two halves: something that already happens, and what you will do when it does. ' +
    'Deciding in advance what will set something off saves deciding it at the time.',
  whatTheEvidenceSays:
    PROGRAMMES +
    'Prompts like these belong with the planning those programmes teach. What was tested was ' +
    'the programme, a course of sessions with a therapist, and not this tool, which has not ' +
    'been tested in trials with adults with ADHD.',
  whatItWontDo:
    'It will not remind you. There are no notifications in this app, and the thing that already ' +
    'happens is meant to do the reminding. It does not ask whether a plan worked, or keep count ' +
    'of the times it did.',
  citations: [OSTINELLI, GOSLING, SAFREN, SOLANTO],
  ...REVIEW,
};

export const ROUTINES_ENTRY: ToolEntry = {
  whatItIs:
    'The same steps in the same order, shown one at a time, so that the app keeps your place ' +
    'and you do not have to.',
  whatTheEvidenceSays:
    'Nobody has yet looked at how good the evidence for this is, for adults with ADHD, so it ' +
    'carries no phrase and makes no claim. Routines are part of the training given to parents ' +
    'of children with ADHD, which does have trials behind it. Those trials were of children and ' +
    'their parents, and of the training as a whole. What was found for them does not carry over ' +
    'to an adult using a list of steps, and this app does not say that it does.',
  whatItWontDo:
    'It will not tell you when to start, or say that a routine was not done. It records the ' +
    'steps you tick and nothing about the ones you do not.',
  citations: [DALEY],
  ...REVIEW,
};
