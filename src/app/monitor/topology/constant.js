import { getDefaultColor } from "./g6Assets/utils";

export const alignOptions = [
  {
    value: "left",
    label: "左对齐",
    icon: "#icon-duiqifangshi-zuoduiqi1",
  },
  {
    value: "right",
    label: "右对齐",
    icon: "#icon-duiqifangshi-youduiqi1",
  },
  {
    value: "centerHorizontal",
    label: "水平居中",
    icon: "#icon-duiqifangshi-shuipingjuzhong1",
  },
  {
    value: "verticalCenter",
    label: "垂直居中",
    icon: "#icon-duiqifangshi-chuizhijuzhong1",
  },
  {
    value: "top",
    label: "顶部对齐",
    icon: "#icon-duiqifangshi-dingbuduiqi1",
  },
  {
    value: "bottom",
    label: "底部对齐",
    icon: "#icon-duiqifangshi-dibuduiqi1",
  },
  {
    value: "horizontalAvg",
    label: "水平平均分布",
    icon: "#icon-duiqifangshi-shuipingpingjunfenbu1",
  },
  {
    value: "verticalAvg",
    label: "垂直平均分布",
    icon: "#icon-duiqifangshi-chuizhipingjunfenbu1",
  },
];
export const layoutOptions = [
  // {
  //   value: "tree-layout",
  //   label: "树形",
  //   icon: "#icon-a-ziyuan2",
  // },
  {
    value: "dagre",
    label: "树形",
    icon: '#icon-a-ziyuan2',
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
  // {
  //   value: "force",
  //   label: "弹力",
  //   icon: '#icon-bujufangshi-huanxing1',
  // },
  // {
  //   value: "force2",
  //   label: "force2",
  //   icon: { dark: '#icon-bujufangshi-huanxing2', light: '#icon-bujufangshi-huanxing1' },
  // },
  // {
  //   value: "forceAtlas2",
  //   label: "forceAtlas2",
  //   icon: { dark: '#icon-bujufangshi-huanxing2', light: '#icon-bujufangshi-huanxing1' },
  // },
  // {
  //   value: "gForce",
  //   label: "gForce",
  //   icon: { dark: '#icon-bujufangshi-huanxing2', light: '#icon-bujufangshi-huanxing1' },
  // },
  // {
  //   value: "fruchterman",
  //   label: "fruchterman",
  //   icon: { dark: '#icon-bujufangshi-huanxing2', light: '#icon-bujufangshi-huanxing1' },
  // },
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

export const linkLabelOptions = [
  // { value: "none", label: "不显示" },
  { value: "labelName", label: "链路名称" },
  { value: "label", label: "资源名称" },
  { value: "port", label: "端口" },
];

export const topoNodeData = {
  type: "topo-node",
  width: 50,
  height: 50,
  style: {
    text: {
      color: "#eee",
    },
  },
  labelCfg: {},
  img: "topology_node_default",
  config: {
    nodeType: "topo-node",
    tipInfo: [],
    contextMenuInfo: [],
    performance: {},
    isVirtualNode: false,
    virtualNode: {},
    nodeLabelType: [nodeLabelOptions[1].value],
    isLock: false,
  },
  // "name": "string",
  // "parentId": 0,
  // "resourceClass": "string",
  // "resourceId": 0,
  // "resourceType": "string",
  showHalo: false,
  showLabel: true,
  // "topologyId": 0,
};

export const lightCable = [
  "link_sfp.fromTxPowerBm",
  "link_sfp.fromRxPowerBm",
  "link_sfp.toTxPowerBm",
  "link_sfp.toRxPowerBm",
];

export const floatBg = "floatBg";

export const originConfigInit = {
  canvasX: 0,
  canvasY: 0,
  zoom: 1,
  backgroundSet: {
    usePureColor: false,
    color: "#eee",
    bgImg: "",
    floatImg: [],
    bgStyle: "",
  },
  labelColor: getDefaultColor(),
  lineTextColor: getDefaultColor(),
  eagleEye: true,
  topoAlarm: false,
  name: "",
  nodeStyle: "normal" || "card",
  alarmLevel: 0,
  alarmConf: [
    {
      index: "0",
      title: "当前告警",
      alarmLevel: [],
      alarmStatus: "ALARM",
      alarmType: ["perf"],
    },
    {
      index: "1",
      title: "历史告警",
      alarmLevel: [],
      alarmStatus: "RECOVER",
      alarmType: ["perf"],
    },
    {
      index: "2",
      title: "Trap告警",
      alarmLevel: [],
      alarmStatus: "",
      alarmType: ["trap"],
    },
  ],
};
export const arrowOptions = [
  { value: "topo-line", label: "无", img: "topo-line" },
  { value: "left-right", label: "双向箭头", img: "left-right" },
  { value: "left", label: "单向箭头-左", img: "left" },
  { value: "right", label: "单向箭头-右", img: "right" },
];
