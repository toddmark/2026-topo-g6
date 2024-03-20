export const getDatePickerOptions = () => {
  const pickerOptions = {
    shortcuts: [
      {
        text: "最近一天",
        onClick(picker) {
          const end = new Date();
          const start = new Date();
          const oneDayMilliseconds = 86400000; // 3600 * 1000 * 24
          start.setTime(start.getTime() - oneDayMilliseconds);
          picker.$emit("pick", [start, end]);
        },
      },
      {
        text: "最近一周",
        onClick(picker) {
          const end = new Date();
          const start = new Date();
          const oneWeekMilliseconds = 604800000; // 3600 * 1000 * 24 * 7
          start.setTime(start.getTime() - oneWeekMilliseconds);
          picker.$emit("pick", [start, end]);
        },
      },
      {
        text: "最近一个月",
        onClick(picker) {
          const end = new Date();
          const start = new Date();
          const oneMonthMilliseconds = 2592000000; // 3600 * 1000 * 24 * 30
          start.setTime(start.getTime() - oneMonthMilliseconds);
          picker.$emit("pick", [start, end]);
        },
      },
      {
        text: "最近三个月",
        onClick(picker) {
          const end = new Date();
          const start = new Date();
          const threeMonthsMilliseconds = 7776000000; // 3600 * 1000 * 24 * 90
          start.setTime(start.getTime() - threeMonthsMilliseconds);
          picker.$emit("pick", [start, end]);
        },
      },
    ],
  };

  return pickerOptions;
};
