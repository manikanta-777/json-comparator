import { useState } from 'react';
import { PRIMARY_KEY_RULES_PLACEHOLDER, SAMPLE_PRIMARY_KEY_RULES } from '../../constants/defaults';

export default function CompareControls({
  compareMode,
  onCompareModeChange,
  primaryKeyRules,
  onPrimaryKeyRulesChange,
  compareFields,
  onCompareFieldsChange,
  ignoreFields,
  onIgnoreFieldsChange,
  ignoreLeftMissingRightNull,
  onIgnoreLeftMissingRightNullChange,
}) {
  const [showSampleRules, setShowSampleRules] = useState(false);
  return (
    <section className="panel panel-settings">
      <div className="panel-header">
        <h2 className="panel-title">Comparison settings</h2>
        <p className="panel-subtitle">Choose mode, key rules, and field filters before comparing.</p>
      </div>
      <div className="panel-body compare-controls">
        <div className="field-group field-group-mode">
          <label className="field-label">Comparison mode</label>
          <div className="mode-options">
            <label className={`mode-card${compareMode === 'object' ? ' active' : ''}`}>
              <input
                type="radio"
                name="compareMode"
                value="object"
                checked={compareMode === 'object'}
                onChange={() => onCompareModeChange('object')}
              />
              <span className="mode-card-title">Single object</span>
              <span className="mode-card-desc">Compare two JSON objects field by field</span>
            </label>
            <label className={`mode-card${compareMode === 'array' ? ' active' : ''}`}>
              <input
                type="radio"
                name="compareMode"
                value="array"
                checked={compareMode === 'array'}
                onChange={() => onCompareModeChange('array')}
              />
              <span className="mode-card-title">Array of objects</span>
              <span className="mode-card-desc">Match items by configurable primary key rules</span>
            </label>
          </div>
        </div>

        {compareMode === 'array' && (
          <div className="field-group field-group-full">
            <label className="field-label" htmlFor="primaryKeyRules">Primary key rules</label>
            <textarea
              id="primaryKeyRules"
              className="input-code"
              value={primaryKeyRules}
              onChange={(event) => onPrimaryKeyRulesChange(event.target.value)}
              rows={5}
              placeholder={PRIMARY_KEY_RULES_PLACEHOLDER}
            />
            <p className="helper-text">
              Use rules to resolve the key field for each object. Add a default rule for objects that do not match any condition.
            </p>
            <button
              type="button"
              className="sample-rules-toggle"
              onClick={() => setShowSampleRules((current) => !current)}
              aria-expanded={showSampleRules}
            >
              {showSampleRules ? 'Hide sample rules' : 'Show sample rules'}
            </button>
            {showSampleRules && (
              <div className="sample-rules-box">
                <p className="sample-rules-box-title">Sample primary key rules</p>
                <ol className="sample-rules-list">
                  {SAMPLE_PRIMARY_KEY_RULES.map((sample) => (
                    <li key={sample.title}>
                      <strong>{sample.title}:</strong> <code>{sample.rule}</code>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        )}

        <div className="field-group">
          <label className="field-label" htmlFor="compareFields">Fields to compare</label>
          <textarea
            id="compareFields"
            className="input-code"
            value={compareFields}
            onChange={(event) => onCompareFieldsChange(event.target.value)}
            rows={3}
            placeholder="address.city, metadata.type (comma or newline separated)"
          />
          <p className="helper-text">
            Leave blank to compare all fields. Use dot notation for nested paths.
          </p>
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor="ignoreFields">Fields to ignore</label>
          <textarea
            id="ignoreFields"
            className="input-code"
            value={ignoreFields}
            onChange={(event) => onIgnoreFieldsChange(event.target.value)}
            rows={3}
            placeholder="updatedAt, _internal (comma or newline separated)"
          />
          <p className="helper-text">
            Ignored fields are skipped even when comparing all fields.
          </p>
        </div>

        <div className="field-group">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={ignoreLeftMissingRightNull}
              onChange={(event) => onIgnoreLeftMissingRightNullChange(event.target.checked)}
            />
            <span>Ignore when one field is missing and the other is null</span>
          </label>
          <p className="helper-text">
            When enabled, differences where a field is missing on one side and null on the other will be ignored.
          </p>
        </div>
      </div>
    </section>
  );
}
