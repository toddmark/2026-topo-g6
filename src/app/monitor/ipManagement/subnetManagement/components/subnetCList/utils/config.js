import { TOPO_NODE } from "@/app/components/topoBox/utils/constant";

export const getTableConfig = (params = {}) => {
  const { vm } = params;

  return {
    selectMode: "multi",
    propHeight: "100%",
    refresh: {
      topics: "ip_data_change",
    },
    columns: [
      {
        name: "ip",
        label: "IP地址",
        width: 150,
      },
      {
        name: "ipStatus",
        label: "状态",
        type: "template",
        width: 90,
        widthFixed: true,
        search: false,
      },
      {
        name: "whitelisted",
        label: "准入",
        type: "template",
        isBoolean: true,
        width: 70,
      },
      {
        name: "mac",
        label: "MAC地址",
        width: 156,
        widthFixed: true,
      },
      {
        name: "macManufacturer",
        label: "MAC地址厂商",
        width: 156,
        widthFixed: true,
      },
      {
        name: "resourceLabel",
        label: "资源名称",
        width: 170,
        type: "template",
        className: "router-tool-tip-color",
      },
      {
        name: "metaClass",
        label: "资源类型",
        type: "meta",
        width: 120,
        widthFixed: true,
      },
      {
        name: "linkIp",
        label: "接入设备",
        width: 260,
        sortable: false,
      },
      {
        name: "linkPort",
        label: "接入端口",
        width: 298,
        sortable: false,
      },
      {
        name: "linkVlan",
        label: "接入Vlan",
        width: 150,
        sortable: false,
      },
      {
        name: "bizBusiness",
        label: "业务分类",
        width: 130,
      },
      {
        name: "bizDepartment",
        label: "使用部门",
        width: 120,
      },
      {
        name: "bizUser",
        label: "使用人",
        width: 100,
      },
    ],
    operation: {
      width: 130,
      actions: [
        {
          name: "start",
          label: "IP分配",
          icon: "&#xe61b;",
          act: vm.singleAllocate,
        },
        {
          name: "history",
          label: "变更记录",
          icon: "&#xe633",
          act: vm.handleHistoryIconClick,
        },
        {
          name: "moveOut",
          label: "准入授权",
          icon: "&#xe6a1",
          act: vm.handleMoveInClick,
          validate: (row, index) => {
            return !row.whitelisted;
          },
        },
        {
          name: "location",
          label: "定位",
          icon: "&#xe6b3",
          act: vm.handleLocationClick,
        },
      ],
    },
    sort: { column: "ip", order: "asc", type: "IP" },
  };
};

export const getImportDialogConfig = () => {
  return {
    visible: false,
    list: [],
  };
};

export const getIpAllocateDialogConfig = () => {
  return {
    visible: false,
    list: [],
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
