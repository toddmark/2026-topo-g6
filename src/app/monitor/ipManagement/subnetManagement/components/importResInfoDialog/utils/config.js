export const getTableConfig = ({ vm }) => {
  return {
    selectMode: false,
    columns: [
      { name: "ip", label: "IP地址", width: 150, widthFixed: true },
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
