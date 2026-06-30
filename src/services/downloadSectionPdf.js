import { jsPDF } from 'jspdf';

const COLORS = {
  primary: [79, 70, 229],
  primaryDark: [67, 56, 202],
  text: [15, 23, 42],
  textMuted: [100, 116, 139],
  border: [226, 232, 240],
  white: [255, 255, 255],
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
    ensureSpace(40);

    const typeColor = TYPE_COLORS[group.type] || TYPE_COLORS.changed;
    doc.setFillColor(...typeColor.header);
    doc.roundedRect(margin, y, contentWidth, 22, 4, 4, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(...COLORS.white);
    doc.text(`${index + 1}. ${group.keyField} = ${group.keyValue}`, margin + 10, y + 14);
    doc.setFontSize(7);
    doc.text(group.type.toUpperCase(), margin + contentWidth - 10, y + 14, { align: 'right' });
    y += 30;

    // Object status
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...COLORS.textMuted);

    if (group.type === 'added') {
      doc.text('Status: Object added in right JSON', margin + 10, y);
    } else if (group.type === 'removed') {
      doc.text('Status: Object removed from right JSON', margin + 10, y);
    } else if (group.type === 'unchanged') {
      doc.text('Status: No differences found', margin + 10, y);
    } else if (group.type === 'changed') {
      const diffCount = group.diffs ? group.diffs.length : 0;
      doc.text(`Status: ${diffCount} field(s) changed`, margin + 10, y);
      y += 12;

      // Show first few diffs
      if (group.diffs && group.diffs.length > 0) {
        const maxDiffsToShow = 3;
        for (let i = 0; i < Math.min(maxDiffsToShow, group.diffs.length); i += 1) {
          ensureSpace(12);
          const diff = group.diffs[i];
          doc.setTextColor(...COLORS.textMuted);
          doc.setFontSize(7.5);
          doc.text(`  • ${diff.type}: ${diff.path.join('.')}`, margin + 15, y);
          y += 10;
        }
        if (group.diffs.length > maxDiffsToShow) {
          ensureSpace(12);
          doc.text(`  ... and ${group.diffs.length - maxDiffsToShow} more`, margin + 15, y);
          y += 10;
        }
      }
    }

    y += 10;
  });

  addPageFooter();
  doc.save(fileName);
}
