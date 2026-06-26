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

export function downloadObjectDiffPdf(group, fileName) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const margin = 40;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const contentWidth = pageWidth - margin * 2;
  const footerY = pageHeight - 28;
  const lineHeight = 13;
  let y = 0;

  function addPageFooter() {
    doc.setDrawColor(...COLORS.border);
    doc.setLineWidth(0.5);
    doc.line(margin, footerY - 8, pageWidth - margin, footerY - 8);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...COLORS.textMuted);
    doc.text('Object Difference Report', margin, footerY);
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

    doc.setTextColor(...COLORS.white);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.text('Object Difference Report', margin, 38);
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

  function drawDiffEntry(title, type) {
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
  }

  // Start building PDF
  drawHeaderBanner();

  drawSectionTitle('Object Information');
  const objectMetadata = [
    `Key Field: ${group.keyField}`,
    `Key Value: ${group.keyValue}`,
    `Type: ${group.type.charAt(0).toUpperCase() + group.type.slice(1)}`,
  ];

  const rowHeight = 22;
  const boxHeight = objectMetadata.length * rowHeight + 16;
  ensureSpace(boxHeight + 8);

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(...COLORS.border);
  doc.setLineWidth(0.8);
  doc.roundedRect(margin, y, contentWidth, boxHeight, 6, 6, 'FD');

  let rowY = y + 20;
  objectMetadata.forEach((text) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...COLORS.text);
    doc.text(text, margin + 12, rowY);
    rowY += rowHeight;
  });

  y += boxHeight + 20;

  // Draw left and right objects
  drawSectionTitle('Object Comparison');
  drawColumns(
    JSON.stringify(group.leftItem, null, 2),
    JSON.stringify(group.rightItem, null, 2)
  );

  // Draw diffs if changed
  if (group.type === 'changed' && group.diffs && group.diffs.length > 0) {
    drawSectionTitle('Field-level Differences');

    group.diffs.forEach((diff) => {
      drawDiffEntry(`${diff.path.join('.')}`, diff.type);
      drawColumns(formatValue(diff.leftValue), formatValue(diff.rightValue));
    });
  }

  addPageFooter();
  doc.save(fileName);
}
