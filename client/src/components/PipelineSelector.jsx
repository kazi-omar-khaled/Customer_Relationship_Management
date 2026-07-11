const PipelineSelector = ({ pipelines, selectedId, onChange }) => {
  return (
    <div className="flex items-center gap-3">
      <label className="text-sm font-medium text-gray-700">Pipeline:</label>
      <select
        value={selectedId}
        onChange={(e) => onChange(e.target.value)}
        className="input !w-auto min-w-[200px]"
      >
        {pipelines.map((p) => (
          <option key={p._id} value={p._id}>
            {p.name} {p.isDefault ? '(Default)' : ''}
          </option>
        ))}
      </select>
    </div>
  );
};

export default PipelineSelector;
