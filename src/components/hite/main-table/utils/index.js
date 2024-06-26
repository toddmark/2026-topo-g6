export const IfTypeIsDate = (value) => {
  return value instanceof Date || value === "Date" || value === Date;
};
