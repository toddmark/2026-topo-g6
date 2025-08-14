// 导入子组件
import IpTable from "./components/ipTable/index.vue"; // IP状态表格组件
import MacTable from "./components/macTable/index.vue"; // MAC地址表格组件
// 导入API请求方法
import { queryPage, queryRecentStatus } from "./utils/request";

/**
 * 监控状态表格组件
 * 用于显示IP和MAC地址的监控状态信息
 * 支持根据IP或MAC地址查询相关状态数据
 */
export default {
  name: "MonitorStatusTable",
  components: { IpTable, MacTable },
  // 组件属性定义
  props: {
    // IP地址 - 用于查询IP相关状态信息
    ip: {
      type: String,
      default: "",
    },
    // MAC地址 - 用于查询MAC相关状态信息
    mac: {
      type: String,
      default: "",
    },
    // 是否在无数据时隐藏表格
    hiddenOnEmpty: {
      type: Boolean,
      default: false,
    },
    // 默认数据源
    defaultSource: {
      type: String,
      default: "",
    },
    // 表格显示顺序配置
    orders: {
      type: Array,
      default: () => ["ip-table", "mac-table"],
    },
    // 查询方式："ip" 或 "mac"
    queryBy: {
      type: String,
      default: "ip",
    },
  },
  // 组件数据
  data() {
    return {
      // 表格数据映射对象
      listMap: {
        "ip-table": {
          list: [], // IP状态列表数据
        },
        "mac-table": {
          list: [], // MAC地址列表数据
        },
      },
      // 最近状态数据
      statusData: {},
      queiedIp: "",
      queiedMac: "",
    };
  },
  // 计算属性
  computed: {
    /**
     * 检查是否有数据
     * @returns {boolean} 如果任一表格有数据则返回true
     */
    isSomeHasData() {
      return Object.keys(this.listMap).some((key) => {
        return this.listMap[key].list.length > 0;
      });
    },
    /**
     * 是否显示表格
     * @returns {boolean} 根据hiddenOnEmpty属性和数据状态决定是否显示
     */
    showTable() {
      const { hiddenOnEmpty } = this;

      if (hiddenOnEmpty) {
        return this.isSomeHasData; // 无数据时隐藏
      } else {
        return true; // 始终显示
      }
    },
  },
  // 组件创建时的生命周期钩子
  created() {
    this.init(); // 初始化组件
  },
  // 组件方法
  methods: {
    /**
     * 初始化组件
     * 如果传入了IP地址，则自动加载数据
     */
    init() {
      if (this.ip) {
        this.reloadData();
      }
    },

    /**
     * 重新加载数据
     * 执行所有数据查询操作并管理加载状态
     */
    async reloadData() {
      const promiseList = [];

      // 添加分页查询任务
      promiseList.push(this.queryPage());

      // 开始加载状态
      this.emitLoading(true);
      // 等待所有查询完成
      await Promise.all(promiseList);
      // 结束加载状态
      this.emitLoading(false);
    },

    /**
     * 发送加载状态变化事件
     * @param {boolean} value - 加载状态值
     */
    emitLoading(value) {
      this.$emit("loading-change", value);
    },

    /**
     * 查询最近状态信息
     * @param {Object} args - 查询参数
     * @param {string} args.ip - IP地址
     */
    async queryRecentStatus(args = {}) {
      const { ip } = args;
      const { defaultSource } = this;

      // 调用API查询最近状态
      const { success, message, data } = await queryRecentStatus({
        ip,
        defaultSource,
      });

      if (success) {
        // 查询成功，更新状态数据
        this.statusData = data;
      } else {
        // 查询失败，显示错误提示
        this.$errorTip(`查询失败：${message}`);
      }
    },

    /**
     * 分页查询IP和MAC状态列表
     * 根据查询条件获取相关的状态信息列表
     */
    async queryPage() {
      const { ip, mac, queryBy } = this;

      const {
        success,
        message,
        ipStatusList,
        macInfoList,
        ip: queriedIP,
        mac: queriedMac,
      } = await queryPage({
        ip,
        mac,
        queryBy,
      });

      if (success) {
        // 查询成功，更新列表数据
        this.listMap["ip-table"].list = ipStatusList;
        this.listMap["mac-table"].list = macInfoList;

        // 设置查询到的IP和MAC
        this.queiedIp = queriedIP;
        this.queiedMac = queriedMac;

        // 检查是否有数据，无数据时显示警告
        if (!this.isSomeHasData) {
          this.$warn("暂无数据");
        }

        // 如果有IP状态数据，查询IP的最近状态
        if (queriedIP) {
          return this.queryRecentStatus({ ip: queriedIP });
        }
      } else {
        // 查询失败，显示错误提示
        this.$errorTip(`查询失败：${message}`);
      }
    },
  },
};
