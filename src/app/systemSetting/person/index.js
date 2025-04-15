import personService from '@/api/systemSetting/person/personService.js';
import OrgTree from '@/app/components/orgTree'
import UploadExcel from "@/components/element-admin/UploadExcel/index.vue";
import ImportDialog from "@/app/systemSetting/person/components/importDialog";
import {
  getImportDialogConfig,
  label2KeyForImport,
  filterLabel2Key,
  filterColumns,
} from "./utils/config";
import {getArray} from "@/utils";
import {exportPersons,getPersonsMap} from "@/app/systemSetting/person/utils/request";
import {formatImportList} from "@/app/resource/db/utils/format";
export default {
  name: 'person',
    components: {
        UploadExcel,ImportDialog,
      OrgTree
    },
    computed: {
      nodeId() {
        return this.config.departmentId && this.config.departmentId.length > 0? this.config.departmentId[0]: null
      }
    },
    activated() {
    },
    created() {
      // this.init();
    },
    data(){
      return {
        tableData: [],
        config: {
          departmentId: null,
        },
        rightId: null,
        multipleSelection: [],
        tableConfig: {
          selectMode: "multi",
          refresh: {
            topics: "user_change"
          },
          columns:[
            { name: "name", label: "姓名", width:120, type:"router", router: {name: "personDetail", params: "id"}},
            { name: "gender", label: "性别", type:"enum", enum: "system_sex", width:80},
            { name: "departmentId", label: "部门", type: 'template', search: false, width:150},
            { name: "accountName", label: "账户", width:120, type:"router", search: false, sortable: false, router: {name: "accountInfo", params: {paramKey:"id", key:"accountId"}}},
            { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
            { name: "updatedTime", label: "更新时间", type: Date, width:180, widthFixed: true}],
          operation:{
            actions: [
              {name: "edit", label: "编辑", icon: "edit", permission: "sso:user:edit", act: this.personEdit},
              {name: "del", label: "删除", icon: "delete", permission: "sso:user:del", act: this.delPerson, validate: (row, index) => {
                return row.flag == "1" && row.accountId !== this.$store.getters.userInfo.id;
              }}
            ]
          },
          sort: { column: 'updatedTime',order: 'desc'},
        },
        page: [],
        currentSearchModel: {},
        exportResourceLoading: false,
        importBtnLoading: false,
        importDialogConfig: getImportDialogConfig(),
      }

    },
    methods: {
      getOrgPersons(data) {
        this.config.departmentId = [data.id]
        this.tableConfig.pageNum = 1
        this.$refs.table.reloadData();
      },
      getPersonList(config) {
        if(!config) {
          config = {filters: []}
        }
        config = {...this.config, ...config}
        this.currentSearchModel = JSON.parse(JSON.stringify(config));
        personService.queryPersonList(config).then(res => {
          if(res.status == 200) {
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
          name: 'personDetail',
          params: {
            id
          }
        })
      },
      addPerson() {
        this.$toPage({
          name: 'personAdd',
          params: {
            departmentId: this.config.departmentId && this.config.departmentId.length > 0? this.config.departmentId[0]: -1
          }
        });
      },
      batchDelPerson() {
        let selection = this.$refs.table.getSelection();
        if(selection.length == 0) {
          this.$message({
            message: '请至少选择一条记录，再批量删除',
            type: 'warning'
          });
          return
        }
        selection = selection.filter(sel => sel.accountId !== this.$store.getters.userInfo.id)
        if(selection.length === 0) {
          this.$message({
            message: '没有非登录人账户人员，不能进行删除',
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
          personService.deletePersons(this.multipleSelection).then(res => {
            if(res.status === 200) {
              // this.$message({
              //   message: '删除成功',
              //   type: 'success'
              // });
              this.$deleteInfo(res.data);
              this.$refs.orgTree.reload()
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
      personEdit({id}) {
        this.$toPage({
          name: 'personEdit',
          params: {
            id
          }
        })
      },
      delPerson({id}) {
        this.$hiteConfirm('确认删除吗?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          personService.deletePersons([id]).then(res => {
            if(res.status === 200) {
              // this.$message({
              //   message: '删除成功',
              //   type: 'success'
              // });
              this.$deleteInfo(res.data);
              this.$refs.orgTree.reload()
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
      async importSuccess(data) {
        this.importBtnLoading = true;

        const label2Key = filterLabel2Key({
          header: data.header,
          label2Key: label2KeyForImport,
        })
        const results = getArray(data.results);
        const { success: personSuccess, personsMap, personMessage } = await getPersonsMap();

        if (!personSuccess) {
          this.$errorTip(`获取账户信息失败：${personMessage}`);
          this.importBtnLoading = false;
          return;
        }

        const { formatedList } = formatImportList({
          list: results,
          label2Key,
          personsMap,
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

        const { success, message } = await exportPersons({
          config: this.currentSearchModel,
        });

        if (success) {
          this.$success("导出成功");
        } else {
          this.$errorTip("导出失败：" + message);
        }

        this.exportResourceLoading = false;
      },
      freshOrgTree() {
        this.$refs.orgTree.reload()
      }
    },
  };
