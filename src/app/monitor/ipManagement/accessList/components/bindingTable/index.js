/**
 * 白名单绑定表格组件
 * 显示已绑定的IP白名单列表，支持新增绑定、移出名单等操作
 */
import ipManagementService from "@/api/monitor/ipManagementService";
import AddBindingDialog from "../addBindingDialog/index.vue";
import AlarmConfigDialog from "../alarmConfigDialog/index.vue";
import {
  getTableConfig,
  getAddBindingDialogConfig,
  getAlarmConfigDialogConfig,
} from "./utils/config";
import { queryPage } from "./utils/request";

export default {
  name: "BindingTable",
  components: { AddBindingDialog, AlarmConfigDialog },
  data() {
    return {
      tableConfig: getTableConfig({ vm: this }),  // 表格配置
      page: [],  // 表格数据
      addBindingDialogConfig: getAddBindingDialogConfig(),  // 新增绑定对话框配置
      alarmConfigDialogConfig: getAlarmConfigDialogConfig(),  // 告警配置对话框配置
    };
  },
  methods: {
    /**
     * 加载分页数据
     * @param {Object} config - 分页配置
     */
    async loadPage(config = {}) {
      const { success, page, total, message } = await queryPage({
        config,
      });

      if (success) {
        this.page = page;
        this.tableConfig.total = total;
      } else {
        this.$errorTip(message);
      }
    },
    /**
     * 刷新表格
     */
    refreshTable() {
      this.$refs.table.reloadData();
    },
    /**
     * 打开新增绑定对话框
     */
    openAddDialog() {
      this.addBindingDialogConfig.visible = true;
    },
    /**
     * 关闭新增绑定对话框
     */
    closeAddDialog() {
      this.addBindingDialogConfig = getAddBindingDialogConfig();
    },
    /**
     * 打开告警配置对话框
     */
    openAlarmConfigDialog() {
      this.alarmConfigDialogConfig.visible = true;
    },
    /**
     * 关闭告警配置对话框
     */
    closeAlarmConfigDialog() {
      this.alarmConfigDialogConfig = getAlarmConfigDialogConfig();
    },
    /**
     * 批量移出名单
     */
    async batchRemove() {
      const selection = this.$refs.table.getSelection();

      if (selection.length == 0) {
        this.$message({
          message: "请至少选择一条数据，再移出名单",
          type: "warning",
        });

        return;
      }

      const { action } = await this.$commonHiteConfirm({
        text: "确认移出名单吗?",
      });

      if (action !== "confirm") return;

      const ids = selection.map((item) => item.id).join(",");

      this.remove(ids);  // 执行移出操作
    },
    /**
     * 单个移出名单
     * @param {Object} row - 当前行数据
     */
    async singleRemove(row) {
      const { action } = await this.$commonHiteConfirm({
        text: "确认移出名单吗?",
      });

      if (action !== "confirm") return;

      this.remove(row.id);  // 执行移出操作
    },
    /**
     * 执行移出名单操作
     * @param {string|number} data - 要移出的数据标识
     * @returns {Promise}
     */
    remove(data) {
      return ipManagementService.deleteWhiteList(data).then((res) => {
        if (res.status === 200) {
          this.$message({
            message: "移出名单成功",
            type: "success",
          });
          this.refreshTable();
        } else {
          this.$errorTip("移出名单失败:" + res.message);
        }
      });
    },
  },
};
