import { getObject } from "@/utils/index";

export const getDeviceList = (args = {}) => {
  const data = getObject(args.data);
  const columns = [
    {
      label: "资源名称",
      prop: "resourceLabel",
    },
    {
      label: "管理IP",
      prop: "ip",
    },
    {
      label: "连接状态",
      prop: "connector",
    },
    {
      label: "CPU使用率",
      prop: "cpu",
    },
    {
      label: "入广播包",
      prop: "inPkt",
    },
    {
      label: "出广播包",
      prop: "outPkt",
    },
    {
      label: "出丢包数",
      prop: "outDiscard",
    },
    {
      label: "入丢包数",
      prop: "inDiscard",
    },
    {
      label: "端口",
      prop: "portName",
    },
    {
      label: "VLAN",
      prop: "vlan",
    },
  ];

  return columns.map((item) => {
    return {
      ...item,
      value: data[item.prop],
    };
  });
};
