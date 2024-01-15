import { cloneDeep } from "lodash";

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
      { name: "resourceLabel", label: "来源", width: 120 },
      {
        name: "type",
        label: "类型",
        type: "enum",
        enum: "arp_type",
        width: 130,
        search: false,
      },
      {
        name: "status",
        label: "状态",
        type: "template",
        width: 90,
        search: false,
      },
      {
        name: "time",
        label: "最近访问时间",
        type: Date,
        width: 180,
        widthFixed: true,
      },
    ],
    sort: { column: "updatedTime", order: "desc" },
  },
  page: [],
};

export const getDefaultIpHistoryDialog = () => {
  return cloneDeep(defaultIpHistoryDialog);
};
