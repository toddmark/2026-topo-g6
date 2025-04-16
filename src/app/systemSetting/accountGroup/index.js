import accountGroupService from "@/api/systemSetting/accountGroup/accountGroupService";
import UploadExcel from "@/components/element-admin/UploadExcel/index.vue";
import ImportDialog from "./components/importDialog/index.vue";
import {
  filterColumns,
  filterLabel2Key,
  getImportDialogConfig,
  label2KeyForImport
} from "@/app/systemSetting/accountGroup/utils/config";
import {getArray} from "@/utils";
import {formatImportList} from "@/app/systemSetting/accountGroup/utils/format";
import {exportGroups,getGroupsMap} from "@/app/systemSetting/accountGroup/utils/request";
export default {
  name: 'accountGroup',
    components: {UploadExcel,ImportDialog},
  data() {
    return {
      multipleSelection: [],
      tableConfig: {
        selectMode: "multi",
        refresh: {
          topics: "account_group_change"
        },
        columns: [{ name: "name", label: "账户组", width: 100, type: "router", router: { name: "accountGroupInfo", params: "id" } },
        { name: "description", label: "描述", width: 120, sortable: false },
        { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
        { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true }],
        operation: {
          actions: [{ name: "edit", label: "编辑", icon: "edit", permission: "sso:group:edit", act: this.accountGroupEdit }
            , {
            name: "del", label: "删除", icon: "delete", permission: "sso:group:del", act: this.accountGroupDel, validate: (row, index) => {
              return row.flag == "1";
            }
          }],
          width: 100
        },
        sort: { column: 'updatedTime', order: 'desc' },
      },
      page: [],
      currentSearchModel: {},
      exportResourceLoading: false,
      importBtnLoading: false,
      importDialogConfig: getImportDialogConfig(),
    };
  },
  created() {
  },
  methods: {
    loadPage(config) {
      this.currentSearchModel = JSON.parse(JSON.stringify(config));
      accountGroupService.queryAccountGroup(config).then(res => {
        if (res.status == 200) {
          this.page = res.data.rows
          this.tableConfig.total = res.data.total;
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    accountGroupDel(row) {
      if (row.flag == '0') {
        this.$message({
          message: '账户是系统账户，不能删除',
          type: 'warning'
        });
        return
      }
      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        accountGroupService.deleteAccountGroup([row.id]).then(res => {
          if (res.status === 200) {
            // this.$message({
            //   message: '删除成功',
            //   type: 'success'
            // });
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData();
          } else {
            // this.$message({
            //   message: '删除失败:' + res.message,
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
    accountGroupDelAll() {
      let selection = this.$refs.table.getSelection();
      if (selection.length == 0) {
        this.$message({
          message: '请至少选择一条记录，再批量删除',
          type: 'warning'
        });
        return
      }
      selection = selection.filter(sel => sel.flag == "1")
      if (selection.length === 0) {
        this.$message({
          message: '没有自定义账户组，不能进行删除',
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
        accountGroupService.deleteAccountGroup(this.multipleSelection).then(res => {
          if (res.status === 200) {
            // this.$message({
            //   message: '删除成功',
            //   type: 'success'
            // });
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData();
          } else {
            // this.$message({
            //   message: '删除失败:' + res.message,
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
    accountGroupAdd() {
      return this.$toPage("accountGroupAdd");
    },
    accountGroupEdit(row) {
      return this.$toPage({
        name: "accountGroupEdit",
        params: {
          id: row["id"],
        },
      });
    },
    async importSuccess(data) {
      this.importBtnLoading = true;

      const label2Key = filterLabel2Key({
        header: data.header,
        label2Key: label2KeyForImport,
      })
      const results = getArray(data.results);
      const { success: groupSuccess, groupsMap, groupMessage } = await getGroupsMap();

      if (!groupSuccess) {
        this.$errorTip(`获取账户信息失败：${groupMessage}`);
        this.importBtnLoading = false;
        return;
      }

      const { formatedList } = formatImportList({
        list: results,
        label2Key,
        groupsMap,
      });

      this.importDialogConfig.tableConfig.columns = filterColumns({
        columns: this.importDialogConfig.tableConfig.columns,
        label2Key,
      });

      this.importDialogConfig.list = formatedList;
      this.importDialogConfig.visible = true;

      this.importBtnLoading = false;
    },
    closeImportDialog() {
      this.importDialogConfig = getImportDialogConfig();
    },
    async exportResource() {
      console.log("1111111")
      console.log(this.currentSearchModel)
      this.exportResourceLoading = true;

      const { success, message } = await exportGroups({
        config: this.currentSearchModel,
      });

      if (success) {
        this.$success("导出成功");
      } else {
        this.$errorTip("导出失败：" + message);
      }

      this.exportResourceLoading = false;
    },
  },
};
