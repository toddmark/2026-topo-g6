export const getTableConfig = (args = {}) => {
  const { vm } = args;

  return {
    selectMode: false,
    columns: [
      {
        name: "apName",
        label: "资源名称",
        // type: "template",
        width: 200,
      },
      {
        name: "ip",
        label: "IP地址",
        width: 150,
        widthFixed: true,
      },
      {
        name: "apTypeInfo",
        label: "型号",
        width: 150,
      },
      {
        name: "acLabel",
        label: "接入AC",
        type: "template",
        width: 150,
      },
      {
        name: "softWareVersion",
        label: "软件版本",
        width: 150,
      },
      {
        name: "monitorState",
        label: "管理状态",
        type: "template",
        enum: "monitor_state",
        width: 100,
        widthFixed: true,
      },
      {
        name: "workingState",
        label: "运行状态",
        type: "template",
        enum: "monitor_working_state",
        width: 100,
        widthFixed: true,
        search: true,
      },
    ],
    operation: {
      width: 150,
      actions: [
        {
          name: "performance",
          label: "性能详情",
          icon: "&#xe6e5;",
          act: vm.openPerformanceDialog,
          validate: (row,index) => {
            return !!row.id;
          },
          hide: true,
        },
        {
          name: "resource",
          label: "资源详情",
          icon: "&#xe6e4;",
          act: vm.openResourceDialog,
          validate: (row,index) => {
            return !!row.id;
          },
          hide: true,
        },
      ],
    },
  };
};
