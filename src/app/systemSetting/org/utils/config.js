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
          name: "parents",
          label: "父节点",
          width: 100,
        },
        {
          name: "name",
          label: "组织",
          width: 100,
        },
        {
          name: "category",
          label: "组织分类",
          width: 100,
        },
        {
          name: "description",
          label: "描述",
          width: 100,
        },
        {
          name: "userName",
          label: "负责人",
          width: 100,
        },
      ],
    },
    list: [],
  };
};

export const label2KeyForImport = {
  ["父节点"]: {
    key: "parents",
  },
  ["组织"]: {
    key: "name",
  },
  ["组织分类"]: {
    key: "category",
  },
  ["描述"]: {
    key: "description",
  },
  ["负责人"]: {
    key: "userName",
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
