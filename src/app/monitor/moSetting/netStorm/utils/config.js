export const IN_PKT_ENABLE = "inPktEnable"; // 入广播包
export const OUT_PKT_ENABLE = "outPktEnable"; // 出广播包
export const IN_DISCARD_ENABLE = "inDiscardEnable"; // 入丢包
export const OUT_DISCARD_ENABLE = "outDiscardEnable"; // 出丢包
export const CONNECTED_ENABLE = "connectedEnable"; // 通断
export const CPU_ENABLE = "cpuEnable"; // CPU
export const COLLECTOR_IN_PKT_ENABLE = "collectorInPktEnable"; // 采集器

export const getIndicatorCheckList = () => {
  const indicatorCheckList = [
    {
      label: "入广播包",
      key: IN_PKT_ENABLE,
    },
    {
      label: "出广播包",
      key: OUT_PKT_ENABLE,
    },
    {
      label: "入丢包",
      key: IN_DISCARD_ENABLE,
    },
    {
      label: "出丢包",
      key: OUT_DISCARD_ENABLE,
    },
    {
      label: "Ping状态",
      key: CONNECTED_ENABLE,
    },
    {
      label: "CPU",
      key: CPU_ENABLE,
    },
    {
      label: "采集器",
      key: COLLECTOR_IN_PKT_ENABLE,
    },
  ];

  return indicatorCheckList;
};

export const resourceIndicatorKeys = [
  "cpuEnable",
  "inPktEnable",
  "outPktEnable",
  "inDiscardEnable",
  "outDiscardEnable",
];

export const getDefaultForm = () => {
  return {
    id: null,
    noticeMethodId: null,
    label: "",
    alarmLevel: 5,
    interval: 5,
    messageFormat: "",
    collectorId: null,
    collectorInPkt: "1500",
    collectorInPktEnable: true,
    inPkt: "1500",
    inPktEnable: true,
    outPkt: "1500",
    outPktEnable: true,
    inDiscard: "1000",
    inDiscardEnable: true,
    outDiscard: "1000",
    outDiscardEnable: true,
    cpu: "85",
    cpuEnable: true,
    connectedEnable: true,
    stormNodeConfigList: [],
    collectorCount: 0,
    stormRate: 30,
    enable: true,
  };
};

export const getTestResultTable = () => {
  return {
    selectMode: "single",
    columns: [
      {
        name: "label",
        label: "资源名称",
        width: 40,
        type: "input",
        sortable: false,
      },
      {
        name: "ip",
        label: "IP",
        width: 40,
        type: "input",
        sortable: false,
      },
    ],
  };
};

export const getImportRuleDialogCfg = () => {
  return {
    visible: false,
  };
};

export const getGlobalAlgorithmDialogCfg = () => {
  return {
    visible: false,
  };
};

export const getRuleAlgorithmDialogCfg = () => {
  return {
    visible: false,
    ruleId: null,
  };
};
