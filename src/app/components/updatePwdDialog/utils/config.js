import { validatePassword } from "@/utils/validate";

export const getDefaultForm = () => {
  return {
    oldPwd: "",
    newPwd: "",
    confirmedPwd: "",
    lastWrongOldPwd: null,
  };
};

const validateOldPwd = (rule, value, callback, { vm }) => {
  if (vm.form.lastWrongOldPwd === value) {
    callback(new Error("原始密码错误"));
  } else {
    callback();
  }
};

const checkConfirmPwd = (rule, value, callback, { vm }) => {
  if (value === "") {
    callback(new Error("请输入重复密码"));
  } else if (value !== vm.form.newPwd) {
    callback(new Error("重复密码与更改密码不一致！"));
  } else {
    callback();
  }
};

export const getRules = (args = {}) => {
  const { vm } = args;

  return {
    oldPwd: [
      { required: true, message: "不能为空", trigger: ["change", "blur"] },
      {
        validator: (rule, value, callback) =>
          validateOldPwd(rule, value, callback, { vm }),
        trigger: ["change", "blur"],
      },
    ],
    newPwd: [
      { required: true, message: "不能为空", trigger: ["change", "blur"] },
      { validator: validatePassword, trigger: ["change", "blur"] },
    ],
    confirmedPwd: [
      { required: true, message: "不能为空", trigger: ["change", "blur"] },
      {
        validator: (rule, value, callback) =>
          checkConfirmPwd(rule, value, callback, { vm }),
        trigger: ["change", "blur"],
      },
    ],
  };
};
