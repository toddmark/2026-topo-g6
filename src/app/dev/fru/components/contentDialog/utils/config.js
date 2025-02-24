export const getRules = ({ disabled }) => {
  if (disabled) {
    return {};
  } else {
    return {
      fruType: [{ required: true, message: "不能为空", trigger: "change" }],
      priority: [{ required: true, message: "不能为空", trigger: "change" }],
      propertyExpression: [
        { required: true, message: "不能为空", trigger: "change" },
      ],
      propertyContent: [
        { required: true, message: "不能为空", trigger: "change" },
      ],
      valueType: [{ required: true, message: "不能为空", trigger: "change" }],
    };
  }
};

export const getDefaultForm = () => {
  return {
    fruType: 1,
    priority: 1,
    propertyExpression: "",
    propertyContent: "",
    valueType: 1,
    valueContent: "",
    valueExtraConfig: [],
  };
};

export const getTestContentDialogCfg = () => {
  return {
    visible: false,
    data: void 0,
    hideMap: void 0,
  };
};

export const VALUE_TYPE_DICT = 2;
