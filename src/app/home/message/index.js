import LeftRightTemplate from '@/components/template/left-right-template';
import userService from "@/api/userService";

export default {
  components: {
    LeftRightTemplate
  },
  computed: {
  },
  data() {
    return {
      type: "1",
      alarmConfig: {
        refresh: {
          topics: "notice_message_" + this.$store.getters.userInfo.id,
        },
        selectMode: "multi",
        columns: [{ name: "title", label: "告警内容", type: "router", router: { name: "alarmDetail", params: { paramKey: 'id', key: "messageId"} }, width: 300 },
        { name: "time", label: "时间", type: Date, width: 100 },
        { name: "alarm_status", label: "类型", type: "template", width: 100 },
        { name: "status", label: "状态", enum: "message_status", type: "enum", width: 100 },
        ],
        operation: {
          actions: [{ name: "del", label: "删除", icon: "account-del", isPermission: 'false', act: this.del }]
        },
        sort: { column: 'time', order: 'desc' },
        stripe: false
      },
      page: [],
    };
  },
  created() { },
  methods: {
    typeClick(type) {
      this.type = type;
    },
    loadPage(config) {
      let params = JSON.parse(JSON.stringify(config));
      params.type = this.type;
      userService.pageMessage(params).then(res => {
        if (res.status == 200) {
          for (let row of res.data.rows) {
            let content = {};
            try {
              content = JSON.parse(row.content);
            } catch (ex) {
              console.log(ex);
            }
            row.content = content;
          }
          this.page = res.data.rows;
          this.alarmConfig.total = res.data.total
        } else {
          this.$message.error("读取消息失败：" + res.message);
          console.log(res);
        }
      }).catch(err => {
        console.log(err);
      })
    },
    readAll() {
      userService.readAllMessage().then(res => {
        if (res.status == 200) {
        } else {
          this.$message.error("全部已读失败：" + res.message);
          console.log(res);
        }
      }).catch(err => {
        console.log(err);
      })
    },
    del() { },
    batchDel() {

    },
  },
};