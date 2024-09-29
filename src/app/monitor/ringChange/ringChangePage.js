import ringChangeService from '@/api/monitor/ringChangeService.js'
import moment from "moment/moment";

export default {
  name: "ringChangePage",
  data() {
    return {
      tableConfig: {
        columns: [
          {
            name: "fromClass",
            label: "起点类型",
            type: 'meta',
            sortable: false,
            width:80
          },
          {
            name: "fromIp",
            label: "起点IP",
            sortable: false
          },
          {
            name: "fromPortName",
            label: "起点端口",
            sortable: false
          },
          {
            name: "toClass",
            label: "终点类型",
            type: 'meta',
            width:80,
            sortable: false
          },
          {
            name: "toIp",
            label: "终点IP",
            sortable: false
          },
          {
            name: "toPortName",
            label: "终点端口",
            sortable: false
          },
          {
            name: "status",
            label: "环网状态",
            width: 150,
            type:'enum',
            options: [{label: '正常', value: '0'}, {label: '终点阻塞', value: 'T'}, {label: '起点阻塞', value: 'F'}],
            sortable: false
          },
          {
            name: "time",
            type: "Date",
            width: 170,
            label: "时间",
            sortable: false
          },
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
          let all = res.data;
          all.sort((a,b) => b.time-a.time);
          this.page = all.slice(startIndex, endIndex);
          this.tableConfig.total = all.length;
        } else {
          this.$errorTip(res.message);
        }
      });
    }
  },
};
