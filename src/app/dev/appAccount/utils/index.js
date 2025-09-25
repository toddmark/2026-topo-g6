export const getReqData = (args = {}) => {
  const { vm } = args;
  const reqData = {
    ...vm.form,
    type: "2",
    tokenSeconds: 0,
    roleIdList: [],
  };

  for (let i = 0; i < vm.form.tableRoleSelected.length; i++) {
    reqData.roleIdList.push(vm.form.tableRoleSelected[i].id);
  }

  return reqData;
};
