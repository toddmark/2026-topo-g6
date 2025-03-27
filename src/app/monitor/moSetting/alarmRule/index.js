import alarmRuleService from '@/api/monitor/alarmRuleService.js';
import ResourceTree from '@/app/components/resource/tree';
import metaResource from "@/app/components/meta/resource/index.vue";
import AlarmLabel from '@/app/components/alarm/label';
import AlarmLevelDialog from "@/app/components/alarm/levelDialog/index.vue";
import { getAlarmLevelDialogCfg } from "@/app/components/alarm/levelDialog/utils/config";
import {debounce} from "lodash";
import { getTableConfig } from "./utils/config";

export default {
  name: 'alarmRule',
  components: {
    ResourceTree,
    AlarmLabel,
    metaResource,
    AlarmLevelDialog,
  },
  computed: {},
  created() {
  },
  activated() {
    if (this.$route.query.resourceClass) {
      this.config.resourceClass = this.$route.query.resourceClass
    }
    if (this.firstCreated) {
      this.firstCreated = false
    } else {
      if (this.config.resourceClass) {
        this.getFirstAbstractionNode()
      }
    }
  },
  watch: {
    "config.resourceClass": {
      handler: debounce(function (val) {
        this.$toPage({
          name: 'alarmRule',
          query: {
          resourceClass: this.config.resourceClass
          }
        })
      }, 300),
      immediate: true,
    },
  },
  data() {
    return {
      tableData: [],
      config: {
        resourceClass: null,
      },
      rightId: null,
      multipleSelection: [],
      tableConfig: getTableConfig({ vm: this }),
      page: [],
      firstCreated: true,
      copyDialogVisible: false,
      copyLoading: false,
      copyForm: {
        id: null,
        label: '',
        resourceClass: ''
      },
      copyRules: {
        resourceClass: [
          { required: true, message: '不能为空', trigger: 'change'  }
        ]
      },
      alarmLevelCfg: getAlarmLevelDialogCfg(),
    }

  },
  methods: {
    getFirstAbstractionNode(data) {
      if (!this.config.resourceClass) {
        this.config.resourceClass = data.name
      }
      this.$nextTick(() => {
        this.$refs.resourceTree && this.$refs.resourceTree.setCurrentKey(this.config.resourceClass)
        this.$refs.table.reloadData()
      })
    },
    refreshTable() {
      this.$refs.table.search.mode = "keywords";
      this.tableConfig.pageNum = 1;
      this.$refs.table.reloadData();
    },
    getResourceMetrics(data) {
      if(data.name == this.config.resourceClass) {
        return
      }
      if(data.abstraction == '1') {
        this.$refs.resourceTree.setCurrentKey(this.config.resourceClass)
        return
      }
      this.config.resourceClass = data.name
      this.refreshTable();
    },
    getAlarmRuleList(config) {
      if (!config) {
        config = {filters: []}
      }
      config = {...this.config, ...config}
      if(!config.resourceClass){
        return;
      }
      alarmRuleService.queryAlarmRuleList(config).then(res => {
        if (res.status == 200) {
          this.page = res.data.rows
          this.tableConfig.total = res.data.total
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    goDetail(id) {
      this.$toPage({
        name: 'alarmRuleDetail',
        query: {
          resourceClass: this.config.resourceClass
        },
        params: {
          id
        }
      })
    },
    addAlarmRule() {
      this.$toPage({
        name: 'alarmRuleAdd',
        params: {
          resourceClass: this.config.resourceClass
        }
      });
    },
    batchDelAlarmRule() {
      let selection = this.$refs.table.getSelection();
      if (selection.length == 0) {
        this.$message({
          message: '请至少选择一条记录，再批量删除',
          type: 'warning'
        });
        return
      }
      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.multipleSelection = selection.map(item => item.id);
        alarmRuleService.deleteAlarmRule(this.multipleSelection.join(',')).then(res => {
          if (res.status === 200) {
            // this.$message({
            //   message: '删除成功',
            //   type: 'success'
            // });
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData();
          } else {
            // this.$message({
            //   message: '删除失败:'+res.message,
            //   type: 'error'
            // });
            this.$errorTip('删除失败:' + res.message);
          }
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })
      })
    },
    alarmRuleEdit({id}) {
      this.$toPage({
        name: 'alarmRuleEdit',
        query: {
          resourceClass: this.config.resourceClass
        },
        params: {
          id
        }
      })
    },
    delAlarmRule({id, enable}) {
      if (enable) {
        this.$message({
          message: '告警规则启用状态，不能删除',
          type: 'warning'
        });
        return
      }
      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        alarmRuleService.deleteAlarmRule(id).then(res => {
          if (res.status === 200) {
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData();
          } else {
            // this.$message({
            //   message: '删除失败:'+res.message,
            //   type: 'error'
            // });
            this.$errorTip('删除失败:' + res.message);
          }
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })
      })
    },
    enDisableAlarmRule(row) {
      alarmRuleService.enDisableAlarmRule(row.id).then(res => {
        if(res.status === 200) {
          this.$message({
            message: row.enable == 1? '停用成功': '启用成功',
            type: 'success'
          });
          this.$refs.table.reloadData();
        } else {
          this.$errorTip((row.enable == 1? '停用失败：': '启用失败：') + res.message);
        }
      })
    },
    getResourceTreeData() {
      this.$refs.resourceTree.reload()
    },
    getTramAlarmStatusColor(status) {
      if (status) {
        return "green-column"
      } else {
        return "red-column"
      }
    },
    showEditLevelDialog(row) {
      this.alarmLevelCfg.visible = true;
      this.alarmLevelCfg.data = row;
    },
    closeEditLevelDialog() {
      this.alarmLevelCfg = getAlarmLevelDialogCfg();
    },
    saveAlarmLevel(args = {}) {
      this.alarmLevelCfg.cfmBtnLoading = true;

      const { form } = args;

      alarmRuleService
        .updateAlarmLevel(form)
        .then((res) => {
          if (res.status === 200) {
            this.$message({
              message: "保存成功",
              type: "success",
            });

            this.closeEditLevelDialog();
          } else {
            this.$errorTip(res.message);
          }
        })
        .finally(() => {
          this.alarmLevelCfg.cfmBtnLoading = false;
        });
    },
    showCopyDialog(row) {
      this.copyForm.label = row.label
      this.copyForm.id = row.id
      this.copyForm.resourceClass = row.resourceClass
      this.copyDialogVisible = true
    },
    closeCopyDialog() {
      this.copyDialogVisible = false
      this.copyForm.id = null
      this.copyForm.label = ''
      this.copyForm.resourceClass = ''
    },
    confirmCopy() {
      this.$refs.copyForm.validate(valid => {
        if(valid) {
          this.copyLoading = true
          alarmRuleService.copyAlarmRule({
            fromDetectorIds: [this.copyForm.id],
            toClass: this.copyForm.resourceClass
          }).then(res => {
            if(res.status === 200) {
              this.$message({
                message: "复制成功",
                type: 'success'
              });
            } else {
              this.$errorTip('复制失败:' + res.message);
            }
          }).finally(() => {
            this.copyLoading = false
            this.closeCopyDialog()
          })
        } else {
          return false
        }
      })
    }
  },
};
