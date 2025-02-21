import { getTableConfig, getProperties } from "./utils/config";
import { queryPage, queryRecentStatus } from "./utils/request";

export default {
  name: "MonitorStatusTable",
  props: {
    ip: {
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
  },
  data() {
    return {
      tableConfig: getTableConfig(),
      list: [],
      properties: getProperties(),
      statusData: {},
    };
  },
  computed: {
    showTable() {
      const { hiddenOnEmpty } = this;

      if (hiddenOnEmpty) {
        return this.list.length > 0;
      } else {
        return true;
      }
    },
  },
  watch: {
    ip: {
      handler(val) {
        if (val) {
          this.$nextTick(() => {
            this.reloadData();
          });
        }
      },
      immediate: true,
    },
  },
  methods: {
    async reloadData() {
      const promiseList = [];

      promiseList.push(this.queryRecentStatus());
      promiseList.push(this.queryPage());

      this.emitLoading(true);
      await Promise.all(promiseList);
      this.emitLoading(false);
    },
    emitLoading(value) {
      this.$emit("loading-change", value);
    },
    async queryRecentStatus() {
      const { ip, defaultSource } = this;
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
      const { success, message, data, total } = await queryPage({
        data: [this.ip],
      });

      if (success) {
        this.list = data;
      } else {
        this.$errorTip(`查询失败：${message}`);
      }
    },
    getStatusColor(state) {
      let cls = "";

      if (state === 1) {
        cls = "green-column";
      } else if (state === 0) {
        cls = "red-column";
      } else if (state === -1) {
        cls = "unknown-column";
      }

      return cls;
    },
    getStatusText(state) {
      let text = "";

      if (state === 1) {
        text = "连接";
      } else if (state === 0) {
        text = "断开";
      } else if (state === -1) {
        text = "未知";
      }

      return text;
    },
  },
};
