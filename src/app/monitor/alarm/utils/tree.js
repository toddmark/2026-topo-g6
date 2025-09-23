import alarmService from "@/api/monitor/alarmService";
import store from "@/store/index.js";
import { levelOrderTraversal } from "@/utils/tree.js";
import { getArray } from "@/utils/index.js";
import { CURRENT, HISTORY } from "./constant";

export const getAllCount = async (params, args = {}) => {
  const { isJoinOffline = true } = args;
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
          } else if (["perf", "offline"].includes(d.alarmType)) {
            // 性能告警中，加入离线告警类型，一起统计
            // 但isJoinOffline为false时，不统计离线告警
            if (isJoinOffline || d.alarmType == "perf") {
              // 离线告警的数量算在性能告警中
              if (d.alarmStatus == "ALARM") {
                perfCurrCount += d.count;
              } else {
                perfHisCount += d.count;
              }
              perfSum += d.count;
            }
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
  targetTypes = null,
  excludeAlarmType = null,
  onlyAlarmOrHistory= null
} = {}) => {
  let excludeAlarmTypeArr = []
  if(excludeAlarmType) {
    excludeAlarmTypeArr = excludeAlarmType.split(',')
  }
  let treeData = []
  const treeAlarmTypes = store.state.app.config.alarm.config.treeAlarmTypes
  if(treeAlarmTypes.includes('perf') && (targetTypes == null || targetTypes.includes('perf') || targetTypes.includes('offline')) && !excludeAlarmTypeArr.includes('perf')) {
    const perfData = {
      id: -1,
      label: "性能告警",
      type: "perf",
      count: perfSum,
      children: [],
    }
    if(onlyAlarmOrHistory != null) {
      if(onlyAlarmOrHistory == 'ALARM') {
        perfData.children.push({
          id: 11,
          label: "当前告警",
          count: perfCurrCount,
          tag: CURRENT,
        })
      } else if(onlyAlarmOrHistory == 'RECOVER') {
        perfData.children.push({
          id: 12,
          label: "历史告警",
          count: perfHisCount,
          tag: HISTORY,
        })
      }
    } else {
      perfData.children.push({
        id: 11,
        label: "当前告警",
        count: perfCurrCount,
        tag: CURRENT,
      })
      perfData.children.push({
        id: 12,
        label: "历史告警",
        count: perfHisCount,
        tag: HISTORY,
      })
    }
    treeData.push(perfData)
  }
  if(treeAlarmTypes.includes('storm') && (targetTypes == null || targetTypes.includes('storm')) && !excludeAlarmTypeArr.includes('storm')) {
    const stormData = {
      id: -2,
      label: "网络风暴告警",
      type: "storm",
      count: netStormSum,
      children: [],
    }
    if(onlyAlarmOrHistory != null) {
      if(onlyAlarmOrHistory == 'ALARM') {
        stormData.children.push({
          id: 21,
          label: "当前告警",
          count: netStormCurrCount,
          tag: CURRENT,
        })
      } else if(onlyAlarmOrHistory == 'RECOVER') {
        stormData.children.push({
          id: 22,
          label: "历史告警",
          count: netStormHisCount,
          tag: HISTORY,
        })
      }
    } else {
      stormData.children.push({
        id: 21,
        label: "当前告警",
        count: netStormCurrCount,
        tag: CURRENT,
      })
      stormData.children.push({
        id: 22,
        label: "历史告警",
        count: netStormHisCount,
        tag: HISTORY,
      })
    }
    treeData.push(stormData)
  }
  if(treeAlarmTypes.includes('trap') && (targetTypes == null || targetTypes.includes('trap')) && !excludeAlarmTypeArr.includes('trap')) {
    const trapData = {
      id: -3,
      label: "Trap告警",
      type: "trap",
      count: trapSum,
      children: [],
    }
    if(onlyAlarmOrHistory != null) {
      if(onlyAlarmOrHistory == 'ALARM') {
        trapData.children.push({
          id: 31,
          label: "当前告警",
          count: trapCurrCount,
          tag: CURRENT,
        })
      } else if(onlyAlarmOrHistory == 'RECOVER') {
        trapData.children.push({
          id: 32,
          label: "历史告警",
          count: trapHisCount,
          tag: HISTORY,
        })
      }
    } else {
      trapData.children.push({
        id: 31,
        label: "当前告警",
        count: trapCurrCount,
        tag: CURRENT,
      })
      trapData.children.push({
        id: 32,
        label: "历史告警",
        count: trapHisCount,
        tag: HISTORY,
      })
    }
    treeData.push(trapData)
  }
  if(treeAlarmTypes.includes('syslog') && (targetTypes == null || targetTypes.includes('syslog')) && !excludeAlarmTypeArr.includes('syslog')) {
    const syslogData = {
      id: -4,
      label: "Syslog告警",
      type: "syslog",
      count: syslogSum,
      children: [],
    }
    if(onlyAlarmOrHistory != null) {
      if(onlyAlarmOrHistory == 'ALARM') {
        syslogData.children.push({
          id: 41,
          label: "当前告警",
          count: syslogCurrCount,
          tag: CURRENT,
        })
      } else if(onlyAlarmOrHistory == 'RECOVER') {
        syslogData.children.push({
          id: 42,
          label: "历史告警",
          count: syslogHisCount,
          tag: HISTORY,
        })
      }
    } else {
      syslogData.children.push({
        id: 41,
        label: "当前告警",
        count: syslogCurrCount,
        tag: CURRENT,
      })
      syslogData.children.push({
        id: 42,
        label: "历史告警",
        count: syslogHisCount,
        tag: HISTORY,
      })
    }
    treeData.push(syslogData)
  }
  if(treeAlarmTypes.includes('ip') && (targetTypes == null || targetTypes.includes('ip')) && !excludeAlarmTypeArr.includes('ip')) {
    const ipData = {
      id: -5,
      label: "IP告警",
      type: "ip",
      count: ipSum,
      children: [],
    }
    if(onlyAlarmOrHistory != null) {
      if(onlyAlarmOrHistory == 'ALARM') {
        ipData.children.push({
          id: 51,
          label: "当前告警",
          count: ipCurrCount,
          tag: CURRENT,
        })
      } else if(onlyAlarmOrHistory == 'RECOVER') {
        ipData.children.push({
          id: 52,
          label: "历史告警",
          count: ipHisCount,
          tag: HISTORY,
        })
      }
    } else {
      ipData.children.push({
        id: 51,
        label: "当前告警",
        count: ipCurrCount,
        tag: CURRENT,
      })
      ipData.children.push({
        id: 52,
        label: "历史告警",
        count: ipHisCount,
        tag: HISTORY,
      })
    }
    treeData.push(ipData)
  }
  return { treeData };
};

