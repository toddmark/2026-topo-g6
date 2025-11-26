import roleService from "@/api/systemSetting/role/roleService";
import UploadExcel from "@/components/element-admin/UploadExcel/index.vue";
import ImportDialog from "./components/importDialog/index.vue";
import ResourcePicker from "./components/resourcePicker/index.vue";
import {
  getImportDialogConfig,
  label2KeyForImport,
  filterLabel2Key,
  filterColumns,
} from "./utils/config";
import {getArray} from "@/utils";
import {formatImportList} from "@/app/systemSetting/role/utils/format";
import {exportRoles, getRolesMap} from "@/app/systemSetting/role/utils/request";
import resourceService from "@/api/cmdb/resourceService";
export default {
  name: 'role',
  components: {UploadExcel, ImportDialog, ResourcePicker},
  data() {
    return {
      multipleSelection: [],
      tableConfig: {
        selectMode: "multi",
        refresh: {
          topics: "role_change",
        },
        columns: [
          {
            name: "label",
            label: "角色",
            width: 20,
            type: "router",
            router: { name: "roleInfo", params: "id" },
          },
          { name: "description", label: "描述", width: 20, sortable: false },
          {
            name: "flag",
            label: "标记",
            type: "enum",
            enum: "system_flag",
            width: 80,
            widthFixed: true,
          },
          {
            name: "type",
            label: "权限模板",
            type: "template",
            width: 120,
            widthFixed: true,
            options: [
              { label: "自定义", value: "custom" },
              { label: "网段限定", value: "ipRange" },
              { label: "资源限定", value: "resource" },
            ],
          },
          {
            name: "updatedTime",
            label: "更新时间",
            type: Date,
            width: 180,
            widthFixed: true,
          },
        ],
        operation: {
          actions: [
            {
              name: "edit",
              label: "编辑",
              icon: "edit",
              permission: "sso:role:edit",
              act: this.roleEdit,
              validate: (row, index) => {
                return row.flag == "1";
              },
            },
            {
              name: "del",
              label: "删除",
              icon: "delete",
              permission: "sso:role:del",
              act: this.roleDel,
              validate: (row, index) => {
                return row.flag == "1";
              },
            },
            {
              name: "resourceAdd",
              label: "设置资源",
              icon: "el-icon-setting",
              permission: "sso:role:edit",
              hide: true,
              act: this.openResourceDialog,
              validate: (row, index) => {
                return row.type == "resource";
              },
            }
          ],
          width: 100,
        },
        sort: { column: "updatedTime", order: "desc" },
      },
      page: [],
      currentSearchModel: {},
      exportResourceLoading: false,
      importBtnLoading: false,
      importDialogConfig: getImportDialogConfig(),
      // 添加资源选择对话框的可见性控制属性
      resourceDialogVisible: false,
      selectedResourcePage: [],
      allResourcePage: [],
      resourceIds: [],
      currentRow: null,
    };
  },
  created() {
  },
  methods: {
    loadPage(config) {
      this.currentSearchModel = JSON.parse(JSON.stringify(config));
      roleService.queryRole(config).then(res => {
        if (res.status == 200) {
          this.page = res.data.rows
          this.tableConfig.total = res.data.total;
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    roleDel(row) {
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
        roleService.deleteRole([row.id]).then(res => {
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
    roleDelAll() {
      let selection = this.$refs.table.getSelection();
      if (selection.length == 0) {
        this.$message({
          message: '请至少选择一条记录，再批量删除',
          type: 'warning'
        });
        return
      }
      for (let i = 0; i < selection.length; i++) {
        if (selection[i].flag == "0") {
          this.$message({
            message: '系统账户不能删除',
            type: 'warning'
          });
          return
        }
      }
      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.multipleSelection = selection.map(item => item.id);
        roleService.deleteRole(this.multipleSelection).then(res => {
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
    roleAdd() {
      return this.$toPage("roleAdd");
    },
    roleEdit({ id }) {
      return this.$toPage({
        name: "roleEdit",
        params: {
          id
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
      const { success: roleSuccess, rolesMap, roleMessage } = await getRolesMap();

      if (!roleSuccess) {
        this.$errorTip(`获取账户信息失败：${roleMessage}`);
        this.importBtnLoading = false;
        return;
      }

      const { formatedList } = formatImportList({
        list: results,
        label2Key,
        rolesMap,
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
      this.exportResourceLoading = true;

      const { success, message } = await exportRoles({
        config: this.currentSearchModel,
      });

      if (success) {
        this.$success("导出成功");
      } else {
        this.$errorTip("导出失败：" + message);
      }

      this.exportResourceLoading = false;
    },
    openResourceDialog(row) {
      const roleId = row.id;
      /**
       * 完成根据 roleId 查找角色详情，调用 roleService.queryRoleById 服务
       */
      this.currentRow = row;
      roleService.queryRoleById(roleId).then(response => {
        if (response && response.data) {
          // 将角色详情保存到组件数据中，以便在资源选择对话框中使用
          this.resourceIds = response.data.resourceIds.split(',') || [];
          this.resourceDialogVisible = true;
        }
      }).catch(error => {
        console.error('获取角色详情失败:', error);
        this.$message.error('获取角色详情失败');
      });
    },
    // 添加关闭资源选择对话框的方法
    closeResourceDialog() {
      this.resourceDialogVisible = false;
    },
    // 处理资源选择器页面更新事件
    handleResourcePageUpdate(payload) {
      this.selectedResourcePage = payload.page;
      this.allResourcePage = payload.allPage;
    },
    // 确认资源选择
    confirmResourceSelection() {
      const params = {
        id: this.currentRow.id,
        resourceIds: this.allResourcePage.map(item => item.id).join(','),
      };

      roleService.updateResourceById(params).then(res => {
        this.$message.success(`已更新 ${this.allResourcePage.length} 个资源`);
      })
      this.closeResourceDialog();
    }
  },
};
