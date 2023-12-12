export const alignOptions = [
  {
    value: "left",
    label: "左对齐",
    icon: { dark: '#icon-duiqifangshi-zuoduiqi2', light: '#icon-duiqifangshi-zuoduiqi1' },
  },
  {
    value: "right",
    label: "右对齐",
    icon: { dark: '#icon-duiqifangshi-youduiqi2', light: '#icon-duiqifangshi-youduiqi1' },
  },
  {
    value: "centerHorizontal",
    label: "水平居中",
    icon: { dark: '#icon-duiqifangshi-shuipingjuzhong2', light: '#icon-duiqifangshi-shuipingjuzhong1' },
  },
  {
    value: "verticalCenter",
    label: "垂直居中",
    icon: { dark: '#icon-duiqifangshi-chuizhijuzhong2', light: '#icon-duiqifangshi-chuizhijuzhong1' },
  },
  {
    value: "top",
    label: "顶部对齐",
    icon: { dark: '#icon-duiqifangshi-dingbuduiqi2', light: '#icon-duiqifangshi-dingbuduiqi1' },
  },
  {
    value: "bottom",
    label: "底部对齐",
    icon: { dark: '#icon-duiqifangshi-dibuduiqi2', light: '#icon-duiqifangshi-dibuduiqi1' },
  },
  {
    value: "horizontalAvg",
    label: "水平平均分布",
    icon: { dark: '#icon-duiqifangshi-shuipingpingjunfenbu2', light: '#icon-duiqifangshi-shuipingpingjunfenbu1' },
  },
  {
    value: "verticalAvg",
    label: "垂直平均分布",
    icon: { dark: '#icon-duiqifangshi-chuizhipingjunfenbu2', light: '#icon-duiqifangshi-chuizhipingjunfenbu1' },
  },
];
export const layoutOptions = [
  {
    value: "dagre",
    label: "树形",
    icon: { dark: '#icon-bujufangshi2', light: '#icon-a-ziyuan2' },
  },
  {
    value: "radial",
    label: "辐射",
    icon: { dark: '#icon-bujufangshi-fushe2', light: '#icon-fushe1' },
  },
  {
    value: "grid",
    label: "网格",
    icon: { dark: '#icon-bujufangshi-wangge2', light: '#icon-bujufangshi-wangge1' },
  },
  {
    value: "circular",
    label: "环形",
    icon: { dark: '#icon-bujufangshi-huanxing2', light: '#icon-bujufangshi-huanxing1' },
  },
  {
    value: "concentric",
    label: "同心圆",
    icon: { dark: '#icon-bujufangshi-tongxinyuan2', light: '#icon-bujufangshi-tongxinyuan1' },
  },
  {
    value: "force",
    label: "弹力",
    icon: { dark: '#icon-bujufangshi-huanxing2', light: '#icon-bujufangshi-huanxing1' },
  },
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

export const topoNodeData = {
  type: "topo-node",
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
    nodeType: "topo-node",
    tipInfo: [],
    contextMenuInfo: [],
    performance: {},
    isSubgraph: false,
  },
  // "name": "string",
  // "parentId": 0,
  // "resourceClass": "string",
  // "resourceId": 0,
  // "resourceType": "string",
  "showHalo": false,
  "showLabel": true,
  // "topologyId": 0,

}
