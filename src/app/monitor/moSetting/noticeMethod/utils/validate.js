import { getArray } from "@/utils/index";

export const validateReceiveAccounts = ({ rule, value, callback, vm }) => {
  const accountIds = getArray(vm.form.accountIds);
  const accountGroupIds = getArray(vm.form.accountGroupIds);

  if (accountIds.length === 0 && accountGroupIds.length === 0) {
    callback("账户、账户组应至少选择一个");
  } else {
    vm.$refs.form.clearValidate(["accountIds", "accountGroupIds"]);
    callback();
  }
};
