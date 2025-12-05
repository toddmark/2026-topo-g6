/**
 * 单个访问范围白名单管理对话框组件
 * 用于管理单个IP访问范围的白名单IP列表
 */
import Pagination from "@/utils/pagination";
import { getArray, copyObject, getString } from "@/utils/index";
import SingleWhiteAddDialog from "../singleWhiteAddDialog/index.vue";
import {
  getDefaultForm,
  getTableConfig,
  getAddDialogConfig,
} from "./utils/config";
import { updateWhiteList } from "./utils/request";

export default {
  name: "SingleWhiteListDialog",
  components: {
    SingleWhiteAddDialog,
  },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    title: {
      type: String,
      default: "白名单",
    },
    row: {
      type: Object,
      default: () => ({}),
    },
  },
  data() {
    return {
      form: getDefaultForm(),  // 搜索表单数据
      pager: new Pagination(),  // 分页器实例
      tableConfig: getTableConfig({ vm: this }),  // 表格配置
      addDialogConfig: getAddDialogConfig({ vm: this }),  // 新增对话框配置
      page: [],  // 表格数据
      data: null,  // 当前访问范围数据
    };
  },
  mounted() {
    this.init();  // 组件挂载时初始化
  },
  methods: {
    /**
     * 初始化方法
     */
    init() {
      this.data = copyObject(this.row);
      // 将白名单数据转换为对象格式
      this.data.whiteList = getArray(this.data.whiteList).map((ip) => ({
        ip,
      }));

      this.$nextTick(() => {
        this.$refs.table.loadPage();
      });
    },
    /**
     * 加载分页数据
     * @param {Object} config - 分页配置
     */
    loadPage(config) {
      const keywords = getString(this.form.keywords).trim();
      let newList = getArray(this.data.whiteList);

      // 如果有搜索关键词，进行过滤
      if (keywords) {
        newList = newList.filter((item) => {
          return item.ip.includes(keywords);
        });
      }

      this.pager.setList({ list: newList });

      const { list, total } = this.pager.getPageList(config);

      this.page = list;
      this.tableConfig.total = total;
    },
    /**
     * 关闭对话框
     */
    close() {
      this.$emit("close");
    },
    /**
     * 搜索IP
     */
    search() {
      this.tableConfig.pageNum = 1;  // 重置到第一页
      this.pager.setPageNum({ pageNum: 1 });
      this.$refs.table?.loadPage();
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

      this.del({ selection: [row.ip] });
    },
    /**
     * 批量删除
     */
    async batchDel() {
      const selection = this.$refs.table.getSelection();

      if (!selection.length) {
        this.$warn("请选择要移出的IP");
        return;
      }

      const { action } = await this.$commonHiteConfirm({
        text: "确认移出吗?",
      });

      if (action !== "confirm") return;

      this.del({
        selection: selection.map((item) => item.ip),
      });  // 执行删除操作
    },
    /**
     * 执行删除操作
     * @param {Object} args - 参数
     * @param {Array} args.selection - 选中的IP列表
     */
    async del(args = {}) {
      const { selection } = args;
      // 过滤掉要删除的IP
      const newWhiteList = this.data.whiteList.filter(
        (item) => !selection.includes(item.ip)
      );

      const { id } = this.data;
      // 构建请求数据
      const reqData = {
        id,
        whiteList: newWhiteList.map((item) => item.ip),
      };

      const { success, message } = await updateWhiteList(reqData);

      if (!success) {
        this.$errorTip(message);
        return;
      }

      this.$deleteInfo({
        fail: 0,
        success: selection.length,
      });

      this.data.whiteList = newWhiteList;  // 更新本地白名单数据

      this.$refs.table.loadPage();  // 刷新表格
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
     * @param {Object} args - 参数
     * @param {Array} args.newWhiteList - 新的白名单列表
     */
    addSuccess(args = {}) {
      const { newWhiteList } = args;
      this.data.whiteList = newWhiteList;  // 更新本地白名单数据

      this.$refs.table.loadPage();  // 刷新表格
    },
  },
};
