const getDefaultColor = () => {
  return window.localStorage.getItem("theme") === "dark"
    ? "#ffffff"
    : "#000000";
};
import { getNodeLabelOptions, getDefaultTopoNodeData } from "./config.js";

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
    value: "force",
    label: "力导向",
    icon: "#icon-lidaoxiang",
  },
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

export const nodeLabelOptions = getNodeLabelOptions();

export const linkLabelOptions = [
  // { value: "none", label: "不显示" },
  { value: "labelName", label: "线路名称" },
  { value: "label", label: "资源名称" },
  { value: "port", label: "端口名称" },
];

export const topoNodeData = getDefaultTopoNodeData();

export const lightCable = [
  "link_sfp.fromTxPowerBm",
  "link_sfp.fromRxPowerBm",
  "link_sfp.toTxPowerBm",
  "link_sfp.toRxPowerBm",
];

export const floatBg = "floatBg";

// 全局配置模块的表单数据，应当包含于originConfigInit数据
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
  nodeSize: 50,
  eagleEye: true,
  topoAlarm: false,
  edgeCollapse: false,
  name: "",
  nodeStyle: "normal" || "card",
  alarmEffect: "bubble", // 告警效果 bubble || breathe
  alarmType: ["offline", "perf", "syslog", "trap", "ip"],
  alarmLevel: 1,
  alarmTypeOptions: [
    { name: "offline", label: "离线告警", disabled: true },
    { name: "perf", label: "性能告警",  disabled: true },
    { name: "syslog", label: "Syslog告警", disabled: false },
    { name: "trap", label: "Trap告警", disabled: false },
    { name: "ip", label: "IP告警", disabled: false },
  ],
  alarmConf: [
    {
      index: "0",
      title: "当前告警",
      alarmLevel: [],
      alarmStatus: "ALARM",
      alarmType: ["offline", "perf"],
    },
    // {
    //   index: "1",
    //   title: "历史告警",
    //   alarmLevel: [],
    //   alarmStatus: "RECOVER",
    //   alarmType: ["offline", "perf"],
    // },
    // {
    //   index: "2",
    //   title: "Trap告警",
    //   alarmLevel: [],
    //   alarmStatus: "",
    //   alarmType: ["trap"],
    // },
  ],
};
export const arrowOptions = [
  { value: "topo-line", label: "无", img: "topo-line" },
  { value: "left-right", label: "双向箭头", img: "left-right" },
  { value: "left", label: "单向箭头-左", img: "left" },
  { value: "right", label: "单向箭头-右", img: "right" },
];

// 不能使用子图布局的图
export const layoutWithoutSub = ["dagre", "force"];

// 不在 getTipValue 中统一查值的
export const noTipValue = ["currentAlarm"];

// ipRange不展示的右键菜单
export const ipRangeNoMenu = ["deviceLink", "downLinkNode"];
