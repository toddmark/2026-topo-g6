import discoveryService from "@/api/discovery/scriptService.js";
import recordService from "@/api/discovery/recordService.js";

export default {
  props: {
  },
  components: {
  },
  computed: {
  },
  created() {
  },
  data() {
    return {
      tableConfig: {
        selectMode: "multi",
        columns: [
          { name: "name", label: "结果名称", width: 200, type: "router", router: { name: "discoveryRecordDetail", params: "id" } },
          { name: "planName", label: "发现规则", width: 200},
          { name: "status", label: "执行状态", width: 150, type: "enum", enum: "discovery_mode", widthFixed: true },
          { name: "startTime", label: "开始时间", type: Date, width: 180, widthFixed: true },
          { name: "endTime", label: "结束时间", type: Date, width: 180, widthFixed: true },
          { name: "interval", label: "总耗时", type: "template", width: 100},
          { name: "operator", label: "执行人", width: 80}],
        operation: {
          actions: [
            { name: "stop", label: "停止", icon: "stop", act: this.stop, 
              validate: (row, index) => { return row.status == 'processing'; }}, 
            { name: "delete", label: "删除", icon: "delete", act: this.deleteRow,
              validate: (row, index) => { return row.status != 'processing'; }}
          ]
        },
        sort: { column: 'startTime', order: 'desc' },
        stripe: false
      },
      page: []
    }
  },
  methods: {
    loadPage(config) {
      recordService.page(config).then(res => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        } else {
          this.$message.error(res.message);
        }
      })
    },
    stop(row, index){
      discoveryService.stop(row.id).then(res => {
        if(res.status == 200){
          this.$refs.table.reloadData();
          this.$success("中止成功");
        }else{
          this.$error("中止失败", res.data);
        }
      }).catch( err => {
        this.$error("中止失败", err);
      });
    },
    deleteRow(row, index){
    },
  },
};