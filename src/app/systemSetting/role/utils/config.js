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
          label: "标识",
          width: 100,
        },
        {
          name: "label",
          label: "名称",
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
  ["标识"]: {
    key: "name",
  },
  ["名称"]: {
    key: "label",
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

