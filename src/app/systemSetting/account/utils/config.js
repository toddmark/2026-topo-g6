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

export const getImportDialogConfig = () => {
  return {
    visible: false,
    tableConfig: {
      selectMode: false,
      height: "600px",
      rowClassName: ({ row }) => {
        if (row.lineThrough) {
          return "el-table__row-line-through";
        }
      },
      columns: [
        {
          name: "name",
          label: "账户",
          width: 100,
        },
        { name: "mobile", label: "手机号", width: 130, widthFixed: true },
        { name: "email", label: "邮箱", width: 180, widthFixed: true },
        {
          name: "roleLabelList",
          label: "角色",
          width: 100,
        },
        {
          name: "description",
          label: "描述",
          width: 100,
        },
      ],
    },
    list: [],
  };
};

export const label2KeyForImport = {
  ["账户"]: {
    key: "name",
  },
  ["手机号"]: {
    key: "mobile",
  },
  ["邮箱"]: {
    key: "email",
  },
  ["角色"]: {
    key: "roleLabelList",
  },
  ["描述"]: {
    key: "description",
  },
};

export const filterLabel2Key = ({ header, label2Key }) => {
  label2Key = Object.keys(label2Key).reduce((filteredLabel2Key, label) => {
    if (header.includes(label)) {
      filteredLabel2Key[label] = label2Key[label];
    }

    return filteredLabel2Key;
  }, {});

  return label2Key;
};

export const filterColumns = ({ columns, label2Key }) => {
  const filteredColumns = columns.filter((col) => {
    const name = col.name;
    const target = Object.keys(label2Key).find((label) => {
      const { key } = label2Key[label];
      return key === name;
    });

    return Boolean(target);
  });

  return filteredColumns;
};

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

