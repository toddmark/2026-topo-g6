import ringChangeService from '@/api/monitor/ringChangeService.js'
import moment from "moment/moment";

export default {
  name: "ringChangePage",
  data() {
    return {
      tableConfig: {
        columns: [
          {
            name: "resourceLabel",
            label: "资源名称",
            width: 150,
          },
          {
            name: "ip",
            label: "管理IP",
            width: 130,
          },
          {
            name: "meClassLabel",
            label: "资源类型",
            width: 150,
          },
          {
            name: "status",
            label: "状态值",
            width: 150,
          },
          { name: "time", type: "Date", width: 170, label: "时间" },
        ],
      },
      page: [],
      query:{}
    };
  },
  methods: {
    async queryList(config) {
      let now = new Date().getTime();
      let endTime = moment(now).format("YYYY-MM-DD HH:mm:ss");
      let startTime = moment(now - 24 * 3600 * 1000).format("YYYY-MM-DD HH:mm:ss");
      let query = {
        endTime: endTime,
        startTime: startTime,
        type: "stp_status"
      }
      if (this.$route.query && this.$route.query.startTime) {
        query.startTime = this.$route.query.startTime;
      }
      if (this.$route.query && this.$route.query.endTime) {
        query.endTime = this.$route.query.endTime;
      }
      ringChangeService.queryRingChangeList(query).then(res => {
        if (res.status === 200) {
          const startIndex = (config.pageNum - 1) * config.pageSize;
          const endIndex = startIndex + config.pageSize;
          this.page = res.data.slice(startIndex, endIndex);
          this.tableConfig.total = res.data.size;
        } else {
          this.$errorTip(res.message);
        }
      });
    }
  },
};
