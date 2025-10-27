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
// 高性能实现（O(N + K)）：
// - 将时间轴按 10s 分桶（K 个时间段），对每条告警（N 条）仅做一次映射，避免对每段重复全量遍历。
// - 使用差分数组 diffActive 表示区间覆盖变化，通过前缀和得到每段活跃数量。
// - 通过开始/结束事件维护一个等级计数 Map，实时得到当前最大告警等级。
// 边界与区间语义：
// - 时间段采用半开区间 [start, end)，与原逻辑 ">= start && < end" 保持一致。
// - 对于 recoverTime 为空，使用 timeRange[1] + 1000ms 作为开放结束，使告警覆盖至末段。
function calculateAlarmStats({ alarmData, intervals, timeRange }) {
  const k = intervals.length;
  if (k === 0) return [];
  const startTs = intervals[0].start.getTime();
  const endTs = intervals[k - 1].end.getTime();
  const intervalMs = intervals[0].end.getTime() - intervals[0].start.getTime();

  // 每个时间段上的产生/恢复计数
  const creates = new Array(k).fill(0);
  const recovers = new Array(k).fill(0);
  // 活跃告警差分数组：在区间开始 +1，区间结束 -1
  const diffActive = new Array(k + 1).fill(0);
  // 等级事件：在区间开始加入等级，在区间结束移除等级
  const startEvents = Array.from({ length: k + 1 }, () => []);
  const endEvents = Array.from({ length: k + 1 }, () => []);

  // 统一转为时间戳，避免频繁 Date 运算
  const list = alarmData.map((it) => ({
    alarmTime: it.alarmTime instanceof Date ? it.alarmTime.getTime() : +it.alarmTime,
    recoverTime: it.recoverTime === null || it.recoverTime === undefined
      ? null
      : (it.recoverTime instanceof Date ? it.recoverTime.getTime() : +it.recoverTime),
    alarmLevel: it.alarmLevel,
  }));

  // 对于未恢复告警，设为 timeRange 末端 + 1000ms，确保覆盖到最后一个分桶
  const openEndDefault = new Date(timeRange[1]).getTime() + 1000;

  const totalLen = endTs - startTs;
  // 判断时间戳是否落在整体时间轴 [startTs, endTs) 内
  function inRange(ts) { return ts >= startTs && ts < endTs; }
  // floor/ceil 到分桶索引：用于产生/恢复计数以及区间覆盖映射
  function toIdxFloor(ts) { return Math.floor((ts - startTs) / intervalMs); }
  function toIdxCeil(ts) { return Math.ceil((ts - startTs) / intervalMs); }

  // 一次遍历每条告警，完成：
  // - 产生/恢复计数分桶
  // - 活跃覆盖的差分更新
  // - 等级开始/结束事件登记
  for (let i = 0; i < list.length; i++) {
    const a = list[i];
    const alarmTs = a.alarmTime;
    const recoverTs = (a.recoverTime == null ? openEndDefault : a.recoverTime);

    if (inRange(alarmTs)) {
      const idx = toIdxFloor(alarmTs);
      if (idx >= 0 && idx < k) creates[idx]++;
    }
    if (inRange(recoverTs)) {
      const idx = toIdxFloor(recoverTs);
      if (idx >= 0 && idx < k) recovers[idx]++;
    }

    let startIdx = Math.max(0, toIdxFloor(alarmTs));
    let endExclusive = Math.min(k, toIdxFloor(recoverTs));
    // 仅当与时间轴有交集时才更新差分与事件
    console.log('startIdx, endExclusive', startIdx, endExclusive);
    if (startIdx < k && endExclusive > 0) {
      if (startIdx < 0) startIdx = 0;
      if (endExclusive > k) endExclusive = k;
      diffActive[startIdx] += 1;
      diffActive[endExclusive] -= 1;
      startEvents[startIdx].push(a.alarmLevel || 0);
      endEvents[endExclusive].push(a.alarmLevel || 0);
    }
  }

  // 前缀和得到每个分桶的活跃告警数量
  const activeCounts = new Array(k);
  let running = 0;
  for (let i = 0; i < k; i++) {
    running += diffActive[i];
    activeCounts[i] = running;
  }

  // 维护当前活跃的等级多重集合（Map计数），随开始/结束事件更新并计算当前最大等级
  const levelCount = new Map();
  let currentMax = 0;
  const maxLevels = new Array(k);
  function addLevel(lv) {
    const c = (levelCount.get(lv) || 0) + 1;
    levelCount.set(lv, c);
    if (lv > currentMax) currentMax = lv;
  }
  function removeLevel(lv) {
    const c = (levelCount.get(lv) || 0) - 1;
    if (c <= 0) levelCount.delete(lv); else levelCount.set(lv, c);
    if (lv === currentMax && !levelCount.has(lv)) {
      let max = 0;
      for (const key of levelCount.keys()) if (key > max) max = key;
      currentMax = max;
    }
  }

  // 顺序扫描每个分桶：先应用开始事件，再应用结束事件，得到该分桶的最大等级
  for (let i = 0; i < k; i++) {
    const starts = startEvents[i];
    for (let j = 0; j < starts.length; j++) addLevel(starts[j]);
    const ends = endEvents[i];
    for (let j = 0; j < ends.length; j++) removeLevel(ends[j]);
    maxLevels[i] = levelCount.size ? currentMax : 0;
  }

  // 组装结果，与原返回结构保持一致
  const res = new Array(k);
  for (let i = 0; i < k; i++) {
    const interval = intervals[i];
    res[i] = {
      intervalLabel: interval.label,
      startTime: interval.start,
      endTime: interval.end,
      alarmCreateCount: creates[i],
      alarmRecoverCount: recovers[i],
      activeAlarmCount: activeCounts[i],
      maxAlarmLevel: maxLevels[i],
    };
  }
  return res;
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
