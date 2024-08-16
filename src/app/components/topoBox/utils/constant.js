import utils from "@/utils/utils";
const { uuid } = utils;
export const TOPO_NODE = `topo-node-${uuid()}`;
export const TOPO_EDGE = `topo-edge-${uuid()}`;
export const TOPO_QUADRATIC = `topo-quadratic-${uuid()}`;

export const layoutOptions = [
  {
    value: "dagre",
    label: "树形",
    icon: "#icon-a-ziyuan2",
  },
  {
    value: "radial",
    label: "辐射",
    icon: "#icon-fushe1",
  },
  {
    value: "grid",
    label: "网格",
    icon: "#icon-bujufangshi-wangge1",
  },
  {
    value: "circular",
    label: "环形",
    icon: "#icon-bujufangshi-huanxing1",
  },
  {
    value: "concentric",
    label: "同心圆",
    icon: "#icon-bujufangshi-tongxinyuan1",
  },
];

export const nodeLabelOptions = [
  {
    value: "labelName",
    label: "图元名称",
  },
  {
    value: "resourceName",
    label: "资源名称",
  },
  {
    value: "manageIP",
    label: "管理IP",
  },
  {
    value: "MACaddress",
    label: "MAC地址",
  },
];
