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
          label: "账户组",
          width: 100,
        },
        {
          name: "accountLabelList",
          label: "账户",
          width: 100,
        },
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
  ["账户组"]: {
    key: "name",
  },
  ["账户"]: {
    key: "accountLabelList",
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
