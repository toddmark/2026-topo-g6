const mockHorizontalBarData = () => {
  const list = [];

  for (let i = 0; i < 5; ++i) {
    list.push(Math.round(Math.random() * 200));
  }

  return {
    list,
  };
};

const mockThreeBarsData = () => {
  return [
    ["product", "运行", "故障", "检修"],
    ["大同管理中心", 43, 85, 93],
    ["太原管理中心", 83, 73, 55],
    ["忻州管理中心", 86, 65, 82],
    ["朔州管理中心", 72, 53, 39],
    ["临汾管理中心", 62, 43, 29],
    ["运城管理中心", 52, 33, 19],
  ];
};

const mockSamplingTableData = () => {
  return [
    {
      samplingTime: "2025-07-29 15:44:22",
      deviceName: "192.168.200.33",
      manufacturer: "赫思曼",
      center: "太原管理中心",
      status: 1,
      id: 1,
    },
    {
      samplingTime: "2025-07-29 15:44:22",
      deviceName: "192.168.200.8",
      manufacturer: "海斯科",
      center: "大同管理中心",
      status: 0,
      id: 2,
    },
    {
      samplingTime: "2025-07-29 15:44:22",
      deviceName: "192.168.200.16",
      manufacturer: "摩莎",
      center: "朔州管理中心",
      status: 1,
      id: 3,
    },
    {
      samplingTime: "2025-07-29 15:44:22",
      deviceName: "192.168.200.22",
      manufacturer: "三旺",
      center: "运城管理中心",
      status: 1,
      id: 4,
    },
    {
      samplingTime: "2025-07-29 15:44:22",
      deviceName: "192.168.200.9",
      manufacturer: "东土",
      center: "太原管理中心",
      status: 0,
      id: 5,
    },
    {
      samplingTime: "2025-07-29 15:44:22",
      deviceName: "192.168.200.25",
      manufacturer: "摩莎",
      center: "运城管理中心",
      status: 0,
      id: 6,
    },
  ];
};

const mockDeviceCircleStatusData = () => {
  return [
    {
      color: "#32e6eb",
      value: 34,
      label1: "运行",
      label2: 34,
      label3: "在线15",
    },
    {
      color: "#df4545",
      value: 43,
      label1: "故障",
      label2: 43,
      label3: "在线29",
    },
    {
      color: "#feb74c",
      value: 6,
      label1: "检修",
      label2: 6,
      label3: "在线3",
    },
  ];
};

const mockFaultTop5Data = () => {
  return [
    {
      label: "大同管理中心",
      value: 32,
    },
    {
      label: "太原管理中心",
      value: 27,
    },
    {
      label: "忻州管理中心",
      value: 23,
    },
    {
      label: "运城管理中心",
      value: 16,
    },
    {
      label: "临汾管理中心",
      value: 14,
    },
  ];
};

const mockMonthFaultsData = () => {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate(); // 获取当月总天数

  const startDay = 1;

  let date = [];
  let data = [];

  for (let i = 0; i < daysInMonth; i++) {
    const day = Math.min(startDay + i, daysInMonth);
    date.push([currentYear, currentMonth + 1, day].join("/"));
    // 生成1-29之间的随机数
    data.push(Math.floor(Math.random() * 28) + 1);
  }

  return {
    data,
    date,
  };
};

export const queryData = async () => {
  const result = { success: false, res: null, message: "" };

  try {
    const res = await Promise.resolve({
      status: 200,
      data: {
        deviceUseRateTop8Data: {
          ...mockHorizontalBarData(),
          labels: [
            "太原管理中心",
            "大同管理中心",
            "忻州管理中心",
            "临汾管理中心",
            "运城管理中心",
          ],
        },
        deviceLoadTop8Data: {
          ...mockHorizontalBarData(),
          labels: [
            "192.168.200.8",
            "192.168.200.22",
            "192.168.200.5",
            "192.168.200.16",
            "192.168.200.10",
          ],
        },
        deviceStatusData: mockThreeBarsData(),
        samplingTableData: mockSamplingTableData(),
        deviceCircleStatusData: mockDeviceCircleStatusData(),
        faultTop5Data: mockFaultTop5Data(),
        monthFaultsData: mockMonthFaultsData(),
        runningCount: 33,
        alarmCount: 201,
        faultCount: 9,
      },
    });

    if (res.status === 200) {
      result.success = true;
      result.data = res.data;
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err.message;
  }

  return result;
};
