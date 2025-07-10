import IpTable from "./components/ipTable/index.vue";
import MacTable from "./components/macTable/index.vue";
import { queryPage, queryRecentStatus } from "./utils/request";

export default {
  name: "MonitorStatusTable",
  components: { IpTable, MacTable },
  props: {
    ip: {
      type: String,
      default: "",
    },
    mac: {
      type: String,
      default: "",
    },
    hiddenOnEmpty: {
      type: Boolean,
      default: false,
    },
    defaultSource: {
      type: String,
      default: "",
    },
    orders: {
      type: Array,
      default: () => ["ip-table", "mac-table"],
    },
    queryBy: {
      type: String,
      default: "ip",
    },
  },
  data() {
    return {
      listMap: {
        "ip-table": {
          list: [],
        },
        "mac-table": {
          list: [],
        },
      },
      statusData: {},
    };
  },
  computed: {
    isSomeHasData() {
      return Object.keys(this.listMap).some((key) => {
        return this.listMap[key].list.length > 0;
      });
    },
    showTable() {
      const { hiddenOnEmpty } = this;

      if (hiddenOnEmpty) {
        return this.isSomeHasData;
      } else {
        return true;
      }
    },
  },
  created() {
    this.init();
  },
  methods: {
    init() {
      if (this.ip) {
        this.reloadData();
      }
    },
    async reloadData() {
      const promiseList = [];

      promiseList.push(this.queryPage());

      this.emitLoading(true);
      await Promise.all(promiseList);
      this.emitLoading(false);
    },
    emitLoading(value) {
      this.$emit("loading-change", value);
    },
    async queryRecentStatus(args = {}) {
      const { ip } = args;
      const { defaultSource } = this;
      const { success, message, data } = await queryRecentStatus({
        ip,
        defaultSource,
      });

      if (success) {
        this.statusData = data;
      } else {
        this.$errorTip(`查询失败：${message}`);
      }
    },
    async queryPage() {
      const { ip, mac, queryBy } = this;

      const { success, message, ipStatusList, macInfoList } = await queryPage({
        ip,
        mac,
        queryBy,
      });

      if (success) {
        this.listMap["ip-table"].list = ipStatusList;
        this.listMap["mac-table"].list = macInfoList;

        if (!this.isSomeHasData) {
          this.$warn("暂无数据");
        }

        if (ipStatusList.length > 0) {
          // 使用queryPage返回的ip查询，这个ip是查询到的ip
          const { ip } = ipStatusList[0];
          return this.queryRecentStatus({ ip });
        }
      } else {
        this.$errorTip(`查询失败：${message}`);
      }
    },
  },
};
