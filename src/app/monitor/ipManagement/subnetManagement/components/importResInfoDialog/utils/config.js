export const getTableConfig = ({ vm }) => {
  return {
    selectMode: false,
    height: "600px",
    columns: [
      { name: "ip", label: "管理IP",  width: 150, type:"IP", widthFixed: true },
      { name: "label", label: "资源名称" },
    ],
  };
};

export const label2Key = {
  ["管理IP"]: {
    key: "ip",
  },
  ["资源名称"]: {
    key: "label",
  },
};
