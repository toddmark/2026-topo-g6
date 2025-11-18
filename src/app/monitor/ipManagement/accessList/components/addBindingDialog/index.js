/**
 * 新增白名单绑定对话框组件
 * 用于从未绑定的IP地址中选择并添加到白名单
 */
import { copyObject } from "@/utils/index";
import { getTableConfig, getDefaultForm } from "./utils/config";
import { queryPage, bind } from "./utils/request";

export default {
  name: "AddBindingDialog",
  props: {
    title: {
      type: String,
      default: "新增绑定",
    },
    visible: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      loading: true, // 加载状态
      form: getDefaultForm(), // 搜索表单数据
      tableConfig: getTableConfig(), // 表格配置
      page: [], // 表格数据
    };
  },
  methods: {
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
     * 搜索IP地址
     */
    async search() {
      this.tableConfig.page = 1; // 重置到第一页
      this.reloadData();
    },
    /**
     * 加载分页数据
     * @param {Object} config - 分页配置
     */
    async loadPage(config) {
      const model = copyObject(config);
      const { keywords } = this.form;

      // 如果有搜索关键词，添加过滤条件
      if (keywords) {
        const filters = [
          this.__newFilter({
            column: "ip", // 按IP地址过滤
            comparison: "like",
            params: keywords,
            condition: "OR",
          }),
          this.__newFilter({
            column: "mac", // 按MAC地址过滤
            comparison: "like",
            params: keywords,
            condition: "OR",
          }),
        ];

        model.filters = this.__andFilters(model.filters, filters);
      }

      model.filters = this.__andFilters(model.filters, [
        this.__newFilter({
          column: "mac", // 按MAC地址过滤
          comparison: "IS_NN",
          params: "",
          condition: "AND",
        }),
      ]);

      const { success, page, total, message } = await queryPage({
        config: model,
        vm: this,
      });

      this.loading = false;

      if (success) {
        this.page = page;
        this.tableConfig.total = total;
      } else {
        this.$errorTip(message);
      }
    },
    /**
     * 批量绑定到白名单
     */
    async batchBinding() {
      const selection = this.$refs.table.getSelection();

      if (selection.length === 0) {
        this.$message({
          message: "请至少选择一条数据，再进行IP分配",
          type: "warning",
        });
        return;
      }

      const { action } = await this.$commonHiteConfirm({
        text: "确认绑定吗?",
      });

      if (action === "cancel") return;

      this.bind(selection); // 执行绑定操作
    },
    /**
     * 执行绑定操作
     * @param {Array} data - 要绑定的数据列表
     */
    async bind(data) {
      const { success, message } = await bind({ data });

      if (success) {
        this.$message({
          message: "绑定成功",
          type: "success",
        });

        this.reloadData();
      } else {
        this.$errorTip(message);
      }
    },
  },
};
