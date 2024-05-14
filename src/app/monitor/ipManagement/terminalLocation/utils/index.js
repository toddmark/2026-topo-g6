import { TOPO_NODE } from "@/app/components/topoBox/utils/constant";

export const getDefaultIpHistoryDialog = () => {
  const defaultIpHistoryDialog = {
    visible: false,
    loading: false,
    form: {
      ip: "",
    },
    tableConfig: {
      selectMode: false,
      refresh: {
        topics: "ip_data_change",
      },
      columns: [
        { name: "mac", label: "MAC地址", width: 120 },
        { name: "linkIp", label: "接入设备", width: 120 },
        { name: "linkPortName", label: "接入端口", width: 120 },
        { name: "linkVlan", label: "接入VLAN", width: 120 },
        {
          name: "createdTime",
          label: "更新时间",
          type: Date,
          width: 180,
          widthFixed: true,
        },
      ],
      sort: { column: "id", order: "desc" },
    },
    page: [],
  };

  return defaultIpHistoryDialog;
};

export const getDefaultLocationDialog = () => {
  const defaultLocationDialog = {
    visible: false,
    loading: false,
    topoData: null,
    row: null,
  };

  return defaultLocationDialog;
};

export const edgesToG6 = (edges) => {
  return edges.map((edge) => {
    edge.source = edge.fromIp == null ? `${edge.fromId}` : edge.fromIp; // 优先使用fromIp，fromId兜底
    edge.target = edge.toIp == null ? `${edge.toId}` : edge.toIp; // 优先使用toIp，toId兜底

    edge._label = edge.label;
    edge.label = "";

    return edge;
  });
};

export const nodesToG6 = (nodes) => {
  return nodes.map((node) => {
    node.type = TOPO_NODE;
    node._id = node.id; // 保存原始id

    node.id = node.ip == null ? `${node.id}` : node.ip; // G6使用id作为target和source的值，而link的source和target的值为ip值

    node._label = node.label; // 保存原始label
    node.label = node.ip || node._label; // 使用ip作为label

    return node;
  });
};
