export const getIndexTableConfig = (params = {}) => {
  const { vm } = params;

  return {
    selectMode: "multi",
    columns: [
      {
        name: "label",
        label: "资源名称",
        width: 250,
        type: "router",
        router: {
          name: "resourceView",
          params: [
            { paramKey: "meta", key: "metaClass" },
            { template: "resource" },
            { paramKey: "id", key: "resourceId" },
          ],
        },
      },
      {
        name: "ip",
        label: "管理IP",
        type: "IP",
        width: 150,
        widthFixed: true,
      },
      {
        name: "metaClass",
        label: "资源类型",
        type: "meta",
        width: 120,
        widthFixed: true,
      },
      {
        name: "type",
        label: "下发类型",
        type: "enum",
        options: [
          {
            label: "脚本下发",
            value: "script",
          },
          {
            label: "配置恢复",
            value: "restore",
          },
        ],
        width: 120,
        widthFixed: true,
      },
      {
        name: "config",
        label: "下发配置脚本",
        type: "template",
        width: 130,
        widthFixed: true,
        search: false,
        sortable: false,
      },
      {
        name: "beforeStartup",
        label: "下发前启动配置",
        type: "template",
        width: 130,
        widthFixed: true,
        search: false,
        sortable: false,
      },
      {
        name: "beforeRunning",
        label: "下发前运行配置",
        type: "template",
        width: 130,
        widthFixed: true,
        search: false,
        sortable: false,
      },
      {
        name: "afterRunning",
        label: "下发后配置",
        type: "template",
        width: 130,
        widthFixed: true,
        search: false,
        sortable: false,
      },
      {
        name: "updatedTime",
        label: "执行时间",
        type: "Date",
        width: 180,
        widthFixed: true,
      },
      { name: "updatedBy", label: "执行人", width: 100, widthFixed: true },
    ],
    operation: {
      width: 120,
      actions: [
        {
          name: "compare",
          label: "对比",
          icon: "&#xe6cc",
          permission: "config:distribute:view",
          act: vm.toComparePage,
        },
      ],
    },
    sort: { column: "updatedTime", order: "desc" },
  };
};

export const getConfigFileDialog = () => {
  return {
    visible: false,
    loading: false,
    title: "",
    fileContent: "",
  };
};

export const getDistributeScriptDialog = () => {
  return {
    visible: false,
    loading: false,
  };
};

export const getRestoreDialog = () => {
  return {
    visible: false,
    loading: false,
  };
};

export const getFileOptions = () => {
  return [
    {
      label: "下发前启动配置",
      value: "beforeStartup",
      content: "",
    },
    {
      label: "下发前运行配置",
      value: "beforeRunning",
      content: "",
    },
    {
      label: "下发后配置",
      value: "afterRunning",
      content: "",
    },
  ];
};
