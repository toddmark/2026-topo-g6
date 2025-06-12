import ipManagementService from "@/api/monitor/ipManagementService.js";
import IpScanDialog from "./components/ipScanDialog/index.vue";

export default {
  name: "dataFetchingDevice",
  components: { IpScanDialog },
  data() {
    return {
      config: {
        partitionId: null,
      },
      tableConfig: {
        selectMode: false,
        refresh: {
          topics: ["ip_data_change", "ip_scan_switch_config"],
        },
        columns: [
          {
            name: "ip",
            label: "管理IP",
            width: 160,
            widthFixed: true,
            type: "IP",
          },
          {
            name: "label",
            label: "资源名称",
            width: 250,
            widthFixed: true,
            type: "router",
            router: {
              name: "performanceDetail",
              params: [
                { paramKey: "meta", key: "_originMetaClass" },
                { template: "resource" },
                { paramKey: "id", key: "resourceId" },
              ],
            },
          },
          {
            name: "metaClass",
            label: "厂商",
            type: "enum",
            enum: "network_manufacturer",
            width: 131,
            widthFixed: true,
          },
          {
            name: "model",
            label: "型号",
            width: 235,
          },
          {
            name: "arpCount",
            label: "ARP计数",
            width: 120,
            widthFixed: true,
          },
          {
            name: "fdbCount",
            label: "FDB计数",
            width: 120,
            widthFixed: true,
          },
          {
            name: "lldpCount",
            label: "LLDP计数",
            width: 120,
            widthFixed: true,
          },
          {
            name: "devStatus",
            label: "协议状态",
            type: "template",
            width: 100,
            search: false,
            widthFixed: true,
          },
          {
            name: "ipStatus",
            label: "Ping状态",
            type: "template",
            width: 100,
            search: false,
            widthFixed: true,
          },
          {
            name: "refreshTime",
            label: "最新采集时间",
            width: 180,
            type: "template",
            widthFixed: true,
          },
        ],
        sort: { column: "id", order: "desc" },
      },
      page: [],
      multipleSelection: [],
      filterText: "",
      // left tree ---- start
      treeData: [],
      // 默认属性
      defaultProps: {
        children: "children",
        label: "label",
      },
      // left tree ---- end
      ipScanDialogVisible: false,
    };
  },
  watch: {
    filterText(val) {
      this.$refs.tree.filter(val);
    },
  },
  methods: {
    queryIpList(config) {
      config = { ...this.config, ...config };
      ipManagementService.querySwitchPage(config).then((res) => {
        if (res.status == 200) {
          const rows = res.data.rows.map((row) => {
            const keys = [
              "arpCount",
              "fdbCount",
              "lldpCount",
              "devStatus",
              "ipStatus",
            ];

            keys.forEach((key) => {
              row[key] = row[key] == null ? "-" : row[key];
            });

            row._originMetaClass = row.metaClass;

            if (row.metaClass === "moxa_switch") {
              row.metaClass = "moxa";
            }

            return row;
          });

          this.page = rows;
          this.tableConfig.total = res.data.total;
        } else {
          this.$errorTip(res.message);
        }
      });
    },
    refresh() {
      this.$refs.table.reloadData();
    },
    openIpScanDialog() {
      this.ipScanDialogVisible = true;
    },
    closeIpScanDialog() {
      this.ipScanDialogVisible = false;
    },
    getDevStatusCls({ row }) {
      const { devStatus } = row;
      let cls = "";

      if (devStatus === "normal") {
        cls = "green-column";
      } else if (devStatus === "error") {
        cls = "red-column";
      } else if (devStatus === "unknown") {
        cls = "unknown-column";
      }

      return cls;
    },
  },
};
