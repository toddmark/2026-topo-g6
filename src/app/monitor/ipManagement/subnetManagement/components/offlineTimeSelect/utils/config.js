const ONE_DAY = 1; // 1天
const ONE_WEEK = 7; // 7天
const ONE_MONTH = 30; // 30天
const THREE_MONTHS = 90; // 90天
const HALF_YEAR = 180; // 180天
const ONE_YEAR = 365; // 365天

export const getOfflineTimeOptions = () => {
  return [
    { label: "1", value: ONE_DAY },
    { label: "7", value: ONE_WEEK },
    { label: "30", value: ONE_MONTH },
    { label: "90", value: THREE_MONTHS },
    { label: "180", value: HALF_YEAR },
    { label: "365", value: ONE_YEAR },
  ];
};
