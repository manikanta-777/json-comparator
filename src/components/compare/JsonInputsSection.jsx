export default function JsonInputsSection({
  leftJson,
  rightJson,
  onLeftJsonChange,
  onRightJsonChange,
  onSwap,
}) {
  return (
    <section className="inputs-section">
      <div className="panel pane pane-left">
        <div className="pane-header pane-header-left">
          <span className="pane-dot" aria-hidden="true" />
          <label htmlFor="leftJson" className="pane-label">Left JSON</label>
        </div>
        <textarea
          id="leftJson"
          className="json-editor"
          value={leftJson}
          onChange={(event) => onLeftJsonChange(event.target.value)}
          spellCheck={false}
          placeholder='{ "key": "value" }'
        />
      </div>

      <div className="swap-column">
        <button
          type="button"
          className="swap-button"
          onClick={onSwap}
          title="Swap left and right JSON"
          aria-label="Swap left and right JSON"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
            <path d="M7 16V4M7 4L3 8M7 4l4 4" />
            <path d="M17 8v12M17 20l4-4M17 20l-4-4" />
          </svg>
        </button>
      </div>

      <div className="panel pane pane-right">
        <div className="pane-header pane-header-right">
          <span className="pane-dot" aria-hidden="true" />
          <label htmlFor="rightJson" className="pane-label">Right JSON</label>
        </div>
        <textarea
          id="rightJson"
          className="json-editor"
          value={rightJson}
          onChange={(event) => onRightJsonChange(event.target.value)}
          spellCheck={false}
          placeholder='{ "key": "updated" }'
        />
      </div>
    </section>
  );
}
