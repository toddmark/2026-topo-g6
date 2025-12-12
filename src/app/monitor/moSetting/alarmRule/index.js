import alarmRuleService from '@/api/monitor/alarmRuleService.js';
import ResourceCountTree from '@/app/components/resource/countTree/index.vue';
import AlarmLabel from '@/app/components/alarm/label';
import AlarmLevelDialog from "@/app/components/alarm/levelDialog/index.vue";
import { getAlarmLevelDialogCfg } from "@/app/components/alarm/levelDialog/utils/config";
import {debounce} from "lodash";
import { getTableConfig } from "./utils/config";
import CopyRuleDialog from "./components/copyRuleDialog/index.vue";

export default {
  name: 'alarmRule',
  components: {
    ResourceCountTree,
    AlarmLabel,
    CopyRuleDialog,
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
      copyForm: {
        id: null,
        label: '',
        resourceClass: ''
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
    async batchEnable() {
      const selection = this.$refs.table.getSelection();

      if (selection.length == 0) {
        return this.$message({
          message: "请至少选择一条记录，再批量启用",
          type: "warning",
        });
      }

      // 判断是否存在启用状态的数据，如果存在提示需要选择禁用状态的数据
      const isSelectAlreadyEnable = selection.some((item) => item.enable == 1);

      if (isSelectAlreadyEnable) {
        return this.$message({
          message: "请至少选择停用状态的记录，再批量启用",
          type: "warning",
        });
      }

      const { action } = await this.$commonHiteConfirm({
        text: "确认启用吗?",
      });

      if (action === "cancel") return;

      this.enDisableAlarmRule({ rows: selection, enable: true });
    },
    async batchDisable() {
      const selection = this.$refs.table.getSelection();

      if (selection.length == 0) {
        return this.$message({
          message: "请至少选择一条记录，再批量停用",
          type: "warning",
        });
      }

      // 判断是否存在停用状态的数据，如果存在提示需要选择禁用状态的数据
      const isSelectAlreadyDisable = selection.some((item) => item.enable == 0);

      if (isSelectAlreadyDisable) {
        return this.$message({
          message: "请至少选择启用状态的记录，再批量停用",
          type: "warning",
        });
      }

      const { action } = await this.$commonHiteConfirm({
        text: "确认停用吗?",
      });

      if (action === "cancel") return;

      this.enDisableAlarmRule({ rows: selection, enable: false });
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
    enDisableAlarmRule(args = {}) {
      const { rows, enable } = args;
      const title = enable ? "启用" : "停用";
      const ids = rows.map(row => row.id);
      const reqData = { enable, ids };

      alarmRuleService.enDisableAlarmRule(reqData).then(res => {
        if(res.status === 200) {
          this.$message({
            message: `${title}成功`,
            type: 'success'
          });
          this.$refs.table.reloadData();
        } else {
          this.$errorTip(`${title}失败：` + res.message);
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
  },
};
