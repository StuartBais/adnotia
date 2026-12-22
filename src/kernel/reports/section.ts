// A typed way to write a report section.
//
// On its own, with nothing imported at run time, because modules call this as
// they load and the kernel's index imports the modules. Import it from here and
// not from the kernel's index, or it can be undefined when it is called.

import type { FrameContribution, ReportSection } from '../registry/types';

/** A section with its context and its data typed. Erased to `ReportSection`. */
export interface TypedReportSection<Context, Data> {
  report: string;
  id: string;
  title: (context: Context) => string;
  weight: number;
  when?: (context: Context) => boolean;
  data: (context: Context) => Data;
  render: (data: Data) => string;
  renderText: (data: Data) => string;
  frame?: (context: Context) => FrameContribution;
}

export function reportSection<Context, Data>(
  section: TypedReportSection<Context, Data>,
): ReportSection {
  return section as unknown as ReportSection;
}
