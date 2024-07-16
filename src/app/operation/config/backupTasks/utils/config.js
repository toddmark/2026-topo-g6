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

export const cycle2CN = {
  day: "每日",
  week: "每周一",
  month: "每月1号",
  custom: "",
};
