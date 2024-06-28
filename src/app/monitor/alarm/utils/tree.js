import alarmService from "@/api/monitor/alarmService";
import store from "@/store/index.js";

export const getAllCount = async (params) => {
  try {
    const res = await alarmService.getAlarmCount(params);
    if (res.status == 200) {
      const data = res.data;
      let perfSum = 0;
      let trapSum = 0;
      let syslogSum = 0;
      let netStormSum = 0;
      let ipSum = 0;
      let perfCurrCount = 0;
      let perfHisCount = 0;
      let trapCurrCount = 0;
      let trapHisCount = 0;
      let syslogCurrCount = 0;
      let syslogHisCount = 0;
      let netStormCurrCount = 0;
      let netStormHisCount = 0;
      let ipCurrCount = 0;
      let ipHisCount = 0;
      if (data && data.length > 0) {
        // 性能告警 perf
        // Trap告警 trap
        // Syslog告警 syslog
        // IP告警 ip
        // 风暴告警 storm
        data.forEach((d) => {
          if (d.alarmType == "syslog") {
            if (d.alarmStatus == "ALARM") {
              syslogCurrCount = d.count;
            } else {
              syslogHisCount = d.count;
            }
            syslogSum += d.count;
          } else if (d.alarmType == "trap") {
            if (d.alarmStatus == "ALARM") {
              trapCurrCount = d.count;
            } else {
              trapHisCount = d.count;
            }
            trapSum += d.count;
          } else if (d.alarmType == "perf") {
            if (d.alarmStatus == "ALARM") {
              perfCurrCount = d.count;
            } else {
              perfHisCount = d.count;
            }
            perfSum += d.count;
          } else if (d.alarmType == "storm") {
            if (d.alarmStatus == "ALARM") {
              netStormCurrCount = d.count;
            } else {
              netStormHisCount = d.count;
            }
            netStormSum += d.count;
          } else if (d.alarmType == "ip") {
            if (d.alarmStatus == "ALARM") {
              ipCurrCount = d.count;
            } else {
              ipHisCount = d.count;
            }
            ipSum += d.count;
          }
        });
      }

      return {
        perfSum,
        trapSum,
        syslogSum,
        netStormSum,
        ipSum,
        perfCurrCount,
        perfHisCount,
        trapCurrCount,
        trapHisCount,
        syslogCurrCount,
        syslogHisCount,
        netStormCurrCount,
        netStormHisCount,
        ipCurrCount,
        ipHisCount,
      };
    } else {
      // this.$message.error(res.message);
      this.$errorTip(res.message);
      throw new Error(res);
    }
  } catch (err) {
    return {
      perfSum: 0,
      trapSum: 0,
      syslogSum: 0,
      perfCurrCount: 0,
      perfHisCount: 0,
      trapCurrCount: 0,
      trapHisCount: 0,
      syslogCurrCount: 0,
      syslogHisCount: 0,
    };
  }
};

export const getTreeData = ({
  perfSum = 0,
  trapSum = 0,
  syslogSum = 0,
  netStormSum = 0,
  ipSum = 0,
  perfCurrCount = 0,
  perfHisCount = 0,
  trapCurrCount = 0,
  trapHisCount = 0,
  syslogCurrCount = 0,
  syslogHisCount = 0,
  netStormCurrCount = 0,
  netStormHisCount = 0,
  ipCurrCount = 0,
  ipHisCount = 0,
  targetTypes = [],
} = {}, excludeAlarmType = null) => {
  let treeData = []
  const treeAlarmTypes = store.state.app.config.alarm.config.treeAlarmTypes
  if(treeAlarmTypes.includes('perf')) {
    treeData.push({
      id: -1,
      label: "性能告警",
      type: "perf",
      count: perfSum,
      children: [
        {
          id: 11,
          label: "当前告警",
          count: perfCurrCount,
        },
        {
          id: 12,
          label: "历史告警",
          count: perfHisCount,
        },
      ],
    })
  }
  if(treeAlarmTypes.includes('storm')) {
    treeData.push({
      id: -2,
      label: "网络风暴告警",
      type: "storm",
      count: netStormSum,
      children: [
        {
          id: 21,
          label: "当前告警",
          count: netStormCurrCount,
        },
        {
          id: 22,
          label: "历史告警",
          count: netStormHisCount,
        },
      ],
    })
  }
  if(treeAlarmTypes.includes('trap')) {
    treeData.push({
      id: -3,
      label: "Trap告警",
      type: "trap",
      count: trapSum,
      children: [
        {
          id: 31,
          label: "当前告警",
          count: trapCurrCount,
        },
        {
          id: 32,
          label: "历史告警",
          count: trapHisCount,
        },
      ],
    })
  }
  if(treeAlarmTypes.includes('syslog')) {
    treeData.push({
      id: -4,
      label: "Syslog告警",
      type: "syslog",
      count: syslogSum,
      children: [
        {
          id: 41,
          label: "当前告警",
          count: syslogCurrCount,
        },
        {
          id: 42,
          label: "历史告警",
          count: syslogHisCount,
        },
      ],
    })
  }
  if(treeAlarmTypes.includes('ip')) {
    treeData.push({
      id: -5,
      label: "IP告警",
      type: "ip",
      count: ipSum,
      children: [
        {
          id: 51,
          label: "当前告警",
          count: ipCurrCount,
        },
        {
          id: 52,
          label: "历史告警",
          count: ipHisCount,
        },
      ],
    })
  }

  if (targetTypes.length > 0) {
    treeData = treeData.filter((node) => {
      return targetTypes.includes(node.type);
    });
  }
  if(excludeAlarmType) {
    const excludeAlarmTypeArr = excludeAlarmType.split(',')
    treeData = treeData.filter((node) => {
      return !excludeAlarmTypeArr.includes(node.type);
    });
  }

  return { treeData };
};

export const getTreeDataWithCount = async ( targetTypes = [], excludeAlarmType = null, params = {}) => {
  const counts = await getAllCount(params);
  const { treeData } = getTreeData({ ...counts, targetTypes }, excludeAlarmType);

  return { treeData, counts };
};
