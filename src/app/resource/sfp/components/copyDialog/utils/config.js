export const getDefaultRules = () => {
  return {
    model: [{ required: true, message: "不能为空", trigger: "change" }],
  };
};
