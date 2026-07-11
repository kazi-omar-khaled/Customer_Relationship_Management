const TemplateSelector = ({ templates, onSelect }) => {
  return (
    <select
      className="input !w-auto"
      defaultValue=""
      onChange={(e) => {
        const selected = templates.find((t) => t._id === e.target.value);
        if (selected) onSelect(selected);
      }}
    >
      <option value="">Insert Template</option>
      {templates.map((t) => (
        <option key={t._id} value={t._id}>
          {t.name} ({t.category})
        </option>
      ))}
    </select>
  );
};

export default TemplateSelector;
