import { getArray, convertSeconds, copyObject } from "@/utils/index";
import {
  getTableConfig,
  getDefaultForm,
  getDefaultRules,
  getLoginCountDialogConfig,
} from "./utils/config";
import { queryList } from "./utils/request";
import LoginCountDialog from "../loginCountDialog/index.vue"; // 引入 LoginCountDialog 组件

export default {
  name: "SessionReportDialog",
  components: { LoginCountDialog },
  data() {
    return {
      loading: false,
      tableConfig: getTableConfig(),
      form: getDefaultForm(),
      rules: getDefaultRules(),
      // 当前搜索的表单数据，点击搜索按钮时保存，防止form数据变化
      searchingForm: getDefaultForm(),
      pickerOptions: {
        disabledDate(time) {
          const todayEnd = new Date();
          todayEnd.setHours(23, 59, 59, 999); // 设置为当天最后一刻
          return time.getTime() > todayEnd.getTime();
        },
      },
      list: [],
      loginCountDialogConfig: getLoginCountDialogConfig(),
    };
  },
  methods: {
    convertSeconds,
    openLoginCountDialog({ row }) {
      this.loginCountDialogConfig.visible = true;
      this.loginCountDialogConfig.operator = row.operator;
      this.loginCountDialogConfig.loginCount = row.loginCount;
      this.loginCountDialogConfig.loginTimeCount = row.loginTimeCount;

      const [startTime, endTime] = this.searchingForm.timeRange;
      this.loginCountDialogConfig.startTime = new Date(startTime).getTime();
      this.loginCountDialogConfig.endTime = new Date(endTime).getTime();
    },
    closeLoginCountDialog() {
      this.loginCountDialogConfig = getLoginCountDialogConfig();
    },
    displayLoginIps(args = {}) {
      const { row } = args;
      const loginIps = getArray(row.loginIps);

      return loginIps.join(", ");
    },
    close() {
      this.$emit("close");
    },
    timeRangeChange(val) {
      if (val) {
        if (val[0] === val[1]) {
          this.$errorTip("时间范围不能选择同一时间点");
          this.form.timeRange = "";
        }
      }
    },
    validate() {
      return new Promise((resolve) =>
        this.$refs.form.validate((valid) => resolve(valid))
      );
    },
    search() {
      this.tableConfig.pageNum = 1;
      this.$refs.table.reloadData();
    },
    async loadPage(config) {
      const valid = await this.validate();

      if (!valid) {
        return;
      }
      const model = copyObject(config);

      const [startTime, endTime] = this.form.timeRange;
      model.startTime = startTime;
      model.endTime = endTime;

      this.loading = true;
      const { success, list, total, message } = await queryList(model);
      this.loading = false;

      if (!success) {
        this.$errorTip(message);
        return;
      }

      this.searchingForm = JSON.parse(JSON.stringify(this.form));
      this.list = list;
      this.tableConfig.total = total;
    },
  },
};
