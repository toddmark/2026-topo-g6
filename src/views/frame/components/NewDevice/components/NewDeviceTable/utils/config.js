export const getMessageTableConfig = ({ vm }) => {
  return {
    propHeight: "100%",
    selectMode: false,
    columns: [
      {
        name: "metaClass",
        label: "资源类型",
        type: "meta",
        width: 110,
        widthFixed: true,
      },
      {
        name: "label",
        label: "资源名称",
        width: 169,
      },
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
        name: "time",
        label: "入库时间",
        type: Date,
        width: 180,
        widthFixed: true,
      },
    ],
    operation: {
      width: 70,
      actions: [
        {
          name: "resourceDetail",
          label: "资源详情",
          icon: "&#xe6ef;",
          act: vm.openResourceDetailDialog,
          hide: false,
          validate: (row, index, action) => {
            action.hide = false;
            let result = false;

            if (row.type === 0) {
              const hasChildren = row.subList && row.subList.length > 0;

              if (hasChildren) {
                action.hide = true;
              }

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
  };
};
