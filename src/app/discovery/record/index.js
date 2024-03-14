import discoveryService from "@/api/discovery/discover.js";
import recordService from "@/api/discovery/recordService.js";
import planInfo from "./plan.vue";

export default {
  props: {
  },
  components: {
    planInfo
  },
  computed: {
  },
  created() {
  },
  data() {
    return {
      tableConfig: {
        refresh: {
          topics: "monitor_discovery_record"
        },
        selectMode: "multi",
        columns: [
          { name: "name", label: "结果名称", width: 200, type: "router", router: { name: "discoveryRecordDetail", params: "id" } },
          { name: "planName", label: "发现规则", width: 100, type: "template" },
          { name: "status", label: "执行状态", width: 120, type: "template", enum: "discovery_status", widthFixed: true },
          { name: "startTime", label: "开始时间", type: Date, width: 180, widthFixed: true },
          { name: "endTime", label: "结束时间", type: Date, width: 180, widthFixed: true },
          { name: "interval", label: "耗时", type: "template", width: 80, sortable: false, search: false },
          { name: "operator", label: "执行人", width: 100, widthFixed: true }],
        operation: {
          actions: [
            {
              name: "stop", label: "终止发现", icon: "stop", act: this.stop, hide: true,
              validate: (row, index) => { return row.status == 'processing'; }
            },
            {
              name: "delete", label: "删除", icon: "delete", act: this.deleteRow, hide: true,
              validate: (row, index) => { return row.status != 'processing'; }
            }
          ]
        },
        sort: { column: 'startTime', order: 'desc' },
      },
      page: [],
      plan: {
        visible: false,
        data: null,
      }
    }
  },
  methods: {
    loadPage(config) {
      recordService.page(config).then(res => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        } else {
          this.$error("读取失败", res);
        }
      })
    },
    showPlan(row) {
      // if(row.planId != null){
      //   this.$toPage({name: "discoveryPlanView", params:{id:row.planId}});
      // }else{
      this.plan.visible = true;
      this.plan.data = row.param;
      // }
    },
    closePlan() {
      this.plan.visible = false;
      this.plan.data = null;
    },
    stop(row, index) {
      discoveryService.stop(row.id).then(res => {
        if (res.status == 200) {
          this.$refs.table.reloadData();
          this.$success("中止成功");
        } else {
          this.$error("中止失败", res);
        }
      }).catch(err => {
        this.$error("中止失败", err);
      });
    },
    deleteRow(row, index) {
      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        recordService.deletes(row.id).then(res => {
          if (res.status == 200) {
            this.$success("删除成功");
          } else {
            this.$error("删除失败", res);
          }
        })
      })
    },
    deletes() {
      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        recordService.deletes(row.id).then(res => {
          if (res.status == 200) {
            this.$success("删除成功");
          } else {
            this.$error("删除失败", res);
          }
        })
        let selection = this.$refs.table.getSelection();
        if (selection != null && selection.length > 0) {
          let ids = [];
          for (let row of selection) {
            ids.push(row.id);
          }
          recordService.deletes(ids).then(res => {
            if (res.status == 200) {
              this.$deleteInfo(res.data);
            } else {
              this.$error("删除失败", res);
            }
          })
        } else {
          this.$warn("请选择需要删除的数据");
        }
      })
    },
  },
};
