export const getTableConfig = (args = {}) => {
  const { vm } = args;
  const selectMode = vm.disabled ? false : "multi";

  const tableConfig = {
    selectMode,
    propHeight: "100%",
    columns: [
      {
        name: "label",
        label: "角色",
        width: 20,
        type: "router",
        router: { name: "roleInfo", params: "id" },
      },
      { name: "description", label: "描述", width: 20, sortable: false },
      {
        name: "flag",
        label: "标记",
        type: "enum",
        enum: "system_flag",
        width: 80,
        widthFixed: true,
      },
      { name: "type", label: "权限模板", type: "template", width: 100, widthFixed: true,
      },
      {
        name: "updatedTime",
        label: "更新时间",
        type: Date,
        width: 180,
        widthFixed: true,
      },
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

export const getRoleDialogConfig = (args = {}) => {
  const { vm } = args;

  return {
    visible: false,
    selectedRoleIds: [],
  };
};
