import { ipRangesValidator } from "./validator";

export const getDefaultPlan = ({ vm }) => {
  const { ifAddMode } = vm;
  let defaultPlan = {};

  if (ifAddMode) {
    defaultPlan = {
      label: "",
      mode: "res_comp",
      importMode: "manual",
      method: "direct",
      ipRanges: [],
      excludeIpRanges: [],
      metaClasses: [],
      excludeMetaClasses: [],
      depthLimit: 3,
    };
  }

  return defaultPlan;
};

export const getRules = ({ vm }) => {
  const { ifAddMode, ifEditMode, ifViewMode } = vm;
  let defaultRules = {};

  if (ifAddMode || ifEditMode) {
    defaultRules = {
      label: [{ required: true, message: "不能为空", trigger: "blur" }],
      ipRanges: [
        {
          type: "array",
          message: "不能为空",
          validator: (rule, value, callback) =>
            ipRangesValidator({ rule, value, callback, vm }),
        },
      ],
      metaClasses: [
        {
          required: true,
          type: "array",
          message: "不能为空",
          trigger: "change",
        },
      ],
    };
  }

  return defaultRules;
};

export const getAutoDiscoveryDialogCfg = () => {
  return {
    visible: false,
  };
};
