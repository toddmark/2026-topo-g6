export const getFormRules = (args = {}) => {
  const { isConditionsRequired } = args;

  const rules = {
    name: [
      {
        required: true,
        message:
          "标识不能为空，要求以字母开头，仅可以包含字母、数字、下划线，长度限制3-20个字符",
        trigger: "blur",
        pattern: "^[a-zA-Z][a-zA-Z0-9_]{2,19}$",
      },
    ],
    protocol: [{ required: true, message: "不能为空", trigger: "blur" }],
    conditions: [
      {
        required: isConditionsRequired,
        type: "array",
        message: "不能为空",
        trigger: "change",
      },
    ],
    "parameters.username": [
      { required: true, message: "不能为空", trigger: "change" },
    ],
    "parameters.port": [
      { required: true, message: "不能为空", trigger: "change" },
    ],
  };

  return rules;
};

export const protocolOptions = Object.freeze([
  {
    label: "SSH-1",
    value: "1",
  },
  {
    label: "SSH-2",
    value: "2",
  },
  {
    label: "自动",
    value: "-1",
  },
]);
