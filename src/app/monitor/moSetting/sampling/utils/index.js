import { getArray, getObject } from "@/utils";
import { syslogLevel, syslogType } from "../constant";

// 获取采样表单的默认值
export const getDefaultSamplingForm = () => {
  return {
    ipRange: [],
    metaClassList: [],
    description: "",
    parameters: {},
  };
};

// 获取Trap接收表单的默认值
export const getDefaultTrapReceiveForm = () => {
  return {
    id: null,
    enable: true,
    validity: 31,
    port: [],
    ip: [],
  };
};

// 获取Syslog接收表单的默认值
export const getDefaultSyslogReceiveForm = () => {
  return {
    id: null,
    enable: false,
    // 保存时间字段使用枚举值（枚举项：1周、1个月<默认>、3个月）
    validity: 31,
    port: [],
    ip: [],
    config: {},
    // 等级默认勾选第一排4个
    level: syslogLevel.slice(0, 4).map((item, index) => index.toString()),
    // 类型默认全部勾选
    type: syslogType.map((item, index) => index.toString()),
    conditions: [],
  };
};

// 将正在变更状态的项添加到变更映射表中
export const addToChangingMap = (args = {}) => {
  const { row, changingStatusItemsMap } = args;
  changingStatusItemsMap.set(row.id, row);
};

// 从变更映射表中移除已完成变更的项
export const removeFromChangingMap = (args = {}) => {
  const { row, changingStatusItemsMap } = args;
  changingStatusItemsMap.delete(row.id);
};

export const getManageRange = (args = {}) => {
  const { samplingRow, serviceRow, resourceNameLabelMap } = args;
  const ipRange = getArray(serviceRow.ipRange);
  const metaClassList = getArray(serviceRow.metaClassList);
  const ipRangeStr = ipRange.join(", ");
  const resourceClassStr = metaClassList
    .map((res) => {
      return resourceNameLabelMap[res];
    })
    .join(", ");
  const isDefaultSampling = samplingRow.appId === "default-sampling"; // 是否为系统默认采集器

  let manageRange = "";

  // 指标采集
  if (serviceRow.type === "sampling") {
    if (isDefaultSampling) {
      // 系统默认采集器，指标采集的管理范围为空
      manageRange = "";
    } else {
      manageRange = [resourceClassStr, ipRangeStr]
        .filter((item) => Boolean(item))
        .join(", ");
      // 非默认采集器，指标采集的管理范围为空，管理范围显示无效
      if (samplingRow.flag !== '0') {
        if (!manageRange) {
          manageRange = '无效';
        }
      }
    }

  } else if (serviceRow.type === "trap") {
    // 日志采集
    const trapInfo = getObject(serviceRow._trapInfo);
    const syslogInfo = getObject(serviceRow._syslogInfo);

    if (trapInfo.ip === syslogInfo.ip && trapInfo.ip) {
      manageRange = `Trap, Syslog(${trapInfo.ip})`;
    } else {
      const manageRangeList = [];

      if (trapInfo.ip) {
        manageRangeList.push(`Trap(${trapInfo.ip})`);
      }

      if (syslogInfo.ip) {
        manageRangeList.push(`Syslog(${syslogInfo.ip})`);
      }

      manageRange = manageRangeList.join(", ");
    }
    if (!manageRange) {
      manageRange = "全部";
    }
  }

  return manageRange;
};

// 判断是否有正在改变的项
// 检查是否存在正在变更状态的项
// @param {Object} args - 包含rows（行数据）和changingStatusItemsMap（状态变更映射表）
// @returns {Object} 返回是否有正在变更的状态
export const isSomeChanging = (args = {}) => {
  const { rows, changingStatusItemsMap, removeFromChangingMap } = args;
  const allMemberList = rows.reduce((allMemberList, row) => {
    const memberList = getArray(row.memberList);
    return [...allMemberList, ...memberList];
  }, []);

  const { ifSomeChanging } = allMemberList.reduce(
    (acc, item) => {
      let { ifSomeChanging } = acc; // 总计算，只要有一个改变，就为true
      let itemStillChanging = false; // 当前的item是否改变
      const changingItem = changingStatusItemsMap.get(item.id);

      if (changingItem) {
        const isFinished = changingItem.runningStatus === item.runningStatus;

        if (isFinished) {
          removeFromChangingMap({ row: item, changingStatusItemsMap });
        }

        itemStillChanging = !isFinished;
      } else {
        itemStillChanging = false;
      }

      ifSomeChanging = ifSomeChanging || itemStillChanging;

      return { ifSomeChanging };
    },
    { ifSomeChanging: false }
  );

  return { ifSomeChanging };
};

// 判断是否显示启动服务按钮
// @param {Object} args - 包含当前行数据
// @returns {boolean} 返回是否显示启动服务按钮
export const isShowStartServiceBtn = (args = {}) => {
  const { row } = args;
  const isSamplingOpenned = row._parentRow.status === "1";
  const isOutServicing = row.status === "0";

  return isSamplingOpenned && isOutServicing;
};

// 判断是否显示停止服务按钮
// @param {Object} args - 包含当前行数据
// @returns {boolean} 返回是否显示停止服务按钮
export const isShowStopServiceBtn = (args = {}) => {
  const { row } = args;
  const isSamplingOpenned = row._parentRow.status === "1";
  const isServicing = row.status === "1";

  return isSamplingOpenned && isServicing;
};
