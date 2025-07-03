export const getVariableTableRows = () => {
  return [
    {
      name: "nodeName",
      label: "节点名称",
    },
    {
      name: "value",
      label: "值",
    },
    {
      name: "valueType",
      label: "值类型",
    },
    {
      name: "sourceTime",
      label: "源时间",
      type: Date,
    },
    {
      name: "serverTime",
      label: "服务器时间",
      type: Date,
    },
  ];
};
