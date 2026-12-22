import type { ReportSection } from '../../src/kernel/index';

/** A section drawn straight from a context, for tests that care what it says. */
export function drawn(section: ReportSection): ReportSection {
  return {
    ...section,
    render: (context) => section.render(section.data(context)),
    renderText: (context) => section.renderText(section.data(context)),
  };
}
