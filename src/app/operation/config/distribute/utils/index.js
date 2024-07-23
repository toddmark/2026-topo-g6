export const setContent = ({ options, type, content }) => {
  const targetOption = options.find((opt) => opt.value === type);

  if (targetOption) {
    targetOption.content = content;
  }
};
