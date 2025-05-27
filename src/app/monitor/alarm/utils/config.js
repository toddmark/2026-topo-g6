export const getVideoDialogCfg = () => {
  return {
    visible: false,
  };
};

export const formatIpCollectedValue = (args = {}) => {
  let { value } = args;

  value = value != null && value != "" ? value : {};

  value.variable =
    value.variable != null && value.variable != "" ? value.variable : {};

  return value;
};

export const formatCollectedValue = (args = {}) => {
  let { value } = args;

  value = value != null && value != "" ? JSON.parse(value) : {};

  value.variable =
    value.variable != null && value.variable != ""
      ? JSON.parse(value.variable)
      : {};

  return value;
};
