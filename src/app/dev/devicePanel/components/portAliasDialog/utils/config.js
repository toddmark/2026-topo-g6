export const getTableConfig = () => {
  return {
    selectMode: "none",
    height: 600,
    columns: [
      {
        name: "label",
        label: "端口序号",
        width: 100,
      },
      {
        name: "portAlias",
        label: "端口别名",
        width: 100,
        type: "template",
      },
    ],
  };
};
