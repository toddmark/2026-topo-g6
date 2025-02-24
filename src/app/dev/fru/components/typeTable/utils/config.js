export const getTableConfig = (params = {}) => {
  const { vm } = params;

  return {
    selectMode: "multi",
    propHeight: "100%",
    refresh: {
      topics: "",
    },
    columns: [
      {
        name: "fruType",
        label: "类型",
        type: "template",
        width: 180,
        widthFixed: true,
      },
      {
        name: "typeExpression",
        label: "表达式",
        type: "IP",
        width: 150,
      },
      {
        name: "typeContent",
        label: "显示",
        width: 150,
      },
      {
        name: "priority",
        label: "优先级",
        width: 80,
      },
    ],
    operation: {
      width: 70,
      actions: [
        { name: "edit", label: "编辑", icon: "edit", act: vm.edit },
        {
          name: "delete",
          label: "删除",
          icon: "delete",
          act: vm.singleDelete,
        },
      ],
    },
    sort: { column: "ip", order: "asc", type: "IP" },
  };
};

export const getTypeDialogCfg = () => {
  return {
    visible: false,
    data: void 0,
    title: "新增FRU类型解析",
    disabled: false,
  };
};
