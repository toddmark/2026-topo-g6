export const getImportDialogConfig = () => {
  return {
    visible: false,
    tableConfig: {
      selectMode: false,
      height: "600px",
      rowClassName: ({row}) => {
        if (row.lineThrough) {
          return "el-table__row-line-through";
        }
      },
      columns: [
        {
          name: "name",
          label: "姓名",
          width: 100,
        },
        {
          name: "gender",
          label: "性别",
          width: 100,
        },
        {
          name: "account",
          label: "账户",
          width: 100,
        },
        {
          name: "department",
          label: "部门",
          width: 100,
        },
        {
          name: "residence",
          label: "户籍地址",
          width: 100,
        },
        {
          name: "address",
          label: "通讯地址",
          width: 100,
        },
        {
          name: "idCard",
          label: "身份证号",
          width: 100,
        },
      ],
    },
    list: [],
  };
};

export const label2KeyForImport = {
  ["姓名"]: {
    key: "name",
  },
  ["性别"]: {
    key: "gender",
  },
  ["账户"]: {
    key: "account",
  },
  ["部门"]: {
    key: "department",
  },
  ["户籍地址"]: {
    key: "residence",
  },
  ["通讯地址"]: {
    key: "address",
  },
  ["身份证号"]: {
    key: "idCard",
  }
};

export const filterLabel2Key = ({header, label2Key}) => {
  label2Key = Object.keys(label2Key).reduce((filteredLabel2Key, label) => {
    if (header.includes(label)) {
      filteredLabel2Key[label] = label2Key[label];
    }

    return filteredLabel2Key;
  }, {});

  return label2Key;
};

export const filterColumns = ({columns, label2Key}) => {
  const filteredColumns = columns.filter((col) => {
    const name = col.name;
    const target = Object.keys(label2Key).find((label) => {
      const {key} = label2Key[label];
      return key === name;
    });

    return Boolean(target);
  });

  return filteredColumns;
};
