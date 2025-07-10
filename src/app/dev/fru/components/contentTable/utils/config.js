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
        name: "propertyExpression",
        label: "字段",
        type: "template",
        width: 180,
        widthFixed: true,
        sortable: false,
      },
      {
        name: "propertyContent",
        label: "字段显示",
        type: "IP",
        width: 150,
        sortable: false,
      },
      {
        name: "valueContent",
        label: "值显示",
        width: 150,
        sortable: false,
      },
      {
        name: "priority",
        label: "优先级",
        width: 80,
        sortable: false,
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
    sort: { column: "priority", order: "asc", type: "INTEGER" },
  };
};

export const getContentDialogCfg = () => {
  return {
    visible: false,
    data: void 0,
    title: "新增FRU类型解析",
    disabled: false,
  };
};
