import orgService from '@/api/systemSetting/org/orgService';
import cacheService from '@/api/cacheService';
import personService from '@/api/systemSetting/person/personService.js';
import { markNodeLevel } from "@/utils/tree";
import imgSetting from '@/app/components/imgSetting'
import { cloneDeep } from "lodash";
import UploadExcel from "@/components/element-admin/UploadExcel/index.vue";
import ImportDialog from "./components/importDialog/index.vue";
import {getImportDialogConfig,filterColumns, filterLabel2Key, label2KeyForImport} from "./utils/config";
import {getArray} from "@/utils";
import {formatImportList} from "./utils/format";
import {exportDepartments} from "./utils/request";
import MessageBox from "@/components/packages/message-box";


export default {
    name: "org",
    components: {
      UploadExcel,
      ImportDialog,
      imgSetting,
    },
    watch: {
      filterText(val) {
        this.$refs.tree.filter(val);
      },
    },
    computed: {
    },
    created() {
      this.init().then(() => {
        this.$nextTick(() => {
          this.$watchPropsChange(['form', 'treeData'] )
        })
      });
    },
    data(){
      return {
        filterText: '',
        treeData: [],
        copyTreeData: null,
        defaultProps: {
          children: 'children',
          label: 'name'
        },
        form: {
          category: '',
          description: '',
          name: '',
          userId: -1,
          userName: '',
          id: '',
          parentId: '',
          systemName: '',
          systemTitle: '',
          systemLogo: '',
          systemFavicon: '',
          systemAuthorization: '',
        },
        copyForm: null,
        seq: 1,
        edite: false,
        visible: false,
        toAdd: false,
        currId: null,
        rules: {
          name: [
            { required: true, message: '不能为空', trigger: 'blur' }
          ],
          category: [
            { required: true, message: '不能为空', trigger: 'change' }
          ],
        },
        dialogPersonVisible: false,
        tableConfig: {
          selectMode: "single",
          columns:[
            { name: "name", label: "姓名", width:120},
            { name: "gender", label: "性别", type:"enum", enum: "system_sex", width:100},
            { name: "departmentId", label: "部门", type: 'template', search: false, width:100},
            { name: "accountName", label: "账户", width:120},
            { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
            { name: "updatedTime", label: "更新时间", type: Date, width:180, widthFixed: true}
          ],
          sort: { column: 'updatedTime',order: 'desc'},
        },
        page: [],
        selectedPerson: null,
        hasNewOrg: false,
        hasDelOrg: false,
        exportResourceLoading: false,
        importBtnLoading: false,
        importDialogConfig: getImportDialogConfig(),
      }

    },
    methods: {
      init() {
        return new Promise((resolve, reject) => {
          orgService.queryOrgTree().then(res => {
            if(res.status === 200) {
              this.treeData = markNodeLevel({ root: res.data });
              if(this.treeData && this.treeData.length > 0) {
                this.currId = this.treeData[0].id
                orgService.queryOrgInfo(this.currId).then(res => {
                  if(res.status === 200) {
                    this.form = JSON.parse(JSON.stringify(this.searchNodeData(this.treeData, this.currId)))
                    this.form.category = res.data.category
                    this.form.description = res.data.description
                    this.form.name = res.data.name
                    this.form.userId = res.data.userId
                    this.form.userName = res.data.userName
                    this.form.id = res.data.id
                    this.form.parentId = res.data.parentId
                    resolve()
                  } else {
                    reject()
                    // this.$message.error(res.message);
                    this.$errorTip(res.message)
                  }
                })
                this.$nextTick(() => {
                  this.$refs.tree.setCurrentKey(this.currId);
                })
              }
            } else {
              // this.$message.error(res.message);
              this.$errorTip(res.message)
            }
          })
          const permissions = this.$store.getters.permissions
          if(permissions.includes('sso:department:save')) {
            this.visible = true
          }
        })
      },
      getPersonList(config) {
        personService.queryPersonList(config).then(res => {
          if(res.status == 200){
            this.page = res.data.rows
            this.tableConfig.total = res.data.total
          }else{
            // this.$message.error(res.message);
            this.$errorTip(res.message)
          }
        })
      },
      canEditor() {
        this.edite = true
        this.copyForm = cloneDeep(this.form);
        this.copyTreeData = cloneDeep(this.treeData);
      },
      exitEditing() {
        if(this.unsave) {
          this.$hiteConfirm('有数据未保存，要返回吗?', '提示', {
            confirmButtonText: '继续',
            cancelButtonText: '取消',
            type: 'warning'
          }).then(() => {
            this.edite = false;
            this.hasNewOrg = false;
            this.hasDelOrg = false;
            this.form = this.copyForm;
            this.$nextTick(() => {
              this.unsave = false;
            });
            this.copyForm = null;
            this.treeData = this.copyTreeData;
            this.copyTreeData = null;
            this.$nextTick(() => {
              this.$refs.tree.setCurrentKey(this.currId);
            })
          }).catch(() => {
            this.$message({
              type: 'info',
              message: '已取消操作'
            })
          })
        } else {
          this.edite = false;
          this.hasNewOrg = false;
          this.hasDelOrg = false;
          this.form = this.copyForm;
          this.$nextTick(() => {
            this.unsave = false;
          });
          this.copyForm = null;
          this.treeData = this.copyTreeData;
          this.copyTreeData = null;
          this.$nextTick(() => {
            this.$refs.tree.setCurrentKey(this.currId);
          })
        }
      },
      refreshOrgTree() {
        this.getData().then(() => {
          if(this.toAdd || (typeof this.currId === 'string' && this.currId.startsWith('SEQ_'))) {
            this.init().then(() => {
              this.unsave = false
              this.hasNewOrg = false
              this.hasDelOrg = false
            })
          } else if(this.currId != null) {
            orgService.queryOrgInfo(this.currId).then(res => {
              if(res.status === 200) {
                this.searchNodeData(this.treeData, this.currId)
                this.form.category = res.data.category
                this.form.description = res.data.description
                this.form.name = res.data.name
                this.form.userId = res.data.userId
                this.form.userName = res.data.userName
                this.form.id = res.data.id
                this.form.parentId = res.data.parentId
                this.$nextTick(() => {
                  this.$refs.tree.setCurrentKey(this.currId);
                  this.unsave = false
                  this.hasNewOrg = false
                  this.hasDelOrg = false
                })
              } else {
                // this.$message.error(res.message);
                this.$errorTip(res.message)
              }
            })
          }
        })

        // 更新store中的部门信息
        cacheService.loadOrganization();
      },
      getData() {
        return orgService.queryOrgTree().then(res => {
          if(res.status === 200) {
            this.treeData = markNodeLevel({ root: res.data });
          } else {
            // this.$message.error(res.message);
            this.$errorTip(res.message)
          }
        })
      },
      getOrgInfo(data) {
        if(this.unsave) {
          this.$hiteConfirm('有数据未保存，要继续吗?', '提示', {
            confirmButtonText: '继续',
            cancelButtonText: '取消',
            type: 'warning'
          }).then(() => {
            this.toAdd = false
            this.currId = data.id
            if(typeof this.currId !== 'string' || !this.currId.startsWith('SEQ_')) {
              orgService.queryOrgInfo(this.currId).then(res => {
                if(res.status === 200) {
                  this.form = JSON.parse(JSON.stringify(this.searchNodeData(this.treeData, this.currId)))
                  this.form.category = res.data.category
                  this.form.description = res.data.description
                  this.form.name = res.data.name
                  this.form.userId = res.data.userId
                  this.form.userName = res.data.userName
                  this.form.id = res.data.id
                  this.form.parentId = res.data.parentId
                  this.$nextTick(() => {
                    this.unsave = false
                  })
                } else {
                  // this.$message.error(res.message);
                  this.$errorTip(res.message)
                }
              })
            } else {
              this.toAdd = true
              this.form = JSON.parse(JSON.stringify(data))
              this.$nextTick(() => {
                this.unsave = false
              })
            }
          }).catch(() => {
            this.$message({
              type: 'info',
              message: '已取消操作'
            })
            this.$nextTick(() => {
              this.$refs.resourceTree.setCurrentKey(this.nodeId);
            })
          })
        } else {
          this.toAdd = false
          this.currId = data.id
          if(typeof this.currId !== 'string' || !this.currId.startsWith('SEQ_')) {
            orgService.queryOrgInfo(this.currId).then(res => {
              if(res.status === 200) {
                this.form = JSON.parse(JSON.stringify(this.searchNodeData(this.treeData, this.currId)))
                this.form.category = res.data.category
                this.form.description = res.data.description
                this.form.name = res.data.name
                this.form.userId = res.data.userId
                this.form.userName = res.data.userName
                this.form.id = res.data.id
                this.form.parentId = res.data.parentId
                this.$nextTick(() => {
                  this.unsave = false
                })
              } else {
                // this.$message.error(res.message);
                this.$errorTip(res.message)
              }
            })
          } else {
            this.toAdd = true
            this.form = JSON.parse(JSON.stringify(data))
            this.$nextTick(() => {
              this.unsave = false
            })
          }
        }
      },
      newOrg(e, data) {
        e.cancelBubble = true
        this.toAdd = true
        if(!data.children) {
          data.children = []
        }
        this.$refs.tree.setCurrentKey()
        this.form = {
          name: '未命名组织' + this.seq++,
          parentId: data.id,
          category: '1',
          description: '',
          userId: null,
          userName: '',
          children: [],
          id: 'SEQ_'+this.seq
        }
        data.children.push(this.form)
        this.currId = this.form.id
        this.hasNewOrg = true
        this.$nextTick(() => {
          this.$refs.tree.setCurrentKey(this.form.id)
          this.unsave = false
        })
      },
      delFlagIds(datas) {
        for(let i = 0; i < datas.length; i++) {
          const data = datas[i]
          if(typeof data.id == 'string' && data.id.startsWith('SEQ_')) {
            data.id = null
          }
          if(typeof data.parentId == 'string' && data.parentId.startsWith('SEQ_')) {
            data.parentId = null
          }
          if(data.children && data.children.length > 0) {
            this.delFlagIds(data.children)
          }
        }
      },
      searchNodeData(datas, id) {
        for(let i = 0; i < datas.length; i++) {
          const data = datas[i]
          if(data.id === id) {
            return data
          }else if(data.children && data.children.length > 0) {
            const ret = this.searchNodeData(data.children, id)
            if(ret) {
              return ret
            }
          }
        }
      },
      saveOrgTree() {
        if(!this.unsave && !this.hasNewOrg && !this.hasDelOrg) return;
        this.$refs.form.validate(async (valid) => {
          if (valid) {
            // 根节点校验平台信息
            if (this.form.parentId == null) {
              this.form.systemName = this.form.systemName.trim();
              const { systemName, systemTitle, systemLogo, systemFavicon } = this.form;
              const ifHasSystemInfo = systemName.length || systemLogo;

              if (!ifHasSystemInfo) {
                return this.$message.error("请填写系统名称或配置系统LOGO");
              }

              const ifHasBrowserInfo = systemTitle.trim().length || systemFavicon;

              if (!ifHasBrowserInfo) {
                return this.$message.error("请填写浏览器名称或配置浏览器LOGO");
              }
            }

            if(this.treeData.length === 0 && this.form) {
              this.toAdd = true
              this.treeData.push(this.form)
            } else if(this.treeData.length > 0 && this.form) {
              let nodeData = this.searchNodeData(this.treeData, this.currId)
              nodeData.category = this.form.category
              nodeData.description = this.form.description
              nodeData.name = this.form.name
              nodeData.userId = this.form.userId
              nodeData.userName = this.form.userName
              nodeData.id = this.form.id
              nodeData.parentId = this.form.parentId
              // 根节点添加平台信息
              if (this.form.parentId == null) {
                nodeData.systemName = this.form.systemName
                nodeData.systemTitle = this.form.systemTitle
                nodeData.systemLogo = this.form.systemLogo
                nodeData.systemFavicon = this.form.systemFavicon
                nodeData.systemAuthorization = this.form.systemAuthorization
                nodeData.loginName = this.form.loginName
              }
            }
            const newTreeData = JSON.parse(JSON.stringify(this.treeData))
            this.delFlagIds(newTreeData)
            orgService.saveOrgTree(newTreeData).then(res => {
              if(res.status === 200) {
                this.$message({
                  message: '保存成功',
                  type: 'success'
                });
                this.toAdd = false
                this.edite = false
                this.$store.dispatch('app/getSystemInfo');
              } else {
                // this.$message.error(res.message);
                this.$errorTip(res.message)
              }
            })
          } else {
            return false;
          }
        })
      },
      delOrg(e, node, data) {
        e.cancelBubble = true
        if(typeof data.id == 'string' && data.id.startsWith('SEQ_')) {
          if(node.level == 1 && this.treeData.length === 1) {
            this.$message({
              message: '根节点至少要有一个',
              type: 'warning'
            });
            return
          }
          this.$refs.tree.remove(data)
          if(this.currId === data.id) {
            this.form = JSON.parse(JSON.stringify(this.treeData[0]))
            this.currId = this.treeData[0].id
            this.$nextTick(() => {
              this.$refs.tree.setCurrentKey(this.currId);
            })
          }
          this.$nextTick(() => {
            this.unsave = false
          })
        } else {
          if(node.level == 1 && this.treeData.length === 1) {
            this.$message({
              message: '根节点至少要有一个',
              type: 'warning'
            });
            return
          }
          this.$hiteConfirm('确认删除吗?', '提示', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }).then(() => {
            this.$refs.tree.remove(data)
            this.hasDelOrg = true
            if(this.currId === data.id) {
              this.form = JSON.parse(JSON.stringify(this.treeData[0]))
              this.currId = this.treeData[0].id
              this.$nextTick(() => {
                this.$refs.tree.setCurrentKey(this.currId);
              })
            }
            this.$nextTick(() => {
              this.unsave = false
            })
          }).catch(() => {
            this.$message({
              type: 'info',
              message: '已取消操作'
            })
          })
        }
      },
      renderContent(h, { node, data, store }) {
        // 一级系统内置的节点，不能删除
        const isDeletable = data.level !== 1 || data.flag !== "0";

        return (
          <span class="custom-tree-node">
            <hite-tooltip content={node.label}>
              <div class="label-icon">
                <span>{node.label}</span>
              </div>
            </hite-tooltip>
            {
              this.edite && (
                <span class="node-btns">
                  { this.$hasPermission('sso:department:save') && <svg-icon icon-class="add" title="新建" style="width: 28px;height: 32px;padding: 4px 2px;" class-name="add" on-click={(e) => this.newOrg(e, data)} />}
                  { isDeletable && this.$hasPermission('sso:department:save') && <svg-icon icon-class="delete" style="width: 28px;height: 32px;padding: 8px 6px;" class-name="delete" on-click={(e) => this.delOrg(e, node, data)} />}
                </span>
              )
            }
          </span>
        );
      },
      openPersonDialog() {
        this.dialogPersonVisible = true
      },
      confirmAccount() {
        this.selectedPerson = this.$refs.table.getSelection()
        if (this.selectedPerson == null) {
          this.$message({
            message: '请选择人员',
            type: 'warning'
          });
          return
        }
        this.form.userId = this.selectedPerson.id
        this.form.userName = this.selectedPerson.name
        this.dialogPersonVisible = false
        // this.$refs.table.setCurrentRow()
      },
      allowDrag(dropNode) {
        // 根目录不允许拖拽
        if(dropNode.data &&  dropNode.data.parentId == null) {
          return false
        }
        return true
      },
      allowDrop(draggingNode, dropNode, type) {
        // 非根节点不能拖拽到根节点位置
        if((dropNode.data &&  dropNode.data.parentId == null) && (draggingNode.data && draggingNode.data.parentId != null)) {
          return false
        }
        return true
      },
      async importSuccess(data) {
        this.importBtnLoading = true;

        const label2Key = filterLabel2Key({
          header: data.header,
          label2Key: label2KeyForImport,
        })
        const results = getArray(data.results);
        console.log(results)
        const { formatedList } = formatImportList({
          list: results,
          label2Key,
        });
        console.log(formatedList)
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

        const { success, message } = await exportDepartments();

        if (success) {
          this.$success("导出成功");
        } else {
          this.$errorTip("导出失败：" + message);
        }

        this.exportResourceLoading = false;
      },
      $importResult(msgs) {
        const h = this.$createElement;
        MessageBox({
          title: "导入结果",
          message: h("p", { class: "message-section" }, [
            h("i", {
              class: "iconfont",
              style: "color: #147BF4; font-size: 24px;",
              domProps: { innerHTML: "&#xe696;" },
            }),
            h(
              "div",
              {
                style:
                  "color: var(--basic-font-color); font-size: 14px; font-weight: 400; margin-left: 10px;",
              },
              msgs.map((msg) => {
                return h("div", {}, msg);
              })
            ),
          ]),
          dangerouslyUseHTMLString: true,
          customClass: "hite-error-box",
          dialogClass: "import-result-dialog_visitKey",
          showCancelButton: false,
          confirmButtonText: "确定",
          width: "550px",
          top: "8vh",
        }).catch((res) => {
          console.info("msg cancel", res);
        });
      },
    },
  };
