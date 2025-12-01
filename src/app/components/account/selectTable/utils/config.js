export const getTableConfig = (args = {}) => {
  const { vm } = args;
  const selectMode = vm.disabled ? false : "multi";

  const tableConfig = {
    selectMode,
    propHeight: "100%",
    columns: [
      {
        name: "name",
        label: "账户",
        width: 100,
        type: "router",
        router: { name: "accountInfo", params: "id" },
      },
      {
        name: "status",
        label: "状态",
        width: 80,
        type: "template",
        enum: "sso_account_status",
        widthFixed: true,
      },
      { name: "mobile", label: "手机号", width: 80 },
      { name: "email", label: "邮件", width: 80 },
      {
        name: "userName",
        label: "人员",
        search: false,
        sortable: false,
        width: 100,
        type: "router",
        router: {
          name: "personDetail",
          params: { paramKey: "id", key: "userId" },
        },
      },
      { name: "description", label: "描述", width: 100, sortable: false },
    ],
    total: 0,
  };

  if (!vm.disabled) {
    tableConfig.operation = {
      width: 100,
      actions: [
        { name: "delete", label: "删除", icon: "delete", act: vm.singleDel },
      ],
    };
  }

  return tableConfig;
};

export const getDialogConfig = (args = {}) => {
  const { vm } = args;

  return {
    visible: false,
    selectedAccountIds: [],
  };
};
