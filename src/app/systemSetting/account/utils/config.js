export const timePickerOptions = {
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
