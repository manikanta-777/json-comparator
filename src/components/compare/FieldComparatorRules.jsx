import { useState } from 'react';
import {
  createEmptyFieldComparatorRule,
  CUSTOM_LOGIC_PLACEHOLDER,
  FIELD_COMPARATOR_PRESETS,
  SAMPLE_FIELD_COMPARATOR_RULE,
} from '../../constants/fieldComparatorPresets';

function FieldComparatorRuleRow({ rule, onChange, onRemove }) {
  const selectedPreset = FIELD_COMPARATOR_PRESETS.find((preset) => preset.id === rule.presetId);

  return (
    <div className="field-comparator-rule">
      <div className="field-comparator-rule-header">
        <strong className="field-comparator-rule-title">Field rule</strong>
        <button type="button" className="field-comparator-remove-btn" onClick={onRemove}>
          Remove
        </button>
      </div>

      <div className="field-comparator-rule-grid">
        <div className="field-group">
          <label className="field-label" htmlFor={`field-path-${rule.id}`}>Field path or name</label>
          <input
            id={`field-path-${rule.id}`}
            className="input-text"
            value={rule.fieldPath}
            onChange={(event) => onChange({ ...rule, fieldPath: event.target.value })}
            placeholder="_source.KeySPGDeliveryPlatformChanged"
          />
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor={`match-by-${rule.id}`}>Match by</label>
          <select
            id={`match-by-${rule.id}`}
            className="input-select"
            value={rule.matchBy}
            onChange={(event) => onChange({ ...rule, matchBy: event.target.value })}
          >
            <option value="exact">Exact path</option>
            <option value="fieldName">Field name only</option>
          </select>
          <p className="helper-text">
            {rule.matchBy === 'exact'
              ? 'Matches only this full dot path.'
              : 'Matches any path ending with this field name.'}
          </p>
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor={`logic-source-${rule.id}`}>Logic type</label>
          <select
            id={`logic-source-${rule.id}`}
            className="input-select"
            value={rule.logicSource}
            onChange={(event) => onChange({ ...rule, logicSource: event.target.value })}
          >
            <option value="preset">Pre-built logic</option>
            <option value="custom">Custom logic</option>
          </select>
        </div>

        {rule.logicSource === 'preset' ? (
          <div className="field-group field-group-full">
            <label className="field-label" htmlFor={`preset-${rule.id}`}>Pre-built logic</label>
            <select
              id={`preset-${rule.id}`}
              className="input-select"
              value={rule.presetId}
              onChange={(event) => onChange({ ...rule, presetId: event.target.value })}
            >
              {FIELD_COMPARATOR_PRESETS.map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.label}
                </option>
              ))}
            </select>
            {selectedPreset && (
              <div className="field-comparator-preset-info">
                <p className="helper-text">{selectedPreset.description}</p>
                <p className="helper-text">
                  Example: <code>{selectedPreset.example}</code>
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="field-group field-group-full">
            <label className="field-label" htmlFor={`custom-logic-${rule.id}`}>Custom logic</label>
            <textarea
              id={`custom-logic-${rule.id}`}
              className="input-code"
              value={rule.customLogic}
              onChange={(event) => onChange({ ...rule, customLogic: event.target.value })}
              rows={6}
              placeholder={CUSTOM_LOGIC_PLACEHOLDER}
            />
            <p className="helper-text">
              Provide an arrow function <code>(left, right) =&gt; boolean</code> or a function body that returns true when values should be treated as equal.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function FieldComparatorRules({ rules, onRulesChange }) {
  const [showPresetReference, setShowPresetReference] = useState(false);

  const updateRule = (ruleId, nextRule) => {
    onRulesChange(rules.map((rule) => (rule.id === ruleId ? nextRule : rule)));
  };

  const removeRule = (ruleId) => {
    onRulesChange(rules.filter((rule) => rule.id !== ruleId));
  };

  const addRule = () => {
    onRulesChange([...rules, createEmptyFieldComparatorRule()]);
  };

  const addSampleRule = () => {
    onRulesChange([
      ...rules,
      {
        ...createEmptyFieldComparatorRule(),
        ...SAMPLE_FIELD_COMPARATOR_RULE,
      },
    ]);
  };

  return (
    <section className="panel panel-field-comparators">
      <div className="panel-header">
        <h2 className="panel-title">Custom field comparators</h2>
        <p className="panel-subtitle">
          Override default equality for specific fields. Choose a pre-built logic or write your own per field.
        </p>
      </div>

      <div className="panel-body field-comparator-rules">
        {rules.length === 0 ? (
          <p className="field-comparator-empty">No custom field rules yet. Add one when a field needs special comparison logic.</p>
        ) : (
          <div className="field-comparator-rule-list">
            {rules.map((rule) => (
              <FieldComparatorRuleRow
                key={rule.id}
                rule={rule}
                onChange={(nextRule) => updateRule(rule.id, nextRule)}
                onRemove={() => removeRule(rule.id)}
              />
            ))}
          </div>
        )}

        <div className="field-comparator-actions">
          <button type="button" className="btn btn-secondary" onClick={addRule}>
            Add field rule
          </button>
          <button type="button" className="btn btn-secondary" onClick={addSampleRule}>
            Add sample rule
          </button>
          <button
            type="button"
            className="sample-rules-toggle"
            onClick={() => setShowPresetReference((current) => !current)}
            aria-expanded={showPresetReference}
          >
            {showPresetReference ? 'Hide pre-built logics' : 'Show pre-built logics'}
          </button>
        </div>

        {showPresetReference && (
          <div className="sample-rules-box">
            <p className="sample-rules-box-title">Available pre-built logics</p>
            <ul className="field-comparator-preset-list">
              {FIELD_COMPARATOR_PRESETS.map((preset) => (
                <li key={preset.id}>
                  <strong>{preset.label}</strong>
                  <span>{preset.description}</span>
                  <code>{preset.example}</code>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
