export {
  REPORTS,
  type Coverage,
  type Range,
  type RangeChoice,
  type ReportContext,
  type ReportDay,
  type ReportDefinition,
  type DayTable,
  type DayTableCell,
  type DayTableRow,
} from './types';
export { coverageOf, resolveRange, type RangeOptions } from './range';
export { escapeHtml } from './html';
export { NAG_INTERVAL_DAYS, backupNag, type BackupNag, type BackupNagInput } from './nag';
export {
  MAX_OBSERVATIONS,
  MIRROR_SUB,
  MIRROR_TITLE,
  buildMirror,
  kernelObservations,
} from './mirror';
export { qualityLines, recordQuality, type RecordQuality } from './quality';
export { headerHtml, headerParts, headerText, type HeaderParts } from './header';
export {
  ABOUT_HEADING,
  QUESTIONS_HEADING,
  RECORD_LEGEND,
  aboutHtml,
  aboutParts,
  aboutText,
  generatedLine,
  questionsHtml,
  questionsText,
} from './footer';
export {
  KERNEL_SECTIONS,
  lifeLines,
  lifeSection,
  noteLines,
  notesSection,
  dayTableSection,
  timelineSection,
  type LifeLine,
} from './sections/index';
export {
  buildDayTable,
  buildReport,
  buildTimeline,
  loggedDates,
  type BuildReportOptions,
  type Report,
} from './engine';
export { mountReport, type ReportView, type ReportViewOptions } from './view';
export { EXPORT_STRINGS, OVERALL, QUESTION_STRINGS, RANGE_OPTIONS, overallLabel } from './strings';
export { drawHtml, drawText, type ReportData, type SectionData } from './draw';
