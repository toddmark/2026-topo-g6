import discoveryService from "@/api/discovery/discover.js";
import recordService from "@/api/discovery/recordService.js";
import { getDiscParamsDlCfg } from "@/app/components/discover/paramsDialog/utils/config";
import jsonData from "@/app/monitor/topology/g6Assets/loading.json";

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
        refresh: {
          topics: "monitor_discovery_record"
        },
        selectMode: "multi",
        columns: [
          { name: "name", label: "结果名称", width: 200, type: "router", router: { name: "discoveryRecordDetail", params: "id" } },
          { name: "planName", label: "发现规则", width: 100, type: "template" },
          { name: "status", label: "执行状态", width: 100, type: "template", enum: "discovery_status", widthFixed: true },
          { name: "startTime", label: "开始时间", type: Date, width: 170, widthFixed: true },
          { name: "endTime", label: "结束时间", type: Date, width: 170, widthFixed: true },
          { name: "interval", label: "耗时", type: "template", width: 80, sortable: false, search: false },
          { name: "operator", label: "执行人", width: 100, widthFixed: true }],
        operation: {
          actions: [
            {
              name: "stop", label: "终止发现", icon: "stop", permission: "resource:discoveryRecord:stop", act: this.stop, hide: true,
              validate: (row, index) => { return row.status == 'processing' || row.status == 'wait'; }
            },
            {
              name: "delete", label: "删除", icon: "delete", permission: "resource:discoveryRecord:del", act: this.deleteRow, hide: true,
              validate: (row, index) => { return row.status != 'processing' && row.status != 'wait'; }
            }
          ]
        },
        sort: { column: 'startTime', order: 'desc' },
      },
      page: [],
      discParamsDlCfg: getDiscParamsDlCfg(),
      deleting: false,
      lottieOptions: {
        jsonData,
      },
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
      this.discParamsDlCfg.visible = true;
      this.discParamsDlCfg.data = row.param;
      // }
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
    deleteRow(row) {
      this.del(row.id);
    },
    del(ids) {
      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.deleting = true
        recordService.deletes(ids).then(res => {
          if (res.status == 200) {
            this.$deleteInfo(res.data);
          } else {
            this.$error("删除失败", res);
          }
        }).finally(() => {
          this.deleting = false
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })
      })
    },
    deletes() {
      let selection = this.$refs.table.getSelection();
      if (selection.length === 0) {
        this.$message({
          message: '请至少选择一条记录，再批量删除',
          type: 'warning'
        });
        return;
      }
      this.del(selection.map(item => item.id));
    },
    closeDiscoveryParamsDialog() {
      this.discParamsDlCfg = getDiscParamsDlCfg();
    },
  },
};
