/**
 * 全局白名单管理对话框组件
 * 显示和管理全局白名单IP列表
 */
import AllWhiteAddDialog from "../allWhiteAddDialog/index.vue";
import { queryPage, deleteIpAccessToAll } from "./utils/request";
import { getTableConfig, getAddDialogConfig } from "./utils/config";

export default {
  name: "AllWhiteListDialog",
  components: {
    AllWhiteAddDialog,
  },
  props: {
    title: {
      type: String,
      default: "白名单",
    },
    visible: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      tableConfig: getTableConfig({ vm: this }),  // 表格配置
      page: [],  // 表格数据
      addDialogConfig: getAddDialogConfig({ vm: this }),  // 新增对话框配置
    };
  },
  methods: {
    /**
     * 加载分页数据
     * @param {Object} config - 分页配置
     */
    async loadPage(config) {
      const { page, total } = await queryPage({ config });

      this.page = page;
      this.tableConfig.total = total;
    },
    /**
     * 关闭对话框
     */
    close() {
      this.$emit("close");
    },
    /**
     * 重新加载表格数据
     */
    reloadData() {
      this.$refs.table.reloadData();
    },
    /**
     * 触发刷新事件
     */
    emitRefresh() {
      this.$emit("refresh");
    },
    /**
     * 单个删除
     * @param {Object} row - 当前行数据
     */
    async singleDel(row) {
      const { action } = await this.$commonHiteConfirm({
        text: "确认移出吗?",
      });

      if (action !== "confirm") return;

      this.del({ selection: [row.ip] });  // 执行删除操作
    },
    /**
     * 批量删除
     */
    async batchDel() {
      const selection = this.$refs.table.getSelection();

      if (selection.length === 0) {
        this.$message({
          message: "请至少选择一条数据，再进行移出操作",
          type: "warning",
        });
        return;
      }

      const { action } = await this.$commonHiteConfirm({
        text: "确认移出吗?",
      });

      if (action !== "confirm") return;

      this.del({
        selection: this.$refs.table.getSelection().map(({ ip }) => ip),
      });
    },
    /**
     * 执行删除操作
     * @param {Object} args - 参数
     * @param {Array} args.selection - 选中的IP列表
     */
    async del(args = {}) {
      const { success, data, message } = await deleteIpAccessToAll({
        ids: args.selection,
      });

      if (!success) {
        return this.$errorTip("移出失败: " + message);
      }

      this.$deleteInfo({...data, label: "移出" });
      this.reloadData();  // 刷新表格
      this.emitRefresh();  // 通知父组件刷新
    },
    /**
     * 打开新增对话框
     */
    openAddDialog() {
      this.addDialogConfig.visible = true;
    },
    /**
     * 关闭新增对话框
     */
    closeAddDialog() {
      this.addDialogConfig = getAddDialogConfig();
    },
    /**
     * 添加成功回调
     */
    addSuccess() {
      this.reloadData();
      this.emitRefresh();
    },
  },
};
