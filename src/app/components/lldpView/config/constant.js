export const alignOptions = [
  {
    value: "left",
    label: "左对齐",
    icon: '#icon-duiqifangshi-zuoduiqi1',
  },
  {
    value: "right",
    label: "右对齐",
    icon: '#icon-duiqifangshi-youduiqi1',
  },
  {
    value: "centerHorizontal",
    label: "水平居中",
    icon: '#icon-duiqifangshi-shuipingjuzhong1',
  },
  {
    value: "verticalCenter",
    label: "垂直居中",
    icon: '#icon-duiqifangshi-chuizhijuzhong1',
  },
  {
    value: "top",
    label: "顶部对齐",
    icon: '#icon-duiqifangshi-dingbuduiqi1',
  },
  {
    value: "bottom",
    label: "底部对齐",
    icon: '#icon-duiqifangshi-dibuduiqi1',
  },
  {
    value: "horizontalAvg",
    label: "水平平均分布",
    icon: '#icon-duiqifangshi-shuipingpingjunfenbu1',
  },
  {
    value: "verticalAvg",
    label: "垂直平均分布",
    icon: '#icon-duiqifangshi-chuizhipingjunfenbu1',
  },
];
export const layoutOptions = [
  {
    value: "dagre",
    label: "树形",
    icon: '#icon-a-ziyuan2',
  },
  {
    value: "radial",
    label: "辐射",
    icon: '#icon-fushe1',
  },
  {
    value: "grid",
    label: "网格",
    icon: '#icon-bujufangshi-wangge1',
  },
  {
    value: "circular",
    label: "环形",
    icon: '#icon-bujufangshi-huanxing1',
  },
  {
    value: "concentric",
    label: "同心圆",
    icon: '#icon-bujufangshi-tongxinyuan1',
  },
];

export const nodeLabelOptions = [{
  value: "labelName",
  label: "图元名称",
}, {
  value: "resourceName",
  label: "资源名称",
}, {
  value: "manageIP",
  label: "管理IP",
}, {
  value: "MACaddress",
  label: "MAC地址",
}];

export const linkLabelOptions = [
  // { value: "none", label: "不显示" },
  { value: "labelName", label: "链路名称" },
  { value: "label", label: "资源名称" },
  { value: "port", label: "端口" },
];

export const topoNodeData = {
  type: "lldp-topo-node",
  width: 50,
  height: 50,
  style: {
    "text": {
      color: "#eee",
    },
  },
  labelCfg: {},
  img: "topology_node_default",
  config: {
    nodeType: "lldp-topo-node",
    tipInfo: [],
    contextMenuInfo: [],
    performance: {},
    isVirtualNode: false,
    virtualNode: {},
    nodeLabelType: [nodeLabelOptions[1].value],
    isLock: false,
  },
  "showHalo": false,
  "showLabel": true,
}

export const lldpNodeData = {
  type: "lldp-node",
  width: 80,
  height: 80,
  style: {
    "text": {
      color: "#eee",
    },
  },
  labelCfg: {},
  img: require('@static/images/topo/lldp-default-node.svg'),
  config: {
    nodeType: "lldp-node",
    tipInfo: [],
    contextMenuInfo: [],
    performance: {},
    isVirtualNode: false,
    virtualNode: {},
    isLock: false,
  },
  "showHalo": false,
  "showLabel": true,
}
