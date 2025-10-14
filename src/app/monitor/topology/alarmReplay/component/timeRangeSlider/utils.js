// 将字符串时间转换为Date对象以便比较
function convertToDateObjects(data) {
  return data.map((item) => ({
    ...item,
    alarmTime: new Date(item.alarmTime),
    recoverTime: new Date(item.recoverTime),
  }));
}

// 生成所有10秒时间段
function generateTimeIntervals(timeRange) {
  if (!timeRange) {
    return;
  }
  const start = new Date(timeRange[0]);
  const end = new Date(timeRange[1]);
  const intervals = [];
  const intervalMs = 10000; // 10秒

  let current = new Date(start.getTime());

  while (current < end) {
    const next = new Date(current.getTime() + intervalMs);
    intervals.push({
      start: new Date(current),
      end: next < end ? next : new Date(end),
      label: `${formatDateTime(current)}~${formatDateTime(
        next < end ? next : end
      )}`,
    });
    current = next;
  }

  return intervals;
}

// 格式化日期时间为字符串
function formatDateTime(date) {
  return `${date.getFullYear()}-${padZero(date.getMonth() + 1)}-${padZero(
    date.getDate()
  )} ${padZero(date.getHours())}:${padZero(date.getMinutes())}:${padZero(
    date.getSeconds()
  )}`;
}

// 补零函数，确保时间格式正确
function padZero(num) {
  return num < 10 ? `0${num}` : num;
}

// 统计每个时间段的告警情况（包含最大告警等级）
function calculateAlarmStats({ alarmData, intervals, timeRange }) {
  return intervals.map((interval) => {
    // 统计告警产生数：alarmTime在当前时间段内
    const createCount = alarmData.filter(
      (item) =>
        item.alarmTime >= interval.start && item.alarmTime < interval.end
    ).length;

    // 统计告警恢复数：recoverTime在当前时间段内
    const recoverCount = alarmData.filter(
      (item) =>
        item.recoverTime >= interval.start && item.recoverTime < interval.end
    ).length;

    // 获取当前活跃告警
    const activeAlarms = alarmData.filter((item) => {
      if (item.recoverTime === null) {
        item.recoverTime = new Date(timeRange[1]).getTime() + 1000;
      }
      return (
        // 告警时间在间隔开始时间之前 && 告警恢复时间在间隔结束时间之后
        item.alarmTime <= interval.start && item.recoverTime >= interval.end - 1 ||
        // 告警时间在间隔开始时间之后 && 告警恢复时间在间隔结束时间之前
        item.alarmTime >= interval.start && item.alarmTime < interval.end - 1 && item.recoverTime >= interval.end
      );
    });

    // 统计当前活跃告警数
    const activeCount = activeAlarms.length;

    // 计算最大告警等级
    const maxAlarmLevel =
      activeAlarms.length > 0
        ? Math.max(...activeAlarms.map((alarm) => alarm.alarmLevel))
        : 0; // 没有活跃告警时为0

    return {
      intervalLabel: interval.label,
      startTime: interval.start,
      endTime: interval.end,
      alarmCreateCount: createCount,
      alarmRecoverCount: recoverCount,
      activeAlarmCount: activeCount,
      maxAlarmLevel: maxAlarmLevel,
    };
  });
}

const getAlarmTimeResult = ({ alarmList, timeRange }) => {
  // 转换时间字符串为Date对象
  const formattedData = convertToDateObjects(alarmList);

  // 生成时间间隔（26号0点到27号0点，每10秒一个）
  const intervals = generateTimeIntervals(timeRange);

  // 计算统计结果
  const stats = calculateAlarmStats({
    alarmData: formattedData,
    intervals,
    timeRange,
  });
  // runStatistics(alarmList, timeRange);
  return stats;
};
// 执行统计并输出结果(调试用)
function runStatistics(alarmList, timeRange) {
  // 转换时间字符串为Date对象
  const formattedData = convertToDateObjects(alarmList);

  // 生成时间间隔（26号0点到27号0点，每10秒一个）
  const intervals = generateTimeIntervals(timeRange);
  console.log(`总时间段数量: ${intervals.length}`);

  // 计算统计结果
  const stats = calculateAlarmStats({
    alarmData: formattedData,
    intervals,
    timeRange,
  });

  // 输出有数据的时间段
  console.log("\n有告警活动的时间段统计结果:");
  const nonZeroStats = stats.filter(
    (stat) =>
      stat.alarmCreateCount > 0 ||
      stat.alarmRecoverCount > 0 ||
      stat.activeAlarmCount > 0
  );
  console.log(`☢️ ~ runStatistics ~ nonZeroStats:`, nonZeroStats);

  // 格式化输出，添加表头
  console.log("时间段".padEnd(32) + " 产生  恢复  当前活跃  最大等级");
  console.log("-".repeat(60));

  nonZeroStats.forEach((stat) => {
    const line = `${stat.intervalLabel.padEnd(32)}  ${stat.alarmCreateCount
      .toString()
      .padStart(2)}  ${stat.alarmRecoverCount
      .toString()
      .padStart(2)}  ${stat.activeAlarmCount
      .toString()
      .padStart(4)}      ${stat.maxAlarmLevel.toString().padStart(2)}`;
      console.log(line);
  });

  return stats;
}

export { getAlarmTimeResult };
