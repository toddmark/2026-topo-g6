import Vue from "vue";
import { TOPO_NODE } from "@/app/components/topoBox/utils/constant";
import store from "@/store/index";
import { preorderTraversal } from "@/utils/tree";
import { ACCESS, NON_ACCESS } from "../../ipAccessTag/utils/constant";
import { BINDING, UNBINDING } from "../../ipBindingTag/utils/constant";

const BUSSINESS_TYPE = "bussiness_type";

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
        type: "IP",
        width: 150,
        dataType: "IP",
        widthFixed: true,
      },
      {
        name: "ipStatus",
        label: "状态",
        type: "template",
        width: 90,
        widthFixed: true,
        enum: "ip_monitor_status",
        search: true,
      },
      {
        name: "ipAccess",
        label: "准入",
        type: "template",
        width: 85,
        widthFixed: true,
        options: [
          { value: ACCESS, label: "准入" },
          { value: NON_ACCESS, label: "非准入" },
        ],
      },
      {
        name: "ipBinding",
        label: "绑定",
        type: "template",
        width: 85,
        widthFixed: true,
        options: [
          { value: BINDING, label: "绑定" },
          { value: UNBINDING, label: "未绑定" },
        ],
      },
      {
        name: "mac",
        label: "MAC地址",
        type: "template",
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
        width: 150,
        sortable: false,
        advancedSearchable: false,
        type: "list",
      },
      {
        name: "linkPort",
        label: "接入端口",
        width: 298,
        sortable: false,
        advancedSearchable: false,
        type: "list",
      },
      {
        name: "linkVlan",
        label: "接入Vlan",
        width: 120,
        sortable: false,
        advancedSearchable: false,
        type: "list",
      },
      {
        name: "bizLabel",
        label: "设备名称",
        width: 130,
      },
      {
        name: "bizType",
        label: "设备类型",
        width: 130,
      },
      {
        name: "bizLocation",
        label: "设备地理位置",
        width: 130,
      },
      {
        name: "bizBusiness",
        label: "业务分类",
        width: 130,
      },
      {
        name: "bizDepartment",
        label: "使用部门",
        type: "organization",
        width: 120,
        sortable: false,
      },
      {
        name: "bizUser",
        label: "使用人",
        width: 100,
      },
      {
        name: "bizComment",
        label: "备注",
        width: 100,
      },
      {
        name: "updatedTime",
        label: "最新采集时间",
        type: Date,
        width: 180,
        widthFixed: true,
      },
    ],
    operation: {
      width: 150,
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
          name: "access",
          label: "新增准入",
          icon: "&#xe711",
          act: vm.singleAccess,
          hide: true,
          validate: (row, index, action) => {
            if (row.ipAccess !== ACCESS) {
              return true;
            }

            return false;
          },
        },
        {
          name: "nonAccess",
          label: "解除准入",
          icon: "&#xe713",
          act: vm.singleNonAccess,
          hide: true,
          validate: (row, index, action) => {
            if (row.ipAccess === ACCESS) {
              return true;
            }

            return false;
          },
        },
        {
          name: "moveIn",
          label: "新增绑定",
          icon: "&#xe714",
          act: vm.handleMoveInClick,
          hide: true,
          validate: (row, index, action) => {
            if (!row.ipBinding) {
              // 如果MAC地址为空，显示绑定按钮，但禁用
              if (!Boolean(row.mac)) {
                action.hide = false;
                return false;
              }
              return true;
            }

            return false;
          },
        },
        {
          name: "moveOut",
          label: "解除绑定",
          icon: "&#xe712",
          act: vm.singleMoveOut,
          hide: true,
          validate: (row, index, action) => {
            if (row.ipBinding) {
              return true;
            }

            return false;
          },
        },
        {
          name: "location",
          label: "定位",
          icon: "&#xe6b3",
          act: vm.handleLocationClick,
          validate: (row, index) => {
            const {
              ip,
              linkIp,
              linkPort,
              linkPortIndex,
              metaClass,
              resourceId,
            } = row;
            const all = [
              ip,
              linkIp,
              linkPort,
              linkPortIndex,
              metaClass,
              resourceId,
            ];
            return all.every((val) => !vm.__isEmptyStrOrNull(val));
          },
        },
      ],
    },
    sort: { column: "ip", order: "asc", type: "IP" },
  };
};

export const getImportResInfoDialogConfig = () => {
  return {
    visible: false,
  };
};

export const getIpAllocateDialogConfig = () => {
  return {
    visible: false,
    list: [],
  };
};

export const label2Key = {
  ["IP地址"]: {
    key: "ip",
  },
  ["资源名称"]: {
    key: "label",
  },
  ["使用人"]: {
    key: "bizUser",
  },
  ["使用部门"]: {
    key: "bizDepartment",
    getValue: (params = {}) => {
      let value = null;
      const { originalValue } = params;
      if (!originalValue) return value;

      preorderTraversal({
        root: store.state.organization.organizationTree,
        cb: ({ node, parentList }) => {
          // excel中的部门名称可以是一个路径，如：总公司/部门1/部门1.1
          const pathname = parentList.map((node) => node.name).join("/");

          if ([pathname, node.name].includes(originalValue)) {
            value = node.id;
            return true;
          }
        },
      });

      return value;
    },
  },
  ["业务分类"]: {
    key: "bizBusiness",
    getValue: (params = {}) => {
      let value = null;
      const { originalValue } = params;
      if (!originalValue) return value;

      let vueIns = new Vue();
      const label = vueIns._getEnumValueByLabel(BUSSINESS_TYPE, originalValue);

      value = label == null ? "" : label;

      vueIns = null;
      return value;
    },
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
