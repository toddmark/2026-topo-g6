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
      credentialList: [
        {
          type: "array",
          trigger: "change",
          validator: (rule, value, callback) => {
            const isIpRangeRole = vm.$isIpRangeRole();

            // 网段限定角色，凭据不能为空
            if (isIpRangeRole && value.length === 0) {
              callback(new Error("不能为空"));
            } else {
              callback();
            }
          },
        },
      ],
    };
  }

  return defaultRules;
};
