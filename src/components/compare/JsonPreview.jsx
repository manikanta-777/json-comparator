export default function JsonPreview({ value, highlightKeys, missingLabel }) {
  if (value === undefined) {
    return <div className="json-missing">{missingLabel}</div>;
  }

  const lines = JSON.stringify(value, null, 2).split('\n');
  const keyList = Array.from(highlightKeys);

  return (
    <div className="json-box">
      {lines.map((line, index) => {
        const shouldHighlight = keyList.some((key) => {
          return line.includes(`"${key}"`) || line.includes(`: ${JSON.stringify(key)}`) || line.includes(`${key}:`);
        });

        return (
          <div key={index} className={`json-line${shouldHighlight ? ' highlighted' : ''}`}>
            {line}
          </div>
        );
      })}
    </div>
  );
}
