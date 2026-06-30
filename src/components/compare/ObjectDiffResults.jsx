import SummaryStats from '../common/SummaryStats';
import { computeObjectStats } from '../../utils/diffStats';
import { downloadSectionPdf } from '../../services/downloadSectionPdf';
import ObjectDiffAccordion from './ObjectDiffAccordion';
import ObjectDiffTabs from './ObjectDiffTabs';

export default function ObjectDiffResults({
  groupedDiffs,
  activeObjectTab,
  onTabChange,
  comparisonSettings,
}) {
  const filteredGroups = groupedDiffs.filter(
    (group) => activeObjectTab === 'all' || group.type === activeObjectTab
  );
  const stats = computeObjectStats(groupedDiffs);
  const leftLabel = comparisonSettings.leftObjectName;
  const rightLabel = comparisonSettings.rightObjectName;

  const handleDownloadSection = () => {
    const fileName = `section-${activeObjectTab}-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.pdf`;
    downloadSectionPdf(filteredGroups, activeObjectTab, fileName, comparisonSettings);
  };

  return (
    <section className="panel panel-results diff-result">
      <div className="panel-header panel-header-results">
        <div>
          <h2 className="panel-title">Object differences</h2>
          <p className="panel-subtitle">
            {filteredGroups.length} of {groupedDiffs.length} objects shown
          </p>
        </div>
        {activeObjectTab !== 'all' && filteredGroups.length > 0 && (
          <button
            type="button"
            className="section-download-btn"
            onClick={handleDownloadSection}
            title="Download this section as PDF"
          >
            ⬇ PDF
          </button>
        )}
      </div>
      <div className="panel-body">
        <SummaryStats stats={stats} mode="array" />
        <ObjectDiffTabs activeTab={activeObjectTab} onTabChange={onTabChange} />
        <div className="accordion-list">
          {filteredGroups.length > 0 ? (
            filteredGroups.map((group) => (
              <ObjectDiffAccordion
                key={`${group.keyField}-${group.keyValue}`}
                group={group}
                leftLabel={leftLabel}
                rightLabel={rightLabel}
                comparisonSettings={comparisonSettings}
              />
            ))
          ) : (
            <p className="empty-filter-message">No objects match the selected filter.</p>
          )}
        </div>
      </div>
    </section>
  );
}
