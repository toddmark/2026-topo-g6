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
      title: "上传文件",
      key: "upload-file",
      data: {
        resourceList: [],
      },
    },
    {
      title: "执行恢复",
      key: "exec-restore",
      data: {
        resourceList: [],
      },
    },
    {
      title: "查看结果",
      key: "restore-result",
      data: {
        resourceList: [],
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
        label: "管理IP",type: "IP", width: 150, widthFixed: true,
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
          name: "del",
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

export const getUploadFileTableConfig = (params = {}) => {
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
        label: "管理IP",type: "IP", width: 150, widthFixed: true,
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
        name: "channelSuccess",
        label: "通道状态",
        width: 80,
        type: "template",
      },
    ],
    operation: {
      width: 150,
      actions: [
        {
          name: "upload",
          label: "上传文件",
          icon: "&#xe6cd;",
          act: vm.openUploadDialog,
        },
        {
          name: "select",
          label: "选择文件",
          icon: "&#xe6d0;",
          act: vm.openBackupDialog,
        },
        {
          name: "show",
          label: "查看文件",
          icon: "&#xe6cf;",
          validate: (row, index) => {
            return Boolean(row.config);
          },
          act: vm.openConfigFileDialog,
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

export const getExecRestoreTableConfig = (params = {}) => {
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
        label: "管理IP",type: "IP", width: 150, widthFixed: true,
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
        label: "恢复状态",
        width: 80,
        type: "template",
      },
    ],
    sort: { column: "updatedTime", order: "desc" },
  };
};

export const getRestoreResultTableConfig = (params = {}) => {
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
        label: "管理IP",type: "IP", width: 150, widthFixed: true,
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
        label: "恢复状态",
        width: 80,
        type: "template",
      },
    ],
    operation: {
      width: 120,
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

export const getUploadDialogConfig = () => {
  return {
    visible: false,
    form: {
      fileName: "",
      config: "",
      uploadCode: "",
    },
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

export const getBackupDialogConfig = () => {
  return {
    visible: false,
    data: null,
  };
};
