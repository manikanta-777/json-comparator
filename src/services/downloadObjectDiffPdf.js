import { jsPDF } from 'jspdf';
import { createPdfLayout } from './pdfReportUtils';
import { buildHighlightedColumnPair } from '../utils/textDiff';

export function downloadObjectDiffPdf(group, fileName, comparisonSettings) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const layout = createPdfLayout(doc);
  const footerLabel = 'Object Difference Report';
  const labels = {
    left: comparisonSettings.leftObjectName || 'Left',
    right: comparisonSettings.rightObjectName || 'Right',
  };

  layout.drawHeaderBanner('Object Difference Report', new Date().toISOString());
  layout.drawMetadataGrid(comparisonSettings, footerLabel);
  layout.drawSectionTitle('Object Information', footerLabel);

  const objectMetadata = [
    `Key Field: ${group.keyField}`,
    `Key Value: ${group.keyValue}`,
    `Type: ${group.type.charAt(0).toUpperCase() + group.type.slice(1)}`,
  ];

  const rowHeight = 22;
  const boxHeight = objectMetadata.length * rowHeight + 16;
  layout.ensureSpace(boxHeight + 8, footerLabel);

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(...[226, 232, 240]);
  doc.setLineWidth(0.8);
  doc.roundedRect(layout.margin, layout.y, layout.contentWidth, boxHeight, 6, 6, 'FD');

  let rowY = layout.y + 20;
  objectMetadata.forEach((text) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...[15, 23, 42]);
    doc.text(text, layout.margin + 12, rowY);
    rowY += rowHeight;
  });

  layout.y += boxHeight + 20;

  layout.drawSectionTitle('Object Comparison', footerLabel);
  layout.drawPlainColumns(
    JSON.stringify(group.leftItem, null, 2),
    JSON.stringify(group.rightItem, null, 2),
    labels,
    footerLabel
  );

  if (group.type === 'changed' && group.diffs && group.diffs.length > 0) {
    layout.drawSectionTitle('Field-level Differences', footerLabel);

    group.diffs.forEach((diff) => {
      layout.drawDiffEntry(
        diff.path.join('.') || 'root',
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
