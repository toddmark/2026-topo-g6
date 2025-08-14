import { isEmptyStrOrNull, toPureNumber } from "@/utils/index";
import { ONLINE_STATUS, OFFLINE_STATUS, UNKNOWN_STATUS } from "./config";

export const getGroupName = ({ total = 255, groupSize = 20 } = {}) => {
  const groupName = [];
  let count = 0;
  let start = 0;
  let end = -1;

  for (let i = 0; i <= total; i++) {
    count++;

    if (count === groupSize || i === total) {
      count = 0;
      start = end + 1;
      end = i;

      groupName.push({ start, end });
    }
  }

  return groupName;
};

export const formatDuration = (time1, time2) => {
  if (time1 == null || time1 === "") {
    return "";
  }
  if (time2 == null) {
    time2 = parseInt(new Date().getTime());
  }
  if (time2 <= time1) {
    return "1秒";
  }
  let now = Math.ceil((time2 - time1) / 1000); // 测试要求秒往上取整
  let d = 0;
  let h = -1;
  let m = -1;
  let s = -1;
  if (now < 60) {
    s = now;
  } else if (3600 > now && now >= 60) {
    m = Math.floor(now / 60);
    s = now - m * 60;
  } else if (86400 > now && now >= 3600) {
    h = Math.floor(now / 3600);
    m = Math.floor((now - h * 3600) / 60);
    s = now - h * 3600 - m * 60;
  } else if (now >= 86400) {
    d = Math.floor(now / 86400);
    h = Math.floor((now - d * 86400) / 3600);
    m = Math.floor((now - d * 86400 - h * 3600) / 60);
    s = now - d * 86400 - h * 3600 - m * 60;
  }
  let result = "";
  if (d > 0) {
    // 最多显示30天
    if (d > 30) {
      d = 30;
    }
    result += `超过${d}天`;
    return result;
  }
  if (h > 0) {
    result += h + "时";
  }
  if (m > 0) {
    result += m + "分";
  }
  if (s > 0) {
    result += s + "秒";
  }
  return result;
};

export const getIsUsed = (args = {}) => {
  let { data, durationDays } = args;
  const usedStatuses = [ONLINE_STATUS]; // 在线肯定是已使用

  // 如果durationDays（筛选范围）为空，那么在线、离线、未检测都算作已使用
  if (isEmptyStrOrNull(durationDays)) {
    usedStatuses.push(OFFLINE_STATUS, UNKNOWN_STATUS);
  } else {
    // 筛选范围不为空，首先在线的肯定是已使用，那么判断离线的时长是否在范围内
    // 如果在范围内，那么离线的也是已使用
    durationDays = toPureNumber({ value: durationDays });

    if (durationDays && typeof data.offlineTime === "number") {
      const actualDuration = Date.now() - data.offlineTime;
      const isInFrame = actualDuration < durationDays * 24 * 60 * 60 * 1000;
      // 离线时长在范围内，那么当前的状态也是已使用
      if (isInFrame) {
        usedStatuses.push(data.ipStatus);
      }
    } else {
      // 没有离线范围durationDays，那么离线、未检测的也是已使用
      usedStatuses.push(OFFLINE_STATUS, UNKNOWN_STATUS);
    }
  }

  const statusIsUsed = usedStatuses.includes(data.ipStatus);

  // 是否已分配
  const { _used } = data;

  // 如果筛选范围为空，那么在线、离线都算作已使用
  if (isEmptyStrOrNull(durationDays)) {
    return statusIsUsed || _used;
  } else {
    // 如果筛选范围不为空，那么只有在线的算作已使用
    return statusIsUsed;
  }
};

export const isShowLastType = (args = {}) => {
  const { data } = args;
  const { ipStatus, lastType } = data;

  return ipStatus === ONLINE_STATUS && lastType != null && lastType !== "";
};

export const getIpStatusValue = (args = {}) => {
  const { data, vm } = args;
  const { ipStatus, lastType } = data;
  let value = vm.__translateByEnum("ip_monitor_status", ipStatus);

  if (isShowLastType({ data })) {
    value += vm.__translateByEnum("ip_check_type", lastType);
  }

  return value;
};
