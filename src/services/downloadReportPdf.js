import { jsPDF } from 'jspdf';
import {
  createPdfLayout,
  PDF_COLORS,
  PDF_TYPE_COLORS,
} from './pdfReportUtils';
import { buildHighlightedColumnPair } from '../utils/textDiff';

function buildGroupColumnPairs(group, leftName, rightName) {
  const columnPairs = [];
  let note = '';

  if (group.type === 'unchanged') {
    note = 'No differences found for this object.';
  } else if (group.type === 'added') {
    note = `Object was added in the ${rightName} input.`;
    columnPairs.push(buildHighlightedColumnPair(undefined, group.rightItem));
  } else if (group.type === 'removed') {
    note = `Object was removed from the ${rightName} input.`;
    columnPairs.push(buildHighlightedColumnPair(group.leftItem, undefined));
  } else if (group.type === 'changed') {
    group.diffs?.forEach((diff) => {
      columnPairs.push(
        buildHighlightedColumnPair(
          diff.leftValue,
          diff.rightValue,
          `Path: ${diff.path.join('.') || 'root'}`
        )
      );
    });
  }

  return { note, columnPairs };
}

export function downloadReportPdf(report, fileName) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const layout = createPdfLayout(doc);
  const footerLabel = 'JSON Comparator Report';
  const labels = {
    left: report.leftObjectName || 'Left',
    right: report.rightObjectName || 'Right',
  };

  layout.drawHeaderBanner('JSON Comparison Report', report.generatedAt);
  layout.drawMetadataGrid(report, footerLabel);
  layout.drawSectionTitle('Summary', footerLabel);

  const cards = report.compareMode === 'array'
    ? [
        { label: 'Total', value: report.summary.totalObjects, accent: PDF_COLORS.primary },
        { label: 'Unchanged', value: report.summary.counts.unchanged, accent: PDF_TYPE_COLORS.unchanged.header },
        { label: 'Changed', value: report.summary.counts.changed, accent: PDF_TYPE_COLORS.changed.header },
        { label: 'Added', value: report.summary.counts.added, accent: PDF_TYPE_COLORS.added.header },
        { label: 'Removed', value: report.summary.counts.removed, accent: PDF_TYPE_COLORS.removed.header },
      ]
    : [
        { label: 'Total', value: report.summary.all, accent: PDF_COLORS.primary },
        { label: 'Changed', value: report.summary.changed, accent: PDF_TYPE_COLORS.changed.header },
        { label: 'Added', value: report.summary.added, accent: PDF_TYPE_COLORS.added.header },
        { label: 'Removed', value: report.summary.removed, accent: PDF_TYPE_COLORS.removed.header },
      ];

  const gap = 10;
  const cardWidth = (layout.contentWidth - gap * (cards.length - 1)) / cards.length;
  const cardHeight = 52;
  layout.ensureSpace(cardHeight + 16, footerLabel);

  cards.forEach((card, index) => {
    const x = layout.margin + index * (cardWidth + gap);
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(...PDF_COLORS.border);
    doc.roundedRect(x, layout.y, cardWidth, cardHeight, 6, 6, 'FD');
    doc.setDrawColor(...card.accent);
    doc.setLineWidth(3);
    doc.line(x, layout.y + 4, x, layout.y + cardHeight - 4);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(...PDF_COLORS.text);
    doc.text(String(card.value), x + 14, layout.y + 28);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...PDF_COLORS.textMuted);
    doc.text(card.label.toUpperCase(), x + 14, layout.y + 42);
  });

  layout.y += cardHeight + 20;

  if (report.compareMode === 'array') {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...PDF_COLORS.textMuted);
    doc.text(
      `${report.summary.totalChangedDiffEntries} field-level diff entries in changed objects`,
      layout.margin,
      layout.y
    );
    layout.y += 22;
  }

  layout.drawSectionTitle('Detailed differences', footerLabel);

  if (report.compareMode === 'array') {
    report.results.forEach((group, index) => {
      const { note, columnPairs } = buildGroupColumnPairs(group, labels.left, labels.right);
      layout.drawDiffEntry(
        `${index + 1}. ${group.keyField} = ${group.keyValue}`,
        group.type,
        note,
        columnPairs,
        labels,
        footerLabel
      );
    });
  } else {
    report.results.forEach((diff, index) => {
      layout.drawDiffEntry(
        `${index + 1}. ${diff.path.join('.') || 'root'}`,
        diff.type,
        '',
        [buildHighlightedColumnPair(diff.leftValue, diff.rightValue)],
        labels,
        footerLabel
      );
    });
  }

  layout.addPageFooter(footerLabel);
  doc.save(fileName);
}
