/**
 * IP访问范围表格组件
 * 显示IP访问范围列表，支持新增、删除、配置白名单等操作
 */
import AddAccessDialog from "../addAccessDialog/index.vue";
import AllWhiteListDialog from "../allWhiteListDialog/index.vue";
import SingleWhiteListDialog from "../singleWhiteListDialog/index.vue";
import AlarmConfigDialog from "../alarmConfigDialog/index.vue";
import {
  getTableConfig,
  getAddAccessDialogConfig,
  getAllWhiteListDialogConfig,
  getSingleWhiteListDialogConfig,
  getAlarmConfigDialogConfig,
} from "./utils/config";
import { queryPage, delAccess } from "./utils/request";

export default {
  name: "AccessTable",
  components: {
    AddAccessDialog,
    AllWhiteListDialog,
    SingleWhiteListDialog,
    AlarmConfigDialog,
  },
  data() {
    return {
      tableConfig: getTableConfig({ vm: this }),
      page: [],
      addAccessDialogConfig: getAddAccessDialogConfig(),
      allWhiteListDialogConfig: getAllWhiteListDialogConfig(),
      singleWhiteListDialogConfig: getSingleWhiteListDialogConfig(),
      alarmConfigDialogConfig: getAlarmConfigDialogConfig(),
    };
  },
  methods: {
    /**
     * 加载表格数据
     * @param {Object} config - 分页和筛选配置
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
     * 重新加载表格数据
     */
    reloadData() {
      this.$refs.table.reloadData();
    },
    /**
     * 打开新增IP访问范围对话框
     */
    openAddDialog() {
      this.addAccessDialogConfig.visible = true;
    },
    /**
     * 关闭新增对话框
     */
    closeAddDialog() {
      this.addAccessDialogConfig = getAddAccessDialogConfig();
    },
    /**
     * 打开全局白名单对话框
     * @param {Object} args - 参数
     */
    openAllWhiteListDialog(args = {}) {
      this.allWhiteListDialogConfig.visible = true;
    },
    /**
     * 关闭全局白名单对话框
     */
    closeAllWhiteListDialog() {
      this.allWhiteListDialogConfig = getAllWhiteListDialogConfig();
    },
    /**
     * 打开单个访问范围的白名单对话框
     * @param {Object} row - 当前行数据
     */
    openSingleWhiteListDialog(row) {
      this.singleWhiteListDialogConfig.visible = true;
      this.singleWhiteListDialogConfig.row = row;
    },
    /**
     * 关闭单个白名单对话框
     */
    closeSingleWhiteListDialog() {
      this.singleWhiteListDialogConfig = getSingleWhiteListDialogConfig();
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
     * 删除IP访问范围
     * @param {string} ids - 要删除的ID，多个用逗号分隔
     */
    async del(ids) {
      const { action } = await this.$commonHiteConfirm({
        text: "确认删除吗?",
      });

      if (action !== "confirm") return;

      const { success, data, message } = await delAccess({ ids });

      if (!success) {
        return this.$errorTip("删除失败: " + message);
      }

      this.$deleteInfo(data);
      this.reloadData();
    },
    /**
     * 单条删除
     * @param {Object} row - 当前行数据
     */
    singleDel(row) {
      this.del(`${row.id}`);
    },
    /**
     * 批量删除
     */
    batchDel() {
      const selection = this.$refs.table.getSelection();

      if (selection.length === 0) {
        this.$message({
          message: "请至少选择一条数据，再批量删除",
          type: "warning",
        });
        return;
      }

      const ids = selection.map((item) => item.id).join(",");
      this.del(ids);
    },
    getWhiteListCellText(args = {}) {
      const { row, column } = args;
      return row[column.name].join(",");
    },
  },
};
