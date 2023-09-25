import discoveryService from "@/api/discovery/discoveryService.js";
import planService from "@/api/discovery/planService.js";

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
        { name: "label", label: "发现名称", width: 200, type: "router", router: { name: "discoveryPlanView", params: "id" } },
        { name: "mode", label: "发现模式", width: 150, type:"enum", enum:"discovery_mode", widthFixed: true },
        { name: "importMode", label: "入库方式", type:"enum", enum:"discovery_import_mode", widthFixed: true },
        { name: "method", label: "发现方式", type:"enum", enum:"discovery_method", widthFixed: true },
        { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
        { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true}],
        operation: {
          actions: [
            {name: "start", label: "启动", icon: "start", act: this.start, hide: true, validate:(row, index)=>{
              return row.status == "waiting";
            }},
            {name: "stop", label: "停止", icon: "stop", act: this.stop, hide: true, validate:(row, index)=>{
              return row.status == "running";
            }},
            { name: "download", label: "导出", icon: "download", isPermission: 'false', act: this.download },
            { name: "edit", label: "编辑", icon: "edit", isPermission: 'false', act: this.goEdit },
            { name: "delete", label: "删除", icon: "delete", isPermission: 'false', act: this.deleteRow }
          ]
        },
        sort: { column: 'updatedTime', order: 'desc' },
        stripe: false,
        refresh: { topics: "monitor_discover_plan" }
      },
      page: []
    }
  },
  methods: {
    loadPage(config) {
      planService.page(config).then(res => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        } else {
          this.$message.error(res.message);
        }
      })
    },
    start(row, index){
      discoveryService.start(row.id).then(res => {
        if(res.status == 200){
          this.$refs.table.reloadData();
          this.$success("启动成功");
        }else{
          this.$error("启动失败", res.data);
        }
      }).catch( err => {
        this.$error("启动失败", err);
      });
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
    deleteRow(row, rowIndex) {
      planService.deletes(row.id).then(res => {
        if(res.status == 200){
          this.$success("删除成功");
        }else{
          this.$error("删除失败:" + res.message);
        }
      }).catch(err => {
        this.$error("删除失败");
        console.log(err);
      })
    },
    download(row){
      this.$download(this.$getServer().ops, "/api/v1/discovery/plan/export/" + row.name);
    },
  },
};