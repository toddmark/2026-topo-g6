import auditService from "@/api/systemSetting/audit/auditService";
import SessionReportDialog from "./components/sessionReportDialog/index.vue";
import { getSessionReportDialogCfg } from "./utils/config";

export default {
  name: "audit",
  created() {},
  components: {
    SessionReportDialog,
  },
  data() {
    return {
      tableConfig: {
        selectMode: "null",
        refresh: {
          topics: "log_change",
        },
        columns: [
          {
            name: "bizType",
            label: "业务",
            width: 150,
            widthFixed: true,
            sortable: false,
          },
          { name: "module", label: "模块", width: 150, widthFixed: true },
          { name: "operator", label: "账户", width: 120, widthFixed: true },
          {
            name: "time",
            label: "时间",
            type: Date,
            width: 180,
            widthFixed: true,
          },
          { name: "action", label: "动作", width: 120, widthFixed: true },
          { name: "ip", label: "IP", width: 160, type: "ip", widthFixed: true },
          { name: "content", label: "内容", width: 200 },
        ],
        sort: { column: "time", order: "desc" },
      },
      page: [],
      sessionReportDialogCfg: getSessionReportDialogCfg(),
    };
  },
  methods: {
    loadPage(config) {
      auditService.queryAudit(config).then((res) => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message);
        }
      });
    },
    openSessionReportDialog() {
      this.sessionReportDialogCfg.visible = true;
    },
    closeSessionReportDialog() {
      this.sessionReportDialogCfg = getSessionReportDialogCfg();
    },
  },
};
