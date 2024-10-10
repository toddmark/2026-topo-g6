import { list2Map } from "@/utils/index";

export const getTaskDetailDefaultForm = () => {
  return {
    label: "",
    enable: true, // 管理状态
    description: "",
    cycle: "day",
    time: "",
    validity: 365,
    params: [],
    receiver: [],
  };
};

export const cycleOptions = [
  {
    label: "日",
    value: "day",
  },
  {
    label: "周",
    value: "week",
  },
  {
    label: "月",
    value: "month",
  },
  {
    label: "自定义",
    value: "custom",
  },
];

export const backupNumberOptions = (() => {
  const max = 3;
  const options = [];

  for (let i = 1; i <= max; i++) {
    options.push({ label: `${i}年`, value: i * 365 });
  }

  return options;
})();

export const getTimePickerOptions = () => {
  const timePickerOptions = {
    disabledDate(time) {
      // 禁止选择当前日期之前的日期
      return time.getTime() < new Date().setHours(0, 0, 0, 0);
    },
    disabledTime(date) {
      const current = new Date();
      // 只对选择当前日期的时间进行限制
      if (date.toDateString() === current.toDateString()) {
        const hours = current.getHours();
        const minutes = current.getMinutes();
        const seconds = current.getSeconds();
        return {
          disabledHours() {
            return Array.from({ length: 24 }, (_, i) => i).filter(
              (h) => h < hours
            );
          },
          disabledMinutes(hour) {
            if (hour === hours) {
              return Array.from({ length: 60 }, (_, i) => i).filter(
                (m) => m < minutes
              );
            }
            return [];
          },
          disabledSeconds(hour, minute) {
            if (hour === hours && minute === minutes) {
              return Array.from({ length: 60 }, (_, i) => i).filter(
                (s) => s < seconds
              );
            }
            return [];
          },
        };
      }
      return {
        disabledHours() {
          return [];
        },
        disabledMinutes() {
          return [];
        },
        disabledSeconds() {
          return [];
        },
      };
    },
  };

  return timePickerOptions;
};

export const getExecDialog = () => {
  return {
    visible: false,
    loading: false,
    title: "",
    row: null,
    showBtn: true,
    showSelection: true,
    resourceList: [],
  };
};

export const daysOfWeekOptions = [
  {
    label: "星期一",
    value: 1,
  },
  {
    label: "星期二",
    value: 2,
  },
  {
    label: "星期三",
    value: 3,
  },
  {
    label: "星期四",
    value: 4,
  },
  {
    label: "星期五",
    value: 5,
  },
  {
    label: "星期六",
    value: 6,
  },
  {
    label: "星期日",
    value: 0,
  },
];

export const daysOfMonthOptions = (() => {
  const options = [];

  for (let i = 1; i < 32; i++) {
    options.push({
      label: `${i}号`,
      value: i,
    });
  }

  return options;
})();

export const daysOfWeekMap = list2Map({
  list: daysOfWeekOptions,
  key: "value",
});

export const daysOfMonthMap = list2Map({
  list: daysOfMonthOptions,
  key: "value",
});
