const getOperation = ({ vm }) => {
  return {
    width: 200,
    actions: [
      {
        name: "moveUp",
        label: "上移",
        icon: "dictionary-top",
        immediate: true,
        act: vm.moveUp,
        validate: (row, index) => {
          return index !== 0;
        },
      },
      {
        name: "toTop",
        label: "置顶",
        icon: "dictionary-upload",
        immediate: true,
        act: vm.toTop,
        validate: (row, index) => {
          return index !== 0;
        },
      },
      {
        name: "moveDown",
        label: "下移",
        icon: "dictionary-bottom",
        immediate: true,
        act: vm.moveDown,
        validate: (row, index) => {
          return index !== vm.tableData.length - 1;
        },
      },
      {
        name: "toBottom",
        label: "置底",
        icon: "dictionary-download",
        immediate: true,
        act: vm.toBottom,
        validate: (row, index) => {
          return index !== vm.tableData.length - 1;
        },
      },
      {
        name: "delete",
        label: "删除",
        icon: "delete",
        act: vm.singleDel,
      },
    ],
  };
};

export const getTableConfig = (args = {}) => {
  const { vm } = args;
  const { disabled } = vm;
  const selectMode = disabled ? false : "multi";
  const operation = disabled ? void 0 : getOperation({ vm });

  return {
    selectMode,
    columns: [
      {
        name: "label",
        label: "名称",
        type: "template",
      },
      {
        name: "value",
        label: "值",
        type: "template",
      },
      {
        name: "description",
        label: "描述",
        type: "template",
      },
    ],
    operation,
    sort: { column: "updatedTime", order: "desc" },
  };
};
