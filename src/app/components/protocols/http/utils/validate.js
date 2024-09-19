export const isUsernameRequired = ({ form }) => {
  const required = !["Nginx", "Nacos"].includes(form.resource);
  return required;
};

export const checkParamsUsername =
  ({ form }) =>
  (rule, value, callback) => {
    if (isUsernameRequired({ form })) {
      if (value == null || value == "") {
        callback(new Error("请输入用户名"));
      } else {
        callback();
      }
    } else {
      callback();
    }
  };
