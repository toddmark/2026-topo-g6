export const getKeywords = ({ labels }) =>
  Array.from(new Set(labels.filter((label) => label))).join(" ");

export const getAlarmTypeArray = ({ currType } = {}) => {
  if (!currType) return [];

  const alarmType = [currType];

  // 性能告警中，加入离线告警类型，一起请求
  if (currType === "perf") {
    alarmType.push("offline");
  }

  return alarmType;
};

export const getAlarmTypeString = ({ currType } = {}) => {
  const alarmType = getAlarmTypeArray({ currType });
  return alarmType.join(",");
};
