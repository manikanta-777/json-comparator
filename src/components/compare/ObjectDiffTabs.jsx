import { OBJECT_DIFF_TABS } from '../../constants/defaults';

export default function ObjectDiffTabs({ activeTab, onTabChange }) {
  return (
    <div className="tab-bar">
      {OBJECT_DIFF_TABS.map((tab) => (
        <button
          key={tab.key}
          type="button"
          className={`tab-button${activeTab === tab.key ? ' active' : ''}`}
          onClick={() => onTabChange(tab.key)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
