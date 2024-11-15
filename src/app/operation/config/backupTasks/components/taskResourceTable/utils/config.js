export const getConfigFileDialog = () => {
  const configFileDialog = {
    show: false,
    loading: false,
    fileContent: [],
  };

  return configFileDialog;
};

export const getResourceDialog = () => {
  const resourceDialog = {
    show: false,
    loading: false,
    selectedResourceIds: [],
    config: {
      selectMode: "multi",
      columns: [],
      sort: { column: "updatedTime", order: "desc" },
    },
    page: [],
  };

  return resourceDialog;
};

export const getTaskResourceTableCfg = (params = {}) => {
  const { vm, ifShowSelection, ifShowOperation = true } = params;
  const tableConfig = {
    selectMode: ifShowSelection ? "multi" : false,
    height: 500,
    columns: [
      {
        label: "资源名称",
        name: "label",
        width: 150,
        sortable: false,
      },
      {
        label: "管理IP",
        name: "ip",
        width: 130,
        sortable: false,
      },
      {
        label: "厂商",
        name: "manufacturer",
        width: 160,
        sortable: false,
      },
      {
        label: "型号",
        name: "model",
        width: 160,
        sortable: false,
      },
      {
        label: "SSH",
        name: "ssh",
        type: "nest",
        sortable: false,
        nestColumns: [
          {
            name: "ssh",
            label: "",
            width: 88,
            widthFixed: true,
            type: "template",
            headerType: "template",
            sortable: false,
          },
        ],
      },
      {
        label: "Telnet",
        name: "telnet",
        type: "nest",
        sortable: false,
        nestColumns: [
          {
            name: "telnet",
            label: "",
            width: 88,
            widthFixed: true,
            type: "template",
            headerType: "template",
            sortable: false,
          },
        ],
      },
      {
        label: "SNMP",
        name: "snmp",
        type: "nest",
        sortable: false,
        nestColumns: [
          {
            name: "snmp",
            label: "",
            width: 88,
            widthFixed: true,
            type: "template",
            headerType: "template",
            sortable: false,
          },
        ],
      },
      {
        label: "存入TFTP",
        name: "tftp",
        type: "nest",
        sortable: false,
        nestColumns: [
          {
            name: "tftp",
            label: "",
            width: 88,
            widthFixed: true,
            type: "template",
            headerType: "template",
            sortable: false,
          },
        ],
      },
      {
        label: "通道状态",
        name: "channelSuccess",
        sortable: false,
        width: 85,
        type: "template",
      },
      {
        label: "配置获取",
        name: "configSuccess",
        sortable: false,
        width: 85,
        type: "template",
      },
    ],
  };

  if (ifShowOperation) {
    tableConfig.operation = {
      width: 80,
      actions: [
        {
          label: "查看配置",
          icon: "&#xe669;",
          act: vm.openConfigFileDialog,
          hide: true,
          immediate: true,
          validate: (row, index) => {
            return Boolean(row.content);
          },
        },
      ],
    };
  }

  return tableConfig;
};

export const getTestingCfg = () => {
  return {
    loading: false,
    text: "测试中",
    textDot: "true",
    progress: { percentage: 0 },
  };
};
