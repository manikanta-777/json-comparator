import { FIELD_COMPARATOR_PRESETS } from '../constants/fieldComparatorPresets';

export const PDF_COLORS = {
  primary: [79, 70, 229],
  primaryDark: [67, 56, 202],
  text: [15, 23, 42],
  textMuted: [100, 116, 139],
  border: [226, 232, 240],
  white: [255, 255, 255],
  left: [37, 99, 235],
  right: [5, 150, 105],
  mismatchBg: [254, 226, 226],
  matchBg: [236, 253, 245],
};

export const PDF_TYPE_COLORS = {
  unchanged: { header: [16, 185, 129], text: [6, 95, 70] },
  changed: { header: [234, 179, 8], text: [146, 64, 14] },
  added: { header: [14, 165, 233], text: [7, 89, 133] },
  removed: { header: [239, 68, 68], text: [153, 27, 27] },
};

export function formatReportDate(isoString) {
  return new Date(isoString).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export function buildComparisonSettingsRows(settings = {}) {
  const leftName = settings.leftObjectName || 'Left';
  const rightName = settings.rightObjectName || 'Right';

  const customComparatorSummary = settings.fieldComparatorRules?.length
    ? settings.fieldComparatorRules
        .map((rule) => {
          const logic = rule.logicSource === 'custom' ? 'custom' : rule.presetId;
          const matchBy = rule.matchBy === 'fieldName' ? 'field name' : 'exact path';
          return `${rule.fieldPath} (${logic}, ${matchBy})`;
        })
        .join('\n')
    : 'None';

  const rows = [
    ['Comparison mode', settings.compareMode === 'array' ? 'Array of objects' : 'Single object'],
    ['Left object name', leftName],
    ['Right object name', rightName],
    ['Primary key rules', settings.compareMode === 'array' ? (settings.primaryKeyRules || 'N/A') : 'N/A'],
    ['Fields compared', settings.compareFieldsRaw || 'All fields'],
    ['Fields ignored', settings.ignoreFieldsRaw || 'None'],
    [
      'Ignore missing vs null',
      settings.ignoreLeftMissingRightNull ? 'Yes' : 'No',
    ],
    ['Custom field comparators', customComparatorSummary],
  ];

  return rows;
}

export function getPresetLabel(presetId) {
  return FIELD_COMPARATOR_PRESETS.find((preset) => preset.id === presetId)?.label || presetId;
}

export function createPdfLayout(doc) {
  const margin = 40;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const contentWidth = pageWidth - margin * 2;
  const footerY = pageHeight - 28;
  const lineHeight = 13;
  let pageNumber = 1;
  let y = 0;

  function addPageFooter(footerLabel) {
    doc.setDrawColor(...PDF_COLORS.border);
    doc.setLineWidth(0.5);
    doc.line(margin, footerY - 8, pageWidth - margin, footerY - 8);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...PDF_COLORS.textMuted);
    doc.text(footerLabel, margin, footerY);
    doc.text(`Page ${pageNumber}`, pageWidth - margin, footerY, { align: 'right' });
  }

  function newPage(footerLabel) {
    addPageFooter(footerLabel);
    doc.addPage();
    pageNumber += 1;
    y = margin;
  }

  function ensureSpace(height, footerLabel) {
    if (y + height > footerY - 16) {
      newPage(footerLabel);
    }
  }

  function drawHeaderBanner(title, generatedAt) {
    doc.setFillColor(...PDF_COLORS.primary);
    doc.rect(0, 0, pageWidth, 72, 'F');
    doc.setFillColor(...PDF_COLORS.primaryDark);
    doc.circle(pageWidth - 40, -10, 60, 'F');

    doc.setTextColor(...PDF_COLORS.white);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.text(title, margin, 38);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(`Generated ${formatReportDate(generatedAt)}`, margin, 56);
    y = 96;
  }

  function drawSectionTitle(title, footerLabel) {
    ensureSpace(28, footerLabel);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(...PDF_COLORS.text);
    doc.text(title, margin, y);
    y += 6;
    doc.setDrawColor(...PDF_COLORS.primary);
    doc.setLineWidth(2);
    doc.line(margin, y, margin + 48, y);
    y += 18;
  }

  function drawMetadataGrid(settings, footerLabel) {
    const rows = buildComparisonSettingsRows(settings);
    const labelWidth = 118;
    const baseRowHeight = 22;
    const extraLineHeight = 13;
    const valueFontSize = 9;
    const valueMaxWidth = contentWidth - labelWidth - 24;

    doc.setFontSize(valueFontSize);
    const rowMeta = rows.map(([label, value]) => {
      const valueLines = doc.splitTextToSize(String(value), valueMaxWidth);
      const rowHeight = baseRowHeight + (valueLines.length - 1) * extraLineHeight;
      return { label, valueLines, rowHeight };
    });

    const boxHeight = rowMeta.reduce((sum, row) => sum + row.rowHeight, 0) + 16;
    ensureSpace(boxHeight + 8, footerLabel);

    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(...PDF_COLORS.border);
    doc.setLineWidth(0.8);
    doc.roundedRect(margin, y, contentWidth, boxHeight, 6, 6, 'FD');

    let rowY = y + 20;
    rowMeta.forEach(({ label, valueLines, rowHeight }) => {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(...PDF_COLORS.textMuted);
      doc.text(label, margin + 12, rowY);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(...PDF_COLORS.text);
      doc.text(valueLines, margin + labelWidth, rowY);
      rowY += rowHeight;
    });

    y += boxHeight + 20;
  }

  function measureHighlightedSegments(segments, maxWidth) {
    doc.setFont('courier', 'normal');
    doc.setFontSize(8.5);

    let lines = 1;
    let xPos = 0;

    segments.forEach(({ text }) => {
      for (let index = 0; index < text.length; index += 1) {
        const char = text[index];
        if (char === '\n') {
          lines += 1;
          xPos = 0;
          continue;
        }

        const charWidth = doc.getTextWidth(char);
        if (xPos + charWidth > maxWidth) {
          lines += 1;
          xPos = charWidth;
        } else {
          xPos += charWidth;
        }
      }
    });

    return lines * lineHeight;
  }

  function drawHighlightedSegments(x, startY, maxWidth, segments) {
    doc.setFont('courier', 'normal');
    doc.setFontSize(8.5);

    let xPos = x;
    let yPos = startY;

    segments.forEach(({ text, equal }) => {
      for (let index = 0; index < text.length; index += 1) {
        const char = text[index];

        if (char === '\n') {
          xPos = x;
          yPos += lineHeight;
          continue;
        }

        const charWidth = doc.getTextWidth(char);
        if (xPos + charWidth > x + maxWidth) {
          xPos = x;
          yPos += lineHeight;
        }

        if (!equal) {
          doc.setFillColor(...PDF_COLORS.mismatchBg);
          doc.rect(xPos, yPos - 9, charWidth + 0.5, 11, 'F');
        } else {
          doc.setFillColor(...PDF_COLORS.matchBg);
          doc.rect(xPos, yPos - 9, charWidth + 0.5, 11, 'F');
        }

        doc.setTextColor(...PDF_COLORS.text);
        doc.text(char, xPos, yPos);
        xPos += charWidth;
      }
    });

    return yPos + lineHeight;
  }

  function drawValueColumns(leftValue, rightValue, labels, footerLabel) {
    const leftLabel = labels.left || 'Left';
    const rightLabel = labels.right || 'Right';
    const colGap = 12;
    const colWidth = (contentWidth - colGap) / 2;
    const leftX = margin;
    const rightX = margin + colWidth + colGap;
    const textWidth = colWidth - 16;

    const leftHeight = measureHighlightedSegments(leftValue.segments, textWidth);
    const rightHeight = measureHighlightedSegments(rightValue.segments, textWidth);
    const blockHeight = 28 + Math.max(leftHeight, rightHeight);

    ensureSpace(blockHeight + 4, footerLabel);

    doc.setFillColor(239, 246, 255);
    doc.roundedRect(leftX, y, colWidth, blockHeight, 4, 4, 'F');
    doc.setFillColor(236, 253, 245);
    doc.roundedRect(rightX, y, colWidth, blockHeight, 4, 4, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...PDF_COLORS.left);
    doc.text(leftLabel.toUpperCase(), leftX + 10, y + 14);
    doc.setTextColor(...PDF_COLORS.right);
    doc.text(rightLabel.toUpperCase(), rightX + 10, y + 14);

    const leftEndY = drawHighlightedSegments(leftX + 10, y + 28, textWidth, leftValue.segments);
    const rightEndY = drawHighlightedSegments(rightX + 10, y + 28, textWidth, rightValue.segments);
    y += blockHeight + 10;
    doc.setFont('helvetica', 'normal');

    return Math.max(leftEndY, rightEndY);
  }

  function drawPlainColumns(leftText, rightText, labels, footerLabel) {
    const leftLabel = labels.left || 'Left';
    const rightLabel = labels.right || 'Right';
    const colGap = 12;
    const colWidth = (contentWidth - colGap) / 2;
    const leftX = margin;
    const rightX = margin + colWidth + colGap;

    doc.setFont('courier', 'normal');
    doc.setFontSize(8.5);
    const leftLines = doc.splitTextToSize(leftText, colWidth - 16);
    const rightLines = doc.splitTextToSize(rightText, colWidth - 16);
    const blockHeight = 28 + Math.max(leftLines.length, rightLines.length) * lineHeight;

    ensureSpace(blockHeight + 4, footerLabel);

    doc.setFillColor(239, 246, 255);
    doc.roundedRect(leftX, y, colWidth, blockHeight, 4, 4, 'F');
    doc.setFillColor(236, 253, 245);
    doc.roundedRect(rightX, y, colWidth, blockHeight, 4, 4, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...PDF_COLORS.left);
    doc.text(leftLabel.toUpperCase(), leftX + 10, y + 14);
    doc.setTextColor(...PDF_COLORS.right);
    doc.text(rightLabel.toUpperCase(), rightX + 10, y + 14);

    doc.setFont('courier', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...PDF_COLORS.text);
    leftLines.forEach((line, index) => doc.text(line, leftX + 10, y + 28 + index * lineHeight));
    rightLines.forEach((line, index) => doc.text(line, rightX + 10, y + 28 + index * lineHeight));

    y += blockHeight + 10;
    doc.setFont('helvetica', 'normal');
  }

  function drawDiffEntry(title, type, note, columnPairs, labels, footerLabel, highlightValues = true) {
    const colors = PDF_TYPE_COLORS[type] || PDF_TYPE_COLORS.changed;
    ensureSpace(30, footerLabel);

    doc.setFillColor(...colors.header);
    doc.roundedRect(margin, y, contentWidth, 22, 4, 4, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(...PDF_COLORS.white);
    doc.text(title, margin + 10, y + 14);
    doc.setFontSize(7);
    doc.text(type.toUpperCase(), margin + contentWidth - 10, y + 14, { align: 'right' });
    y += 30;

    if (note) {
      ensureSpace(lineHeight, footerLabel);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(...colors.text);
      doc.text(note, margin, y);
      y += lineHeight + 4;
    }

    columnPairs.forEach((pair) => {
      if (pair.label) {
        ensureSpace(16, footerLabel);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(...PDF_COLORS.textMuted);
        doc.text(pair.label, margin, y);
        y += 14;
      }

      if (highlightValues && pair.leftSegments && pair.rightSegments) {
        drawValueColumns(
          { segments: pair.leftSegments },
          { segments: pair.rightSegments },
          labels,
          footerLabel
        );
      } else {
        drawPlainColumns(pair.left, pair.right, labels, footerLabel);
      }
    });

    doc.setDrawColor(...PDF_COLORS.border);
    doc.setLineWidth(0.5);
    doc.line(margin, y, margin + contentWidth, y);
    y += 14;
  }

  return {
    margin,
    pageWidth,
    contentWidth,
    footerY,
    lineHeight,
    get y() {
      return y;
    },
    set y(value) {
      y = value;
    },
    get pageNumber() {
      return pageNumber;
    },
    addPageFooter,
    ensureSpace,
    drawHeaderBanner,
    drawSectionTitle,
    drawMetadataGrid,
    drawValueColumns,
    drawPlainColumns,
    drawDiffEntry,
  };
}
