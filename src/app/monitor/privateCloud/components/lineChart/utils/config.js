export const TOTAL = "总资源";
export const USAGE = "使用率";

export const keyMap = {
  [TOTAL]: {
    cpu: {
      key: "cpuTotal",
      unit: "个",
    },
    mem: {
      key: "memTotal",
      unit: "MB",
    },
    systemDisk: {
      key: "systemDiskTotal",
      unit: "MB",
    },
    dataDisk: {
      key: "dataDiskTotal",
      unit: "MB",
    },
  },
  [USAGE]: {
    cpu: {
      key: "cpuUsage",
      unit: "%",
    },
    mem: {
      key: "memUsage",
      unit: "%",
    },
    systemDisk: {
      key: "systemDiskUsage",
      unit: "%",
    },
    dataDisk: {
      key: "dataDiskUsage",
      unit: "%",
    },
  },
};
