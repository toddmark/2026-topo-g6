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
        name: "runState",
        label: "运行状态",
        type: "template",
        width: 100,
        widthFixed: true,
      },
    ],
    // operation: {
    //   width: 150,
    //   actions: [
    //     {
    //       name: "performance",
    //       label: "性能详情",
    //       icon: "&#xe6e5;",
    //       act: vm.openPerformanceDialog,
    //     },
    //     {
    //       name: "resource",
    //       label: "资源详情",
    //       icon: "&#xe6e4;",
    //       act: vm.openResourceDialog,
    //     },
    //   ],
    // },
  };
};
