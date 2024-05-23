import resourceService from '@/api/cmdb/resourceService.js';
import formService from '@/api/form/formService.js';
import formDataService from "@/api/form/formDataService.js";
import discoveryMixin from "@/app/resource/db/discoveryMixin.js"
import { getArray } from "@/utils/index";

export default {
  props: {},
  mixins:[discoveryMixin],
  components: {
  },
  computed: {
    notAbstract() {
      return this.current.abstraction == "0";
    },
    showExport() {
      if (['network', 'switch'].includes(this.current.name)) {
        return true
      } else if (this.currentNode.level == 2 && ['server', 'webcam', 'plc', 'PhysicalLink'].includes(this.current.name)) {
        return true
      } else if (this.currentNode.level == 3 && this.currentNode.parent && ['switch', 'server', 'webcam', 'plc', 'PhysicalLink'].includes(this.currentNode.parent.data.name)) {
        return true
      }
      return false
    }
  },
  created() {
    this.getWebcamMetas()
  },
  mounted() {
    this.refreshTree();
  },
  data() {
    return {
      filterText: "",
      treeProps: {
        children: 'children', label: (data) => {
          return data.label + " (" + data.count + ")"
        }
      },
      metaTree: null,
      tableLoaded: false,
      current: null,
      currentNode: null,
      formName: "",
      page: [],
      tableConfig: null,
      add: {
        visible: false,
        meta: ""
      },
      isExport: false,
      metaClassForm: {
        metaClass: ''
      },
      metaClassRules: {
        metaClass: [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
      },
      metaClassOptions: [],
      selectedMetaClassList: [],
      dialogUpdateMetaClassVisible: false
    }
  },
  methods: {
    refreshTree() {
      resourceService.tree().then(res => {
        if (res.status == 200) {
          if (res.data != null && res.data.length > 0) {
            this.paintTree(res.data);
            if (this.current == null) {
              this.current = this.metaTree[0];
            }
            this.$nextTick(() => {
              this.$refs.tree.setCurrentKey(this.current.name);
              this.$nextTick(() => {
                this.currentNode = this.$refs.tree.getNode(this.current.name)
              })
            });
          }
        } else {
          this.$errorTip(res.message)
        }
      }).catch(err => {
      })
    },
    paintTree(data) {
      let arr = data[0].children;
      let ps = this.$store.getters.permissions;
      let temp = {};
      for (let p of ps) {
        temp[p] = true;
      }
      this.metaTree = this.walk(arr, temp);
    },
    walk(arr, temp) {
      let res = [];
      if (arr.length > 0) {
        for (let meta of arr) {
          const hasPermission = temp["cmdb:resource:" + meta.name + ":view"] || this.$ifLikeAdministrator();
          if (hasPermission) {
            res.push(meta);
          } else {
            meta.children = this.walk(meta.children, temp);
            if (meta.children.length > 0) {
              res.push(meta);
            }
          }
        }
      }
      return res;
    },
    metaChange(data, node) {
      this.current = data;
      this.currentNode = node
    },
    loadPage(model) {
      if (!this.isExport) {
        formDataService.page(this.formName, model, this.current.name).then(res => {
          if (res.status == 200) {
            this.page = getArray(res.data?.rows);
            this.tableConfig.total = res.data.total;
          } else {
            // this.$message.error("数据读取失败:" + res.message);
            this.$errorTip("数据读取失败:" + res.message);
          }
        }).catch(err => {
          // this.$message.error("数据读取失败:" + err);
          this.$errorTip("数据读取失败:" + err);
        });
      } else {
        this.isExport = false
        const config = {metaClass: this.current.name, ...model}
        resourceService.downloadResource(config)
      }
    },
    addClick() {
      this.$toPage({name: "resourceAdd", params: {meta: this.current.name}, query: {form: this.formName}});
    },
    batchDelete() {
      let selection = this.$refs.table.getSelection();
      if (selection.length === 0) {
        this.$warn("请选择需要删除的资源!");
        return
      }
      this.$hiteConfirm('确认删除选中的资源吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        formDataService.deletes(this.formName, selection).then(res => {
          if (res.status == 200) {
            this.$deleteInfo(res.data);
          } else {
            this.$error("删除失败", res);
          }
        }).catch(err => {
          this.$error("删除失败", err);
        })
      }).catch(() => {
      })
    },
    rowAction(row, index, action) {
      if (action === "discovery") {
        this.openResourceDiscovery(row);
      } else if (action === "edit") {
        this.editAction(row);
      } else if (action === "delete") {
        this.$hiteConfirm('确认删除吗?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.deleteAction(row);
        }).catch(() => {
        })
      }
    },
    editAction(row) {
      this.$toPage({name: "resourceEdit", params: {id: row.id, meta: row.metaClass}});
    },
    deleteAction(row) {
      formDataService.deletes(this.formName, row.id).then(res => {
        if (res.status == 200) {
          this.$success("删除成功");
        } else {
          // this.$message.error("删除失败:" + res.message);
          this.$errorTip("删除失败:" + res.message);
        }
      }).catch(err => {
        // this.$message.error("删除失败:" + err);
        this.$errorTip("删除失败:" + err);
      })
    },
    exportResource() {
      this.isExport = true
      this.$refs.table.reloadData()
      this.$nextTick(() => {
        this.isExport = false
      })
    },
    getWebcamMetas() {
      const metas = this.__getMetaClass('webcam')
      this.metaClassOptions = []
      if(metas && metas.children && metas.children.length > 0) {
        this.metaClassOptions = metas.children.map(child => ({ label: child.label, value: child.name }))
      }
    },
    openUpdateMetaClass() {
      let selection = this.$refs.table.getSelection();
      if (selection.length === 0) {
        this.$message({
          message: '请至少选择一条记录，再批量修改类型',
          type: 'warning'
        });
        return;
      }
      this.selectedMetaClassList = selection
      this.dialogUpdateMetaClassVisible = true
    },
    updateMetaClass(row) {
      this.selectedMetaClassList = [row]
      this.dialogUpdateMetaClassVisible = true
    },
    dialogUpdateMetaClassClose() {
      this.metaClassForm.metaClass = ''
      this.dialogUpdateMetaClassVisible = false
      this.selectedMetaClassList = []
    },
    confirmUpdateMetaClass() {
      this.$refs.metaClassForm.validate(async (valid) => {
        if (valid) {
          const selectedMetaClassListCopy = JSON.parse(JSON.stringify(this.selectedMetaClassList))
          // 要删除的IP设备数据列表循环
            selectedMetaClassListCopy.forEach((select, selectIndex) => {
              select.metaClass = this.metaClassForm.metaClass
              const id = select.id
              const config = { filters: [], pageNum: 1, pageSize: 10000 };
              // 查询物理链路的fromId或者toId等于该循环的ID。删除它们，然后再创建物理链路(fromId或者toId更新为创建后的ip设备的id)
              const fromIdFilters = this.__newFilter({column: 'fromId', comparison: 'EQ', params: id, condition: 'OR'})
              const toIdFilters = this.__newFilter({column: 'toId', comparison: 'EQ', params: id, condition: 'OR'})
              config.filters.push(fromIdFilters)
              config.filters.push(toIdFilters)
              const formName = this.__getMetaForm('PhysicalLink', "RESOURCE", "config");
              formDataService.page(formName, config, 'PhysicalLink').then(res => {
                  if (res.status == 200) {
                      const linkList = getArray(res.data?.rows);
                      //先删除IP设备数据
                      formDataService.deletes(this.formName, id).then(res => {
                          if (res.status == 200) {
                              
                              Reflect.deleteProperty(select, 'id');
                              //新增IP设备数据
                              formDataService.save(this.formName, select).then(res => {
                                  if (res.status == 200) {
                                    const newId = res.data.id
                                    if(linkList && linkList.length > 0) {
                                      for(let i = 0; i< linkList.length; i++) {
                                        const link = linkList[i]
                                        if(link.fromId === id) {
                                          link.fromId = newId
                                        }
                                        if(link.toId === id) {
                                          link.toId = newId
                                        }
                                        //删除物理链路
                                        formDataService.deletes(formName, link.id).then(res => {
                                          if (res.status == 200) {
                                            Reflect.deleteProperty(link, 'id');
                                            formDataService.save(formName, link).then(res => {
                                              if (res.status == 200) {
                                                this.metaClassForm.metaClass = ''
                                                this.dialogUpdateMetaClassVisible = false
                                                if(selectIndex === selectedMetaClassListCopy.length - 1 && i === linkList.length - 1) {
                                                  this.$success("修改类型成功"); 
                                                }
                                              }else{
                                                this.$errorTip("保存失败:" +res.message);
                                                }
                                            })
                                          } else {
                                            this.$error("删除失败", res);
                                          }

                                        })
                                      }
                                    } else if(selectIndex === selectedMetaClassListCopy.length - 1) {
                                      this.$success("修改类型成功"); 
                                    }
                                  }else{
                                  this.$errorTip("保存失败:" +res.message);
                                  }
                              }).catch(err => {
                                  this.$errorTip("保存失败");
                              })
                          } else {
                              this.$error("删除失败", res);
                          }
                      })
                  } else {
                  // this.$message.error("数据读取失败:" + res.message);
                  this.$errorTip("数据读取失败:" + res.message);
                  }
              }).catch(err => {
                  // this.$message.error("数据读取失败:" + err);
                  this.$errorTip("数据读取失败:" + err);
              });
        
          })
        } else {
          return false
        }
      })
    }
  },
  watch: {
    current(val) {
      this.$nextTick(() => {
        let data = this.$refs.tree.getCurrentNode();
        let node = this.$refs.tree.getNode(data);
        if (node != null) {
          this.formName = this.__getMetaForm(node.data.name, "RESOURCE", "config");
          this.tableLoaded = false;
          formService.get(this.formName).then(res => {
            if (res.status == 200) {
              let operation = {
                actions: [
                  {
                    name: "discovery",
                    label: "刷新",
                    icon: "&#xe67b;",
                    hide: true,
                    act: this.rowAction,
                    validate: this.validateDiscovery
                  },
                  {
                    name: "edit",
                    label: "编辑",
                    icon: "edit",
                    permission: ({ row }) => this.$ifLikeAdministrator() || `cmdb:resource:${row.metaClass}:edit`,
                    act: this.rowAction
                  },
                  {
                    name: "delete",
                    label: "删除",
                    icon: "delete",
                    permission: ({ row }) => this.$ifLikeAdministrator() || `cmdb:resource:${row.metaClass}:del`,
                    act: this.rowAction
                  }]
              };
              if(node.data.name === 'ipDevice') {
                operation.actions.splice(1, 0, {
                  name: "updateMetaClass",
                  label: "修改类型",
                  icon: "&#xe62a;",
                  act: this.updateMetaClass
                })
              }
              let tableConfig = this.__parseTableConfig(res.data.tableConfig, operation);
              tableConfig.refresh = {topics: "meta_object_resource_change"};
              this.tableConfig = tableConfig;
              this.tableLoaded = true;
            }
          }).catch(err => {
            console.log(err);
          })
        }
      });
    },
    filterText(val) {
      this.$refs.tree.filter(val);
    },
  }
};
