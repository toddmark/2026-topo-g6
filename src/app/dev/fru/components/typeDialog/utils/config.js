export const getRules = ({ disabled }) => {
  if (disabled) {
    return {};
  } else {
    return {
      fruType: [{ required: true, message: "不能为空", trigger: "change" }],
      priority: [{ required: true, message: "不能为空", trigger: "change" }],
      typeExpression: [
        { required: true, message: "不能为空", trigger: "change" },
      ],
      typeContent: [{ required: true, message: "不能为空", trigger: "change" }],
    };
  }
};

export const getDefaultForm = () => {
  return {
    fruType: 1,
    priority: 1,
    typeExpression: "",
    typeContent: "",
    fruFileCode: "",
  };
};

export const getTestTypeDialogCfg = () => {
  return {
    visible: false,
    data: void 0,
    hideMap: void 0,
  };
};
