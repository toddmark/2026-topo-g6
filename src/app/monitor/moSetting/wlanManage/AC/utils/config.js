export const getTableConfig = (args = {}) => {
  const { vm } = args;

  return {
    selectMode: false,
    columns: [
      {
        name: "label",
        label: "资源名称",
        type: "template",
        width: 200,
      },
      {
        name: "ip",
        label: "IP地址",
        width: 150,
        widthFixed: true,
      },
      {
        name: "model",
        label: "型号",
        width: 150,
      },
      {
        name: "authMode",
        label: "AP认证方式",
        type: "enum",
        enum: "ap_auth_method",
        width: 120,
        widthFixed: true,
      },
      {
        name: "apNum",
        label: "AP",
        type: "template",
        width: 150,
        widthFixed: true,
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
        },
        {
          name: "resource",
          label: "资源详情",
          icon: "&#xe6e4;",
          act: vm.openResourceDialog,
        },
      ],
    },
  };
};

export const getApListDlgConfig = () => {
  return {
    visible: false,
    title: "AP列表",
    resourceId: null,
  };
};
