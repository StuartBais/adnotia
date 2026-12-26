// The words around the clinician's sheet (design/lantern/app/report.md, section
// 10). What the sheet itself says is the report engine's and is not here. Kept
// out of strings.ts because these pages are loaded only when Medication is opened.

import {
  EXPORT_STRINGS as EXPORT,
  OVERALL,
  QUESTION_STRINGS as QUESTIONS,
} from '../kernel/reports/strings';
import { MIRROR_SUB, MIRROR_TITLE } from '../kernel/reports/mirror';
import { REPORTS } from '../kernel/reports/types';

/** The first build's one confirmation, split at its own full stop into a title and a line. */
const [ask = '', ...then] = QUESTIONS.confirm.split(/(?<=\?) /);

export const REPORT = {
  /** The sheet's own name, on paper. The page it is reached from is LOG.sheet. */
  title: 'Daily record',
  sub: EXPORT.sub,
  lastAppointment: (date: string) => `Your last appointment was ${date}.`,
  read: 'See the sheet',
  emptyTitle: REPORTS['clinical']!.emptyTitle,
  emptyBody: REPORTS['clinical']!.emptyBody,

  /** The first build says "Cover", which on the sheet means the hours a dose worked. */
  cover: 'Which days',
  since: (date: string) => `since ${date}`,

  overall: EXPORT.overallLabel,
  overallSub: EXPORT.overallHint,
  /** Under it, while the sheet has too few days at one dose to put it at the top of. */
  overallFrom: 'It shows once three days are written down at this dose.',
  overallOptions: OVERALL,
  leaveOut: 'Leave this out',
  leftOut: 'Left out',

  questions: QUESTIONS.heading,
  questionsLine: 'They print at the end of the sheet.',
  questionsSub: 'Add them as they occur to you. They print at the end of the sheet.',
  questionsSince: (date: string) =>
    `Since your appointment on ${date}. Add them as they occur to you.`,
  newQuestion: QUESTIONS.inputLabel,
  placeholder: QUESTIONS.placeholder,
  add: QUESTIONS.add,
  remove: 'Remove',
  removeSpoken: (question: string) => `${QUESTIONS.remove}: ${question}`,
  removed: 'Question removed',

  appointment: QUESTIONS.appointmentDone,
  appointmentAsk: ask,
  appointmentLine: then.join(' '),
  mark: 'Mark today',
  marked: 'Appointment marked',

  notes: MIRROR_TITLE,
  notesLine: 'This is for you only and is not part of what prints.',
  notesSub: MIRROR_SUB,

  print: EXPORT.print,
  copy: EXPORT.copy,
  copied: EXPORT.copied,
  copyFailed: EXPORT.copyFailed,
  paper: 'Daily record, as it will print',
  /** Over the sheet and outside it, where a table is wider than the phone. */
  slides: 'The tables slide sideways. All of it prints.',
} as const;
