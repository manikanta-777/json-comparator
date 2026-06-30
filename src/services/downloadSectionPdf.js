import { jsPDF } from 'jspdf';
import { formatValue } from '../utils/formatValue';

const COLORS = {
  primary: [79, 70, 229],
  primaryDark: [67, 56, 202],
  text: [15, 23, 42],
  textMuted: [100, 116, 139],
  border: [226, 232, 240],
  white: [255, 255, 255],
  left: [37, 99, 235],
  right: [5, 150, 105],
};

const TYPE_COLORS = {
  unchanged: { header: [16, 185, 129], text: [6, 95, 70] },
  changed: { header: [234, 179, 8], text: [146, 64, 14] },
  added: { header: [14, 165, 233], text: [7, 89, 133] },
  removed: { header: [239, 68, 68], text: [153, 27, 27] },
};

function formatReportDate(isoString) {
  return new Date(isoString).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export function downloadSectionPdf(filteredGroups, sectionType, fileName) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const margin = 40;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const contentWidth = pageWidth - margin * 2;
  const footerY = pageHeight - 28;
  let y = 0;

  function addPageFooter() {
    doc.setDrawColor(...COLORS.border);
    doc.setLineWidth(0.5);
    doc.line(margin, footerY - 8, pageWidth - margin, footerY - 8);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...COLORS.textMuted);
    const sectionTitle = sectionType === 'all' ? 'All Objects' : sectionType.charAt(0).toUpperCase() + sectionType.slice(1);
    doc.text(`${sectionTitle} - Section Report`, margin, footerY);
  }

  function ensureSpace(height) {
    if (y + height > footerY - 16) {
      addPageFooter();
      doc.addPage();
      y = margin;
    }
  }

  function drawHeaderBanner() {
    doc.setFillColor(...COLORS.primary);
    doc.rect(0, 0, pageWidth, 72, 'F');
    doc.setFillColor(...COLORS.primaryDark);
    doc.circle(pageWidth - 40, -10, 60, 'F');

    const sectionTitle = sectionType === 'all' ? 'All Objects' : sectionType.charAt(0).toUpperCase() + sectionType.slice(1);

    doc.setTextColor(...COLORS.white);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.text(`${sectionTitle} - Section Report`, margin, 38);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(`Generated ${formatReportDate(new Date().toISOString())}`, margin, 56);
    y = 96;
  }

  function drawSectionTitle(title) {
    ensureSpace(28);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(...COLORS.text);
    doc.text(title, margin, y);
    y += 6;
    doc.setDrawColor(...COLORS.primary);
    doc.setLineWidth(2);
    doc.line(margin, y, margin + 48, y);
    y += 18;
  }

  const lineHeight = 13;

  function drawColumns(leftValue, rightValue) {
    const colGap = 12;
    const colWidth = (contentWidth - colGap) / 2;
    const leftX = margin;
    const rightX = margin + colWidth + colGap;

    doc.setFont('courier', 'normal');
    doc.setFontSize(8.5);
    const leftLines = doc.splitTextToSize(leftValue, colWidth - 16);
    const rightLines = doc.splitTextToSize(rightValue, colWidth - 16);
    const blockHeight = 28 + Math.max(leftLines.length, rightLines.length) * lineHeight;

    ensureSpace(blockHeight + 4);

    doc.setFillColor(239, 246, 255);
    doc.roundedRect(leftX, y, colWidth, blockHeight, 4, 4, 'F');
    doc.setFillColor(236, 253, 245);
    doc.roundedRect(rightX, y, colWidth, blockHeight, 4, 4, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...COLORS.left);
    doc.text('LEFT', leftX + 10, y + 14);
    doc.setTextColor(...COLORS.right);
    doc.text('RIGHT', rightX + 10, y + 14);

    doc.setFont('courier', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...COLORS.text);
    leftLines.forEach((line, i) => doc.text(line, leftX + 10, y + 28 + i * lineHeight));
    rightLines.forEach((line, i) => doc.text(line, rightX + 10, y + 28 + i * lineHeight));

    y += blockHeight + 10;
    doc.setFont('helvetica', 'normal');
  }

  function drawDiffEntry(title, type, note, columnPairs) {
    const colors = TYPE_COLORS[type] || TYPE_COLORS.changed;
    ensureSpace(30);

    doc.setFillColor(...colors.header);
    doc.roundedRect(margin, y, contentWidth, 22, 4, 4, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(...COLORS.white);
    doc.text(title, margin + 10, y + 14);
    doc.setFontSize(7);
    doc.text(type.toUpperCase(), margin + contentWidth - 10, y + 14, { align: 'right' });
    y += 30;

    if (note) {
      ensureSpace(lineHeight);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(...colors.text);
      doc.text(note, margin, y);
      y += lineHeight + 4;
    }

    columnPairs.forEach((pair) => {
      if (pair.label) {
        ensureSpace(16);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(...COLORS.textMuted);
        doc.text(pair.label, margin, y);
        y += 14;
      }
      drawColumns(pair.left, pair.right);
    });

    doc.setDrawColor(...COLORS.border);
    doc.setLineWidth(0.5);
    doc.line(margin, y, margin + contentWidth, y);
    y += 14;
  }

  // Start building PDF
  drawHeaderBanner();

  drawSectionTitle('Section Summary');

  ensureSpace(50);
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(...COLORS.border);
  doc.setLineWidth(0.8);
  doc.roundedRect(margin, y, contentWidth, 40, 6, 6, 'FD');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.text);
  doc.text(`Total objects in section: ${filteredGroups.length}`, margin + 12, y + 20);

  y += 50;

  // Draw each object entry
  drawSectionTitle('Objects');

  filteredGroups.forEach((group, index) => {
    const columnPairs = [];
    let note = '';

    if (group.type === 'unchanged') {
      note = 'No differences found for this object.';
    } else if (group.type === 'added') {
      note = 'Object was added in the right array.';
      columnPairs.push({ left: '«missing»', right: formatValue(group.rightItem) });
    } else if (group.type === 'removed') {
      note = 'Object was removed from the right array.';
      columnPairs.push({ left: formatValue(group.leftItem), right: '«missing»' });
    } else if (group.type === 'changed') {
      group.diffs?.forEach((diff) => {
        columnPairs.push({
          label: `Path: ${diff.path.join('.') || 'root'}`,
          left: formatValue(diff.leftValue),
          right: formatValue(diff.rightValue),
        });
      });
    }

    drawDiffEntry(`${index + 1}. ${group.keyField} = ${group.keyValue}`, group.type, note, columnPairs);
  });

  addPageFooter();
  doc.save(fileName);
}
