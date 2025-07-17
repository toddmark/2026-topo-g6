import { convertSeconds, copyObject } from "@/utils/index";
import { getTableConfig, getInfoList } from "./utils/config";
import { queryList } from "./utils/request";

export default {
  name: "LoginCountDialog",
  props: {
    operator: {
      type: String,
      default: "",
    },
    loginCount: {
      type: Number,
      default: 0,
    },
    loginTimeCount: {
      type: Number,
      default: 0,
    },
    startTime: {
      type: Number,
    },
    endTime: {
      type: Number,
    },
  },
  data() {
    return {
      loading: false,
      tableConfig: getTableConfig(),
      list: [],
      infoList: getInfoList(),
    };
  },
  computed: {
    infoData() {
      const { operator, loginCount, loginTimeCount } = this;

      return {
        operator,
        loginCount,
        loginTimeCount,
      };
    },
  },
  methods: {
    convertSeconds,
    close() {
      this.$emit("close");
    },
    async loadPage(config) {
      const model = copyObject(config);
      const { startTime, endTime, operator } = this;

      model.startTime = startTime;
      model.endTime = endTime;
      model.operator = operator;

      this.loading = true;
      const { success, list, total, message } = await queryList(model);
      this.loading = false;

      if (!success) {
        this.$errorTip(message);
        return;
      }

      this.list = list;
      this.tableConfig.total = total;
    },
  },
};
