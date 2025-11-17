import { getArray, tryParse } from "@/utils/index";

export const getReqData = (args = {}) => {
  const list = getArray(args.list);

  return list.map((item) => {
    const { alarmValue, ipAlarmStrategy } = item;

    return {
      alarmData: tryParse(alarmValue),
      ipAlarmStrategy,
    };
  });
};
