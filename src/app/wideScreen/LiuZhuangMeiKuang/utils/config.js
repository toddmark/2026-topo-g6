export const getCloudChartDialogCfg = () => {
  return {
    visible: false,
    title: "",
    dateRange: void 0,
    resourceType: "",
    name: "",
  };
};

export const getOnlineRateDialogCfg = () => {
  return {
    visible: false,
    title: "",
    name: "",
  };
};

export const getAlarmDialogCfg = () => {
  return {
    visible: false,
    title: "",
    name: "",
  };
};

export const getPeakDialogCfg = () => {
  return {
    visible: false,
    title: "",
    name: "",
    item: "",
  };
};

export const cloudCfgMap = Object.freeze({
  "cloud:cpuUsage": {
    title: "CPU使用率趋势图",
    resourceType: "使用率",
    name: "cpu",
  },
  "cloud:memUsage": {
    title: "内存使用率趋势图",
    resourceType: "使用率",
    name: "mem",
  },
  "cloud:systemDiskUsage": {
    title: "系统盘使用率",
    resourceType: "使用率",
    name: "systemDisk",
  },
  "cloud:dataDiskUsage": {
    title: "数据盘使用率趋势图",
    resourceType: "使用率",
    name: "dataDisk",
  },
});
