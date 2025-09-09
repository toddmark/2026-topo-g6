export const getTableConfig = (args = {}) => {
  const { vm } = args;

  return {
    selectMode: "multi",
    columns: [
      {
        name: "model",
        label: "型号",
        width: 230,
        type: "router",
        router: {
          name: "sfpDetail",
          params: "id",
        },
      },
      {
        name: "manufacturer",
        label: "厂商",
        width: 131,
        widthFixed: true,
      },
      {
        name: "rxPowerHighAlarm",
        label: "接收功率过高告警阈值(dBm)",
        width: 223,
        widthFixed: true,
      },
      {
        name: "txPowerHighAlarm",
        label: "发送功率过高告警阈值(dBm)",
        width: 223,
        widthFixed: true,
      },
      {
        name: "rxPowerLowAlarm",
        label: "接收功率过低告警阈值(dBm)",
        width: 223,
        widthFixed: true,
      },
      {
        name: "txPowerLowAlarm",
        label: "发送功率过低告警阈值(dBm)",
        width: 223,
        widthFixed: true,
      },
      {
        name: "flag",
        label: "标记",
        type: "enum",
        enum: "system_flag",
        width: 68,
        widthFixed: true,
      },
      {
        name: "updatedTime",
        label: "更新时间",
        type: Date,
        width: 168,
        widthFixed: true,
      },
    ],
    operation: {
      actions: [
        {
          label: "查看实例",
          icon: "&#xe6ef;",
          act: vm.openInstanceDialog,
        },
        {
          label: "复制",
          icon: "&#xe6ea;",
          act: vm.openCopyDialog,
        },
        {
          label: "编辑",
          icon: "edit",
          act: vm.toEditPage,
        },
        {
          label: "删除",
          icon: "delete",
          act: vm.singleDel,
          validate: (row, index) => {
            return row.flag === "1";
          },
        },
      ],
    },
    sort: { column: "updatedTime", order: "desc" },
  };
};

export const getCopyDialogConfig = (args = {}) => {
  return {
    visible: false,
    title: "复制光模块",
    form: {},
  };
};

export const getInstanceDialogConfig = (args = {}) => {
  return {
    visible: false,
    title: "设备清单",
    form: {},
  };
};

export const getDefaultForm = () => {
  return {
    manufacturer: "",
    model: "",
    flag: "1",
    txPowerLowAlarm: undefined,
    txPowerHighAlarm: undefined,
    txPowerLowWarning: undefined,
    txPowerHighWarning: undefined,
    rxPowerLowAlarm: undefined,
    rxPowerHighAlarm: undefined,
    rxPowerLowWarning: undefined,
    rxPowerHighWarning: undefined,
    tempLowAlarm: undefined,
    tempHighAlarm: undefined,
    tempLowWarning: undefined,
    tempHighWarning: undefined,
  };
};

export const getRxPowerNumColNames = () => {
  return [
    "powerLowAlarm",
    "powerHighAlarm",
    "powerLowWarning",
    "powerHighWarning",
  ];
};

export const getTempNumColNames = () => {
  return ["tempLowAlarm", "tempHighAlarm", "tempLowWarning", "tempHighWarning"];
};

export const getRules = () => {
  const rules = {
    model: [{ required: true, message: "不能为空", trigger: "change" }],
  };

  return rules;
};

export const getRxPowerList = () => {
  return [
    {
      type: "发送功率",
      powerLowAlarm: "txPowerLowAlarm",
      powerHighAlarm: "txPowerHighAlarm",
      powerLowWarning: "txPowerLowWarning",
      powerHighWarning: "txPowerHighWarning",
    },
    {
      type: "接收功率",
      powerLowAlarm: "rxPowerLowAlarm",
      powerHighAlarm: "rxPowerHighAlarm",
      powerLowWarning: "rxPowerLowWarning",
      powerHighWarning: "rxPowerHighWarning",
    },
  ];
};

export const getTempList = () => {
  return [
    {
      tempLowAlarm: "tempLowAlarm",
      tempHighAlarm: "tempHighAlarm",
      tempLowWarning: "tempLowWarning",
      tempHighWarning: "tempHighWarning",
    },
  ];
};

export const getRxPowerTableConfig = (args = {}) => {
  return {
    selectMode: false,
    columns: [
      {
        name: "type",
        label: "类型",
        sortable: false,
      },
      {
        name: "powerLowAlarm",
        label: "过低告警阈值(dBm)",
        type: "template",
        sortable: false,
      },
      {
        name: "powerHighAlarm",
        label: "过高告警阈值(dBm)",
        type: "template",
        sortable: false,
      },
      {
        name: "powerLowWarning",
        label: "过低提示阈值(dBm)",
        type: "template",
        sortable: false,
      },
      {
        name: "powerHighWarning",
        label: "过高提示阈值(dBm)",
        type: "template",
        sortable: false,
      },
    ],
  };
};

export const getTempTableConfig = (args = {}) => {
  return {
    selectMode: false,
    columns: [
      {
        name: "tempLowAlarm",
        label: "低温告警阈值(℃)",
        type: "template",
        sortable: false,
      },
      {
        name: "tempHighAlarm",
        label: "高温告警阈值(℃)",
        type: "template",
        sortable: false,
      },
      {
        name: "tempLowWarning",
        label: "低温提示阈值(℃)",
        type: "template",
        sortable: false,
      },
      {
        name: "tempHighWarning",
        label: "高温提示阈值(℃)",
        type: "template",
        sortable: false,
      },
    ],
  };
};

export const getThresholdKeys = () => {
  return [
    "txPowerLowAlarm",
    "txPowerHighAlarm",
    "txPowerLowWarning",
    "txPowerHighWarning",
    "rxPowerLowAlarm",
    "rxPowerHighAlarm",
    "rxPowerLowWarning",
    "rxPowerHighWarning",
    "tempLowAlarm",
    "tempHighAlarm",
    "tempLowWarning",
    "tempHighWarning",
  ];
};