export const getTreeDataWithCount = async (args = {}) => {
  const {targetTypes = null, excludeAlarmType = null, onlyAlarmOrHistory = null, params = {}, isJoinOffline = true} = args;
  const counts = await getAllCount(params, { isJoinOffline });
  const { treeData } = getTreeData({ ...counts, targetTypes, excludeAlarmType, onlyAlarmOrHistory});
  let firstCurrCount = null
  for(const node of treeData) {
    if(node.type == 'perf' && counts.perfCurrCount > 0) {
      firstCurrCount = 'perfCurrCount'
      break
    } else if(node.type == 'storm' && counts.netStormCurrCount > 0) {
      firstCurrCount = 'netStormCurrCount'
      break
    } else if(node.type == 'trap' && counts.trapCurrCount > 0) {
      firstCurrCount = 'trapCurrCount'
      break
    } else if(node.type == 'syslog' && counts.syslogCurrCount > 0) {
      firstCurrCount = 'syslogCurrCount'
      break
    } else if(node.type == 'ip' && counts.ipCurrCount > 0) {
      firstCurrCount = 'ipCurrCount'
      break
    }
  }
  return { treeData, counts, firstCurrCount };
};

export const getAllKeys = () => {
  const keys = [];
  const { treeData } = getTreeData();

  levelOrderTraversal({
    root: treeData,
    cb: ({ node }) => {
      const children = getArray(node.children);

      if (children.length > 0) {
        keys.push(node.id);
      }
    },
  });

  return keys;
};
