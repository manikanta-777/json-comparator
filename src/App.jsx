import AppFooter from './components/layout/AppFooter';
import './App.css';
import CompareActions from './components/compare/CompareActions';
import CompareControls from './components/compare/CompareControls';
import DiffResultsSection from './components/compare/DiffResultsSection';
import JsonInputsSection from './components/compare/JsonInputsSection';
import StatusMessage from './components/common/StatusMessage';
import AppHeader from './components/layout/AppHeader';
import { useJsonCompare } from './hooks/useJsonCompare';

export default function App() {
  const {
    leftJson,
    setLeftJson,
    rightJson,
    setRightJson,
    diffs,
    groupedDiffs,
    error,
    compareMode,
    setCompareMode,
    primaryKeyRules,
    setPrimaryKeyRules,
    compareFields,
    setCompareFields,
    ignoreFields,
    setIgnoreFields,
    ignoreLeftMissingRightNull,
    setIgnoreLeftMissingRightNull,
    activeObjectTab,
    setActiveObjectTab,
    handleCompare,
    handleDownloadReport,
    handleSwap,
    canDownloadReport,
  } = useJsonCompare();

  return (
    <div className="app-page">
      <div className="app-shell">
        <AppHeader />

        <main className="app-main">
          <CompareControls
            compareMode={compareMode}
            onCompareModeChange={setCompareMode}
            primaryKeyRules={primaryKeyRules}
            onPrimaryKeyRulesChange={setPrimaryKeyRules}
            compareFields={compareFields}
            onCompareFieldsChange={setCompareFields}
            ignoreFields={ignoreFields}
            onIgnoreFieldsChange={setIgnoreFields}
            ignoreLeftMissingRightNull={ignoreLeftMissingRightNull}
            onIgnoreLeftMissingRightNullChange={setIgnoreLeftMissingRightNull}
          />

          <JsonInputsSection
            leftJson={leftJson}
            rightJson={rightJson}
            onLeftJsonChange={setLeftJson}
            onRightJsonChange={setRightJson}
            onSwap={handleSwap}
          />

          <CompareActions
            onCompare={handleCompare}
            onDownloadReport={handleDownloadReport}
            canDownloadReport={canDownloadReport}
          />

          {error && <StatusMessage variant="error">{error}</StatusMessage>}

          <DiffResultsSection
            compareMode={compareMode}
            diffs={diffs}
            groupedDiffs={groupedDiffs}
            error={error}
            activeObjectTab={activeObjectTab}
            onTabChange={setActiveObjectTab}
          />
        </main>

        <AppFooter />
      </div>
    </div>
  );
}
