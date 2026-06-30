import { jsPDF } from 'jspdf';
import { createPdfLayout } from './pdfReportUtils';
import { buildHighlightedColumnPair } from '../utils/textDiff';

function buildGroupColumnPairs(group, rightName) {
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

export function downloadSectionPdf(filteredGroups, sectionType, fileName, comparisonSettings) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const layout = createPdfLayout(doc);
  const sectionTitle = sectionType === 'all' ? 'All Objects' : sectionType.charAt(0).toUpperCase() + sectionType.slice(1);
  const footerLabel = `${sectionTitle} - Section Report`;
  const labels = {
    left: comparisonSettings.leftObjectName || 'Left',
    right: comparisonSettings.rightObjectName || 'Right',
  };

  layout.drawHeaderBanner(`${sectionTitle} - Section Report`, new Date().toISOString());
  layout.drawMetadataGrid(comparisonSettings, footerLabel);
  layout.drawSectionTitle('Section Summary', footerLabel);

  layout.ensureSpace(50, footerLabel);
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(...[226, 232, 240]);
  doc.setLineWidth(0.8);
  doc.roundedRect(layout.margin, layout.y, layout.contentWidth, 40, 6, 6, 'FD');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...[15, 23, 42]);
  doc.text(`Total objects in section: ${filteredGroups.length}`, layout.margin + 12, layout.y + 20);
  layout.y += 50;

  layout.drawSectionTitle('Objects', footerLabel);

  filteredGroups.forEach((group, index) => {
    const { note, columnPairs } = buildGroupColumnPairs(group, labels.right);
    layout.drawDiffEntry(
      `${index + 1}. ${group.keyField} = ${group.keyValue}`,
      group.type,
      note,
      columnPairs,
      labels,
      footerLabel
    );
  });

  layout.addPageFooter(footerLabel);
  doc.save(fileName);
}
