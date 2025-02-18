export const getDistributeScriptSteps = () => {
  return [
    {
      title: "选择资源",
      key: "select-resource",
      data: {
        resourceList: [],
        resourceSelection: [],
      },
    },
    {
      title: "上传脚本",
      key: "upload-script",
      data: {
        resourceList: [],
        script: "",
      },
    },
    {
      title: "配置校验",
      key: "validate-configuration",
      data: {
        resourceList: [],
        script: "",
      },
    },
    {
      title: "配置下发",
      key: "send-script",
      data: {
        resourceList: [],
        script: "",
      },
    },
    {
      title: "查看结果",
      key: "show-result",
      data: {
        resourceList: [],
        script: "",
      },
    },
  ];
};

export const getSelectResourceTableConfig = (params = {}) => {
  const { vm } = params;

  return {
    selectMode: "multi",
    propHeight: "100%",
    columns: [
      {
        name: "label",
        label: "资源名称",
        width: 200,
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
        width: 100,
      },
      {
        label: "管理状态",
        name: "monitorState",
        parameters: {
          enum: "monitor_state",
        },
        type: "template",
        width: 80,
      },
      {
        label: "运行状态",
        name: "workingState",
        parameters: {
          enum: "monitor_working_state",
        },
        type: "template",
        width: 80,
      },
      {
        name: "_hasBackupTask",
        label: "备份任务",
        width: 80,
        type: "template",
      },
      {
        name: "_selectedCredential",
        label: "当前凭据",
        type: "template",
        width: 150,
      },
      {
        name: "channelSuccess",
        label: "通道状态",
        width: 80,
        type: "template",
      },
    ],
    operation: {
      width: 120,
      actions: [
        {
          name: "credential",
          label: "凭据",
          icon: "&#xe6cb;",
          act: vm.openCredentialDialog,
        },
        {
          name: "del",
          label: "删除",
          icon: "delete",
          act: vm.singleDel,
        },
      ],
    },
    sort: { column: "updatedTime", order: "desc" },
  };
};

export const getUploadScriptTableConfig = (params = {}) => {
  const { vm } = params;

  return {
    selectMode: false,
    propHeight: "100%",
    columns: [
      {
        name: "resourceLabel",
        label: "资源名称",
        width: 150,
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
        width: 100,
      },
      {
        name: "channelSuccess",
        label: "通道状态",
        width: 80,
        type: "template",
      },
      {
        name: "_sendStatus",
        label: "下发状态",
        width: 80,
        type: "template",
      },
    ],
    sort: { column: "updatedTime", order: "desc" },
  };
};

export const getValidateConfigTableConfig = (params = {}) => {
  const { vm } = params;

  return {
    selectMode: false,
    propHeight: "100%",
    columns: [
      {
        name: "resourceLabel",
        label: "资源名称",
        width: 150,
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
        width: 100,
      },
      {
        name: "channelSuccess",
        label: "通道状态",
        width: 80,
        type: "template",
      },
      {
        name: "_sendStatus",
        label: "下发状态",
        width: 80,
        type: "template",
      },
    ],
    sort: { column: "updatedTime", order: "desc" },
  };
};

export const getDistributeScriptTableConfig = (params = {}) => {
  const { vm } = params;

  return {
    selectMode: false,
    propHeight: "100%",
    columns: [
      {
        name: "resourceLabel",
        label: "资源名称",
        width: 150,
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
        width: 100,
      },
      {
        name: "channelSuccess",
        label: "通道状态",
        width: 80,
        type: "template",
      },
      {
        name: "_backupStatus",
        label: "备份状态",
        width: 80,
        type: "template",
      },
      {
        name: "_sendStatus",
        label: "下发状态",
        width: 80,
        type: "template",
      },
    ],
    sort: { column: "updatedTime", order: "desc" },
  };
};

export const getDistributeResultTableConfig = (params = {}) => {
  const { vm } = params;

  return {
    selectMode: false,
    propHeight: "100%",
    columns: [
      {
        name: "resourceLabel",
        label: "资源名称",
        width: 150,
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
        width: 100,
        widthFixed: true,
      },
      {
        name: "channelSuccess",
        label: "通道状态",
        width: 90,
        type: "template",
      },
      {
        name: "_backupStatus",
        label: "备份状态",
        width: 90,
        type: "template",
      },
      {
        name: "_sendStatus",
        label: "下发状态",
        width: 90,
        type: "template",
      },
    ],
    operation: {
      width: 70,
      actions: [
        {
          name: "del",
          label: "对比",
          icon: "&#xe6cc;",
          act: vm.openCompareDialog,
        },
        {
          name: "del",
          label: "保存",
          icon: "&#xe67f;",
          act: vm.singleSave,
        },
      ],
    },
    sort: { column: "updatedTime", order: "desc" },
  };
};

export const getCompareDialogConfig = (params = {}) => {
  return {
    visible: false,
    title: "",
    data: null,
  };
};
