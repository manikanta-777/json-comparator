import { useState } from 'react';
import { DEFAULT_PRIMARY_KEY_RULES } from '../constants/defaults';
import {
  DEFAULT_LEFT_OBJECT_NAME,
  DEFAULT_RIGHT_OBJECT_NAME,
} from '../constants/objectNames';
import { SAMPLE_LEFT, SAMPLE_RIGHT } from '../constants/samples';
import { createComparisonReport } from '../services/createComparisonReport';
import { downloadReportPdf } from '../services/downloadReportPdf';
import { compareJson } from '../utils/compareJson';

export function useJsonCompare() {
  const [leftJson, setLeftJson] = useState(SAMPLE_LEFT);
  const [rightJson, setRightJson] = useState(SAMPLE_RIGHT);
  const [leftObjectName, setLeftObjectName] = useState(DEFAULT_LEFT_OBJECT_NAME);
  const [rightObjectName, setRightObjectName] = useState(DEFAULT_RIGHT_OBJECT_NAME);
  const [diffs, setDiffs] = useState([]);
  const [groupedDiffs, setGroupedDiffs] = useState(null);
  const [error, setError] = useState('');
  const [hasCompared, setHasCompared] = useState(false);
  const [compareMode, setCompareMode] = useState('object');
  const [primaryKeyRules, setPrimaryKeyRules] = useState(DEFAULT_PRIMARY_KEY_RULES);
  const [compareFields, setCompareFields] = useState('');
  const [ignoreFields, setIgnoreFields] = useState('');
  const [ignoreLeftMissingRightNull, setIgnoreLeftMissingRightNull] = useState(false);
  const [fieldComparatorRules, setFieldComparatorRules] = useState([]);
  const [activeObjectTab, setActiveObjectTab] = useState('all');

  const getComparisonSettings = () => ({
    leftObjectName: leftObjectName.trim() || DEFAULT_LEFT_OBJECT_NAME,
    rightObjectName: rightObjectName.trim() || DEFAULT_RIGHT_OBJECT_NAME,
    compareMode,
    primaryKeyRules,
    compareFieldsRaw: compareFields,
    ignoreFieldsRaw: ignoreFields,
    ignoreLeftMissingRightNull,
    fieldComparatorRules,
  });

  const resetResults = () => {
    setDiffs([]);
    setGroupedDiffs(null);
    setHasCompared(false);
    setActiveObjectTab('all');
  };

  const handleCompare = () => {
    try {
      const leftData = JSON.parse(leftJson);
      const rightData = JSON.parse(rightJson);
      setError('');
      setDiffs([]);
      setGroupedDiffs(null);
      setActiveObjectTab('all');

      const options = {
        primaryKeyRules,
        arrayObjectMode: compareMode === 'array',
        compareFieldsText: compareFields,
        ignoreFieldsText: ignoreFields,
        ignoreLeftMissingRightNull,
        fieldComparatorRules,
      };

      if (compareMode === 'array') {
        if (!Array.isArray(leftData) || !Array.isArray(rightData)) {
          throw new Error('Select array-of-objects mode only when both inputs are arrays.');
        }
        setGroupedDiffs(compareJson(leftData, rightData, options));
      } else {
        if (Array.isArray(leftData) || Array.isArray(rightData)) {
          throw new Error('Select array-of-objects mode when comparing array inputs.');
        }
        setDiffs(compareJson(leftData, rightData, options));
      }
      setHasCompared(true);
    } catch (err) {
      setDiffs([]);
      setGroupedDiffs(null);
      setHasCompared(false);
      setError(err instanceof SyntaxError ? `Invalid JSON: ${err.message}` : err.message);
    }
  };

  const handleDownloadReport = () => {
    const report = createComparisonReport({
      ...getComparisonSettings(),
      leftJson,
      rightJson,
      diffs,
      groupedDiffs,
    });
    const fileName = `json-compare-report-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.pdf`;
    downloadReportPdf(report, fileName);
  };

  const handleSwap = () => {
    setLeftJson(rightJson);
    setRightJson(leftJson);
    setLeftObjectName(rightObjectName);
    setRightObjectName(leftObjectName);
    setError('');
    resetResults();
  };

  return {
    leftJson,
    setLeftJson,
    rightJson,
    setRightJson,
    leftObjectName,
    setLeftObjectName,
    rightObjectName,
    setRightObjectName,
    diffs,
    groupedDiffs,
    error,
    hasCompared,
    compareMode,
    setCompareMode,
    primaryKeyRules,
    setPrimaryKeyRules,
    compareFields,
    setCompareFields,
    ignoreLeftMissingRightNull,
    setIgnoreLeftMissingRightNull,
    ignoreFields,
    setIgnoreFields,
    fieldComparatorRules,
    setFieldComparatorRules,
    activeObjectTab,
    setActiveObjectTab,
    comparisonSettings: getComparisonSettings(),
    handleCompare,
    handleDownloadReport,
    handleSwap,
    canDownloadReport: hasCompared && !error,
  };
}
