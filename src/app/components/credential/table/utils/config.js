export const getTableConfig = (params = {}) => {
  const { vm, ifShowSelection } = params;
  const tableConfig = {
    selectMode: ifShowSelection ? "multi" : false,
    height: 500,
    columns: [
      {
        name: "name",
        label: "凭据标识",
        width: 100,
        type: "router",
        router: { name: "visitKeyDetail", params: "name" },
        sortable: false,
      },
      {
        name: "protocol",
        label: "协议类型",
        type: "enum",
        enum: "monitor_credential_protocol",
        width: 120,
        widthFixed: true,
        sortable: false,
      },
      {
        name: "resourceClass",
        label: "资源类型",
        type: "meta",
        width: 150,
        widthFixed: true,
        sortable: false,
      },
      {
        name: "conditions",
        label: "IP范围",
        type: "template",
        width: 100,
        sortable: false,
      },
      {
        name: "flag",
        label: "标记",
        type: "enum",
        enum: "system_flag",
        width: 80,
        widthFixed: true,
        sortable: false,
      },
    ],
  };

  if (ifShowSelection) {
    tableConfig.operation = {
      width: 80,
      actions: [
        {
          label: "编辑",
          icon: "edit",
          act: vm.edit,
        },
        {
          label: "删除",
          icon: "delete",
          act: vm.singleDel,
        },
      ],
    };
  }

  return tableConfig;
};

export const getCredDialogCfg = () => {
  return {
    visible: false,
    name: "",
  };
};

export const getSelectCredDialogCfg = () => {
  return {
    visible: false,
    selectedIds: [],
  };
};
