export const IfTypeIsDate = (value) => {
  return value instanceof Date || value === "Date" || value === Date;
};

export const getAdvancedSearchable = (args = {}) => {
  const { column } = args;

  // 如果advancedSearchable为boolean类型，则返回advancedSearchable，否则返回true
  const advancedSearchable =
    typeof column.advancedSearchable === "boolean"
      ? column.advancedSearchable
      : true;

  return advancedSearchable;
};
