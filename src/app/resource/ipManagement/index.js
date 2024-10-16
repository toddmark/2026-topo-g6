import ipManagementService from "@/api/ip/ipManagementService.js";
import * as ipScanService from "@/api/ip/ipScanService";
import { getArray } from "@/utils/index";
import { getDefaultIpHistoryDialog } from "./utils";

export default {
  name: "ipManagement",
  components: {},
  computed: {},
  data() {
    return {
      config: {
        partitionId: null,
      },
      tableConfig: {
        selectMode: false,
        refresh: {
          topics: "ip_data_change",
        },
        columns: [
          {
            name: "arrow",
            label: "",
            type: "expand",
            sortable: false,
            width: 50,
          },
          {
            name: "ip",
            label: "IP地址",
            width: 150,
            type: "IP",
            widthFixed: true,
            type: "router",
            dataType: "IP",
            router: {
              name: "ipManagementDetail",
              params: "ip",
              query: "linkId",
            },
          },
          { name: "mac", label: "MAC地址", width: 120 },
          {
            name: "resourceLabel",
            label: "资源名称",
            width: 120,
            type: "router",
            router: {
              name: "resourceView",
              params: [
                { paramKey: "meta", key: "metaClass" },
                { template: "resource" },
                { paramKey: "id", key: "id" },
              ],
            },
          },
          {
            name: "metaClass",
            label: "资源类型",
            width: 120,
            type: "meta",
            metaTemplate: "resource",
          },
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
        ],
        operation: {
          actions: [
            {
              name: "history",
              label: "IP历史",
              icon: "&#xe633",
              act: this.handleHistoryIconClick,
            },
            {
              name: "moveOut",
              label: "移出白名单",
              icon: "&#xe6a2",
              act: this.handleMoveOutIconClick,
              validate: (row, index) => {
                return row.status === "normal";
              },
            },
          ],
        },
        sort: { column: "updatedTime", order: "desc" },
      },
      childTableConfig: {
        selectMode: false,
        columns: [
          { name: "ip", label: "所连IP", widthFixed: true },
          { name: "resourceLabel", label: "设备", widthFixed: true },
          { name: "portName", label: "端口", widthFixed: true },
          {
            name: "type",
            label: "类型",
            type: "enum",
            enum: "arp_type",
            width: 100,
            search: false,
          },
          {
            name: "status",
            label: "状态",
            type: "template",
            width: 100,
            search: false,
          },
        ],
      },
      page: [],
      multipleSelection: [],
      // IP历史相关属性
      ipHistoryDialog: getDefaultIpHistoryDialog(),
    };
  },
  created() {},
  methods: {
    queryIpList(config) {
      config = { ...this.config, ...config };
      ipManagementService.queryManagerPage(config).then((res) => {
        if (res.status == 200) {
          const page = res.data.rows;
          this.page = page;
          this.tableConfig.total = res.data.total;
        } else {
          this.$errorTip(res.message);
        }
      });
    },
    queryHistoryList(config) {
      console.log("queryHistoryList");
      const model = JSON.parse(JSON.stringify(config));
      model.filters = this.__andFilter(model.filters, {
        column: "ip",
        comparison: "EQ",
        params: this.ipHistoryDialog.form.ip,
      });

      this.ipHistoryDialog.loading = true;

      ipManagementService
        .queryHistoryPage(model)
        .then((res) => {
          if (res.status == 200) {
            this.ipHistoryDialog.page = res.data.rows;
            this.ipHistoryDialog.tableConfig.total = res.data.total;
          } else {
            this.$errorTip(res.message);
          }
        })
        .finally(() => {
          this.ipHistoryDialog.loading = false;
        });
    },
    handleHistoryIconClick(row) {
      console.log("handleHistoryIconClick");
      const { id, ip } = row;
      this.ipHistoryDialog.form.id = id;
      this.ipHistoryDialog.form.ip = ip;
      this.ipHistoryDialog.visible = true;
    },
    handleHistoryDialogCancel() {
      this.ipHistoryDialog = getDefaultIpHistoryDialog();
    },
    handleMoveOutIconClick(row) {
      this.$hiteConfirm("确认移出白名单吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          this.moveOut(row);
        })
        .catch(() => {});
    },
    moveOut(row) {
      const data = [row.ip];

      return ipScanService.deleteManagerWhiteList(data).then((res) => {
        if (res.status === 200) {
          this.$deleteInfo(res.data);
          this.$refs.table.reloadData();
        } else {
          this.$errorTip("删除失败:" + res.message);
        }
      });
    },
  },
};
