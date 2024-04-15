import discoveryService from "@/api/discovery/discover.js";
import planService from "@/api/discovery/planService.js";
import samplingSelect from "@/app/components/sampling-select/index.vue";
import healthRuleService from "@/api/operation/healthRuleService";

export default {
  props: {
  },
  components: {
    samplingSelect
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
          { name: "label", label: "发现名称", width: 300, type: "router", router: { name: "discoveryPlanView", params: "id" } },
          { name: "mode", label: "发现模式", width: 100, type: "enum", enum: "discovery_mode" },
          { name: "importMode", label: "入库方式", width: 150, widthFixed: true, type: "enum", enum: "discovery_import_mode" },
          { name: "method", label: "发现方式", type: "enum", enum: "discovery_method", width: 150, widthFixed: true },
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
          { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true }],
        operation: {
          actions: [
            {
              name: "start", label: "启动", icon: "&#xe630;", act: this.start, permission: "resource:discoveryPlan:start", hide: true, validate: (row, index) => {
                return row.status == "waiting";
              }
            },
            {
              name: "stop", label: "停止", icon: "&#xe6a5;", act: this.stop, permission: "resource:discoveryPlan:start", hide: true, validate: (row, index) => {
                return row.status == "running";
              }
            },
            {
              name: "edit", label: "编辑", icon: "edit", act: this.goEdit, permission: "resource:discoveryPlan:edit", hide: true, validate: (row, index) => {
                return row.status == "waiting";
              }
            },
            {
              name: "delete", label: "删除", icon: "delete", act: this.deleteRow, permission: "resource:discoveryPlan:del", hide: true, validate: (row, index) => {
                return row.status == "waiting";
              }
            }
          ]
        },
        sort: { column: 'updatedTime', order: 'desc' },
        refresh: { topics: "monitor_discover_plan" }
      },
      page: [],
      sampling: {
        visible: false,
        id: 0,
        samplingAppId: null
      }
    }
  },
  methods: {
    loadPage(config) {
      planService.page(config).then(res => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        } else {
          this.$error("读取失败", res.message);
        }
      })
    },
    start(row, index) {
      this.sampling.id = row.id;
      this.sampling.visible = true;
    },
    startPlan() {
      let params = { id: this.sampling.id, samplingAppId: this.sampling.samplingAppId }
      discoveryService.start(params).then(res => {
        if (res.status == 200) {
          this.$success("启动成功");
          this.$refs.table.reloadData();
          this.closeSampling();
          this.$toPage({ name: "discoveryRecordDetail", params: { id: res.data } });
        } else {
          this.$error("启动失败", res);
        }
      }).catch(err => {
        this.$error("启动失败", err);
      });
    },
    closeSampling() {
      this.sampling.visible = false;
      this.sampling.id = 0;
      this.sampling.samplingAppId = null;
    },
    stop(row, index) {
      discoveryService.stopPlan(row.id).then(res => {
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
    goAdd() {
      this.$toPage("discoveryPlanAdd");
    },
    goEdit(row, rowIndex) {
      this.$toPage({
        name: "discoveryPlanEdit",
        params: {
          id: row.id
        }
      })
    },
    del(ids) {
      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        planService.deletes(ids).then(res => {
          if (res.status === 200) {
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData();
          } else {
            this.$errorTip("删除失败:" + res.message);
          }
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })
      })
    },
    deleteRow(row) {
      this.del(row.id);
    },
    batchDel() {
      let selection = this.$refs.table.getSelection();
      if (selection.length === 0) {
        this.$message({
          message: '请至少选择一条记录，再批量删除',
          type: 'warning'
        });
        return;
      }
      let ids = selection.filter(item=>item.status === "waiting").map(item => item.id);
      if(ids.length === 0){
        this.$message({
          message: '正在执行的规则无法删除',
          type: 'warning'
        });
        return;
      }
      this.del(ids.join(","));
    },
  },
};
