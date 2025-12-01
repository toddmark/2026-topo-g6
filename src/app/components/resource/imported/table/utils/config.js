export const getMessageTableConfig = ({ vm }) => {
  return {
    selectMode: false,
    propHeight: "100%",
    columns: [
      {
        name: "metaClass",
        label: "资源类型",
        width: 150,
        type: "meta",
        widthFixed: true,
      },
      { name: "label", label: "名称", type: "template" },
      {
        name: "ip",
        label: "IP地址",
        width: 150,
        type: "IP",
        widthFixed: true,
      },
      { name: "name", label: "标识" },
      {
        name: "type",
        label: "入库状态",
        type: "template",
        options: [
          { label: "失败", value: 1 },
          { label: "成功", value: 0 },
        ],
        width: 100,
        widthFixed: true,
      },
      {
        name: "updatedTime",
        label: "入库时间",
        type: Date,
        width: 180,
        widthFixed: true,
      },
    ],
    operation: {
      width: 80,
      actions: [
        {
          name: "resourceDetail",
          label: "资源详情",
          icon: "&#xe6ef;",
          act: vm.openResourceDetailDialog,
          hide: true,
          validate: (row, index, action) => {
            let result = false;

            if (row.type === 0) {
              const hasChildren = row.subList && row.subList.length > 0;
              // 没有children，直接显示详情
              result = !hasChildren;
            }

            return result;
          },
        },
        {
          name: "linkDetail",
          label: "链路详情",
          icon: "&#xe6f1;",
          act: vm.openResourceListDialog,
          hide: true,
          validate: (row, index, action) => {
            let result = false;

            if (row.type === 0) {
              const hasChildren = row.subList && row.subList.length > 0;
              result = hasChildren;
            }

            return result;
          },
        },
        {
          name: "import",
          label: "入库",
          icon: "&#xe65c;",
          act: vm.singleAdd,
          hide: true,
          validate: (row) => {
            return row.type === 1;
          },
        },
        {
          name: "reason",
          label: "失败原因",
          icon: "&#xe6f0;",
          act: vm.showReason,
          hide: true,
          validate: (row) => {
            return Boolean(row.type === 1 && row.reason);
          },
        },
      ],
    },
    sort: { column: "time", order: "desc" },
  };
};

export const getMonacoEditorConfig = () => {
  return {
    visible: false,
    title: "",
    text: "",
  };
};

export const getResourceListDialogCfg = () => {
  return {
    visible: false,
    list: [],
  };
};

export const getResourceDetailDialogCfg = () => {
  return {
    visible: false,
    meta: "",
    id: "",
    label: "",
    ip: "",
  };
};
