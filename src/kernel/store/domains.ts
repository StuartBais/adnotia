// The domains in the stored document. Tasks, routines, rewards, completions and
// reminders came with schema version 2; the medication log and the day logs with
// version 3 (ADR-051).
//
// The adult's own records live under `domains`. A child's routines live inside
// that child's profile, at `family.children[<id>].routines`, so that deleting a
// profile still removes everything about the child by construction, as
// docs/04-family-space.md requires. See ADR-046.

import type { Completion, Reminder, RewardSettings } from '../../domains/options';
import type { RoutineBook, Shelf } from '../../domains/routines';
import type { Task } from '../../domains/tasks';
import type { AdnotiaDocument, Baseline, Question } from './document';

/** A tool that keeps one record per day. Everything but `days` is its own business. */
export interface DayLog {
  [key: string]: unknown;
  days?: Record<string, Record<string, unknown>>;
}

/**
 * The medication log, with everything its report reads. Nothing else reads it
 * and it reads nothing else, its own night included: see ADR-044, decision 4.
 */
export interface MedicationLog extends DayLog {
  baseline?: Baseline;
  overall?: string;
  questions?: Question[];
  lastAppointment?: string;
}

/** "If I put the kettle on, then I take the tablet out": both halves in the person's words. */
export interface Plan {
  [key: string]: unknown;
  id: string;
  cue: string;
  action: string;
  createdAt: string;
}

export interface DomainsState {
  [key: string]: unknown;
  tasks: readonly Task[];
  /** The adult's own routines and runs. */
  routines: Shelf;
  rewards: RewardSettings;
  completions: readonly Completion[];
  reminders: readonly Reminder[];
  /** What follows is absent until something is written in them. */
  medication?: MedicationLog;
  sleep?: DayLog;
  exercise?: DayLog;
  mindfulness?: DayLog;
  preparation?: DayLog;
  /** The Focus timer's stretches, by day (ADR-058). */
  timer?: DayLog;
  /** If-then plans, in the order they were made (ADR-058). */
  plans?: readonly Plan[];
}

export function emptyDomains(): DomainsState {
  return {
    tasks: [],
    routines: { routines: [], runs: [] },
    rewards: { default: {}, scopes: {} },
    completions: [],
    reminders: [],
  };
}

/** Every owner's routines, keyed as the routine model expects. */
export function routineBookOf(document: Readonly<AdnotiaDocument>): RoutineBook {
  const book: Record<string, Shelf> = { self: document.domains.routines };
  for (const [id, profile] of Object.entries(document.family.children ?? {})) {
    if (profile.routines !== undefined) book[`child:${id}`] = profile.routines;
  }
  return book;
}
