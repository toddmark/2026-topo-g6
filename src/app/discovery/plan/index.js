import discoveryService from "@/api/discovery/discover.js";
import planService from "@/api/discovery/planService.js";
import samplingSelect from "@/app/components/sampling-select/index.vue";
import newDeviceDervice from "@/api/monitor/newDeviceDervice.js";
import ResultDialog from "@/app/components/discover/resultDialog/index.vue";
import { getResultCfg } from "./utils/config";

export default {
  props: {
  },
  components: {
    samplingSelect,
    ResultDialog,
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
      },
      newDeviceSetting: {
        visible: false,
        form: {
          newDeviceId: null,
          newDeviceEnable: false,
          newDeviceImportMode: 1,
          cameraSnifferId: null,
          cameraSnifferEnable: false,
          cameraSnifferImportMode: 1,
          snifferRange: []
        },
        rules: {
          // newDeviceEnable: [{ required: true, message: "不能为空", trigger: "change" }],
          // cameraSnifferEnable: [{ required: true, message: "不能为空", trigger: "change" }],
          // newDeviceImportMode: [{ required: true, message: "不能为空", trigger: "change" }],
          // cameraSnifferImportMode: [{ required: true, message: "不能为空", trigger: "change" }],
        },
        loading: false,
      },
      resultCfg: getResultCfg(),
      importModeOptions: [{
        value: 1,
        label: '人工确认'
      }, {
        value: 2,
        label: '自动入库'
      }]
    }
  },
  methods: {
    loadPage(config) {
      planService.page(config).then(res => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        } else {
          this.$errorTip("读取失败:" + res.message);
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
          this.openResultDialog({ id: res.data });
        } else {
          this.$errorTip("启动失败:" + res.message);
        }
      }).catch(err => {
        this.$errorTip("启动失败:" + err);
      });
    },
    closeSampling() {
      this.sampling.visible = false;
      this.sampling.id = 0;
      this.sampling.samplingAppId = null;
    },
    openResultDialog({ id }) {
      this.resultCfg.visible = true;
      this.resultCfg.id = id;
    },
    closeResultDialog() {
      this.resultCfg = getResultCfg();
    },
    stop(row, index) {
      discoveryService.stopPlan(row.id).then(res => {
        if (res.status == 200) {
          this.$refs.table.reloadData();
          this.$success("中止成功");
        } else {
          this.$errorTip("中止失败:" + res.message);
        }
      }).catch(err => {
        this.$errorTip("中止失败:" + err);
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
    discoveryNewDevice() {
      this.newDeviceSetting.visible = true;
      this.newDeviceSetting.loading = true;

      newDeviceDervice.getNewDeviceConfig().then(res => {
        if (res.status == 200) {
          if(res.data && res.data.length > 0) {
            const data1 = res.data.find(d => d.type === 1)
            const data2 = res.data.find(d => d.type === 2)
            this.newDeviceSetting.form.newDeviceId = data1.id
            this.newDeviceSetting.form.newDeviceEnable = data1.enable
            this.newDeviceSetting.form.newDeviceImportMode = data1.inDbType
            this.newDeviceSetting.form.cameraSnifferId = data2.id
            this.newDeviceSetting.form.cameraSnifferEnable = data2.enable
            this.newDeviceSetting.form.cameraSnifferImportMode = data2.inDbType
            this.newDeviceSetting.form.snifferRange = data2.range
          }
          this.newDeviceSetting.visible = true
        } else {
          this.$errorTip(res.message)
          this.dialogNewDeviceSettingClose();
        }
      })
      .catch((err) => {
        this.$errorTip(err)
        this.dialogNewDeviceSettingClose();
      })
      .finally(() => {
        this.newDeviceSetting.loading = false;
      })
    },
    dialogNewDeviceSettingClose() {
      this.newDeviceSetting.form = {
        newDeviceId: null,
        newDeviceEnable: false,
        newDeviceImportMode: 1,
        cameraSnifferId: null,
        cameraSnifferEnable: false,
        cameraSnifferImportMode: 1,
        snifferRange: []
      }
      this.newDeviceSetting.visible = false
      this.newDeviceSetting.loading = false
    },
    confirmNewDeviceSetting() {
      this.$refs.newDeviceSettingForm.validate(valid => {
        if (valid) {
          const params = []
          params.push({
            enable: this.newDeviceSetting.form.newDeviceEnable,
            id: this.newDeviceSetting.form.newDeviceId,
            inDbType: this.newDeviceSetting.form.newDeviceImportMode,
            type: 1,
          })
          params.push({
            enable: this.newDeviceSetting.form.cameraSnifferEnable,
            id: this.newDeviceSetting.form.cameraSnifferId,
            inDbType: this.newDeviceSetting.form.cameraSnifferImportMode,
            type: 2,
            range: this.newDeviceSetting.form.snifferRange
          })
          newDeviceDervice.saveNewDeviceConfig(params).then(res => {
            if (res.status == 200) {
              this.newDeviceSetting.visible = false
              this.$success("保存成功");
            } else {
              this.$errorTip("保存失败:" + res.message);
            }
          }).catch(err => {
            this.$errorTip("保存失败:" + err);
            console.log(err);
          })
        } else {
          return false;
        }
      })
    }
  },
};
