import trapSettingService from '@/api/monitor/trapSettingService.js';
import filterUtils from "@/utils/filterUtils";
import {getArray} from "@/utils/index";
import { getArchiveList, downloadArchive } from "./utils/request";
import { getSltTbDlgCfg } from "./utils/config";

export default {
  name: 'trap',
  components: {},
  data() {
    return {
      tableConfig: {
        selectMode: "multi",
        columns: [
          {name: "label", label: "主题", type: "router", width: 220, router: {name: "trapDetail", params: "id"}},
          {
            name: "manageIp",
            label: "管理IP",
            type: "template",
            width: 150,
            dataType:"IP",
            widthFixed: true,
          },
          {name: "resourceLabel", label: "资源名称", type: "meta", width: 120, widthFixed: true},
          {name: "collectTime", label: "接收时间", type: Date, width: 180, widthFixed: true},
        ],
        operation: {
          width: 60,
          actions: [
            {name: "del", label: "删除", icon: "delete", permission: "monitor:trap:del", act: this.delTrap}
          ]
        },
        sort: {column: 'id', order: 'desc'},
      },
      page: [],
      multipleSelection: [],
      dialogSettingTrapVisible: false,
      settingTrapForm: {
        trap_validity: 31
      },
      settingTrapFormLoading: false,
      settingTrapRules: {
        trap_validity: { required: true, message: "不能为空", trigger: "change" },
      },
      sltTbDlgCfg: getSltTbDlgCfg(),
    }
  },
  methods: {
    queryTrapList(config) {
      if (!config) {
        config = {filters: []}
      }
      trapSettingService.queryTrapList(config).then(res => {
        if (res.status == 200) {
          this.page = res.data.rows
          if(this.config.resourceClass == null || this.config.resourceClass == '') {
            this.otherTableConfig.total = res.data.total
          } else {
            this.tableConfig.total = res.data.total
          }
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    delTrap(row) {
      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        trapSettingService.deleteTrap([row.id]).then(res => {
          if (res.status === 200) {
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData();
          } else {
            // this.$message({
            //   message: '删除失败:'+res.message,
            //   type: 'error'
            // });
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
    batchDelTrap() {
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
        trapSettingService.deleteTrap(this.multipleSelection).then(res => {
          if (res.status === 200) {
            this.$deleteInfo(res.data);

            const selectionLength = selection.length;
            const pageLength = this.page.length;
            const ifDeleteAllInCurrentPage = selectionLength === pageLength;
            if(this.config.resourceClass == null || this.config.resourceClass == '') {
              const ifNotFirstPage = this.otherTableConfig.pageNum > 1;
              const totalPage = Math.ceil(this.otherTableConfig.total / this.otherTableConfig.pageSize);
              const ifLastPage = this.otherTableConfig.pageNum === totalPage;

              if (ifDeleteAllInCurrentPage && ifLastPage && ifNotFirstPage) {
                this.otherTableConfig.pageNum--;
              }
            } else {
              const ifNotFirstPage = this.tableConfig.pageNum > 1;
              const totalPage = Math.ceil(this.tableConfig.total / this.tableConfig.pageSize);
              const ifLastPage = this.tableConfig.pageNum === totalPage;

              if (ifDeleteAllInCurrentPage && ifLastPage && ifNotFirstPage) {
                this.tableConfig.pageNum--;
              }
            }

            this.$refs.table.reloadData();
          } else {
            // this.$message({
            //   message: '删除失败:'+res.message,
            //   type: 'error'
            // });
            this.$errorTip("删除失败:" + res.message);
          }
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      })
    },
    refreshData() {
      this.refreshTree()
      this.$refs.table.reloadData();
    },
    settingTrap() {
      this.settingTrapFormLoading = true
      this.dialogSettingTrapVisible = true
      trapSettingService.getSetting().then(res => {
        if (res.status == 200) {
          this.settingTrapFormLoading = false
          if(res.data.trap_validity == null) {
            this.settingTrapForm.trap_validity = 31
          } else {
            this.settingTrapForm.trap_validity = res.data.trap_validity
          }
        } else {
          this.$errorTip(res.message)
        }
      })
    },
    closeSettingTrapDialog() {
      this.dialogSettingTrapVisible = false
      this.settingTrapForm.trap_validity = 31
    },
    confirmSettingTrap() {
      trapSettingService.updateSetting(this.settingTrapForm).then(res => {
        if (res.status === 200) {
          this.$message({
            message: "保存成功",
            type: 'success'
          });
          this.closeSettingTrapDialog()
        } else {
          this.$errorTip("保存失败:" + res.message);
        }
      })
    },
    async toResourceView(row) {
      const formName = this.__getMetaForm(row.resourceClass, "RESOURCE", "config");

      const { resourceStatus, res } = await this.$isResourceDeleted({
        form: formName,
        id: row.resourceId,
      });

      if (resourceStatus === "exist") {
        this.$toPage({name: 'resourceView', params:{meta: row.resourceClass, template: 'resource', id: row.resourceId}});
      } else if (resourceStatus === "deleted") {
        this.$message.warning("该资源已删除");
      } else if (resourceStatus === "requestFailed") {
        this.$error("读取资源失败", res);
      }
    },
    async openSltTbDlg() {
      this.sltTbDlgCfg.visible = true;

      this.sltTbDlgCfg.loading = true;
      const { success, data, message } = await getArchiveList();
      this.sltTbDlgCfg.loading = false;

      if (!success) {
        this.sltTbDlgCfg.visible = false;
        this.$errorTip(message);
        return;
      }

      this.sltTbDlgCfg.page = data;
    },
    closeSltTbDlg() {
      this.sltTbDlgCfg = getSltTbDlgCfg();
    },
    async confirmSltTbDlg(data = {}) {
      const { selection } = data;

      selection.forEach((item) => {
        // 去除文件名中的后缀
        let { fileName } = item;

        const index = fileName.lastIndexOf(".");
        if (index > 0) {
          fileName = fileName.slice(0, index);
        }

        trapSettingService.downloadArchive({ fileName });
      });

      this.closeSltTbDlg();
      this.$message.success("下载操作成功");
    },
  },
};
