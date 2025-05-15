import { ipRangesValidator } from "./validator";

export const getRules = ({ vm }) => {
  const { disabled } = vm;
  let defaultRules = {};

  if (!disabled) {
    defaultRules = {
      label: [{ required: true, message: "不能为空", trigger: "blur" }],
      ipRanges: [
        {
          type: "array",
          message: "不能为空",
          validator: (rule, value, callback) =>
            ipRangesValidator({ rule, value: vm.plan.ipRanges, callback, vm }),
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
