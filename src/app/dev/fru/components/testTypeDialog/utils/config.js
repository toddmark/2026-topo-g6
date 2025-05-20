export const getRules = () => {
  return {
    input: [{ required: true, message: "不能为空", trigger: "change" }],
  };
};

export const getDefaultForm = () => {
  return {
    input: "",
  };
};
