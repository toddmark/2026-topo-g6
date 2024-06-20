import resourceService from '@/api/cmdb/resourceService.js';
import formService from '@/api/form/formService.js';
import formDataService from "@/api/form/formDataService.js";
import discoveryMixin from "@/app/resource/db/discoveryMixin.js"
import metaResource from "@/app/components/meta/resource/index.vue";
import IdentifyLinksDialog from "./components/identifyLinksDialog/index.vue";
import { getIdentifyLinksDialog } from "./components/identifyLinksDialog/utils/config";

export default {
  props: {},
  mixins: [discoveryMixin],
  components: {
    metaResource,
    IdentifyLinksDialog,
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
      changeMeta: {
        visible: false,
        id: null,
        ip: {},
        links: []
      },
      changeMetaRules: {
        'ip.label': [
          { required: true, message: '不能为空', trigger: 'blur'  }
        ],
        'ip.metaClass': [
          { required: true, message: '不能为空', trigger: 'change'  }
        ],
      },
      selectMetaAdd: {
        visible: false,
        meta: '',
        formName: ''
      },
      selectMetaAddRules: {
        meta: [
          { required: true, message: '不能为空', trigger: 'change'  }
        ],
      },
      isExport: false,
      identifyLinksDialog: getIdentifyLinksDialog(),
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
          if(meta.settings.hidden) {
            meta.children = []
            res.push(meta);
          } else {
            const hasPermission = temp["cmdb:resource:" + meta.name + ":view"] || this.$ifLikeAdministrator();
            if (hasPermission) {
              const children = meta.children
              meta.children = []
              res.push(meta);
              if(children && children.length > 0) {
                meta.children = this.walk(children, temp);
              }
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
            this.page = res.data.rows;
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
        const config = { metaClass: this.current.name, ...model }
        resourceService.downloadResource(config)
      }
    },
    addClick() {
      if(this.notAbstract) {
        this.$toPage({ name: "resourceAdd", params: { meta: this.current.name }, query: { form: this.formName } });
      } else {
        this.selectMetaAdd.visible = true;
      }
    },
    closeSelectMetaAdd() {
      this.selectMetaAdd.visible = false;
      this.selectMetaAdd.meta = '';
      this.selectMetaAdd.formName = '';
    },
    confirmSelectMetaAdd() {
      this.$refs.selectMetaAddForm.validate(valid => {
        if(valid) {
          this.selectMetaAdd.formName = this.__getMetaForm(this.selectMetaAdd.meta, "RESOURCE", "config");
          this.selectMetaAdd.visible = false;
          this.$toPage({ name: "resourceAdd", params: { meta: this.selectMetaAdd.meta }, query: { form: this.selectMetaAdd.formName } });
        } else {
          return false;
        }
      })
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
      } else if (action === "changeMeta") {
        this.changeMetaAction(row);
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
      this.$toPage({ name: "resourceEdit", params: { id: row.id, meta: row.metaClass } });
    },
    changeMetaAction(row) {
      this.changeMeta.id = row.id;
      this.changeMeta.ip = JSON.parse(JSON.stringify(row));
      this.changeMeta.ip.metaClass = "hikcam";
      let model = { metaClass: "Link", pageSize: 100 };
      model.filters = [this.__newFilter("fromId", "EQ", this.changeMeta.id, "OR"),
      this.__newFilter("toId", "EQ", this.changeMeta.id)];

      resourceService.page(model).then(res => {
        if (res.status == 200) {
          this.changeMeta.links = res.data.rows;
        } else {
          this.$errorTip("链路读取失败:" + res.message);
        }
      }).catch(err => {
        this.$errorTip("链路读取失败:" + err);
      });
      this.changeMeta.visible = true;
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
    closeChange() {
      this.changeMeta.visible = false;
      this.changeMeta.id = null;
      this.changeMeta.ip = {};
      this.changeMeta.links = [];
    },
    confirmChange() {
      this.$refs.changeMetaForm.validate(valid => {
        if(valid) {
          this.doConfirmChange()
        } else {
          return false
        }
      })
    },
    async doConfirmChange() {
      let dRes = await resourceService.deletes(this.changeMeta.id);
      if (dRes.status == 200) {
        this.changeMeta.ip.id = null;
        let cRes = await resourceService.create(this.changeMeta.ip);
        if (cRes.status == 200) {
          let id = cRes.data.id;
          for (let link of this.changeMeta.links) {
            let data = JSON.parse(JSON.stringify(link));
            data.id = null;
            if (data.fromId == this.changeMeta.id) {
              data.fromId = id;
              data.fromClass = cRes.metaClass;
            }
            if (data.toId == this.changeMeta.id) {
              data.toId = id;
              data.toClass = cRes.metaClass;
            }
            let x = await resourceService.create(data);
            console.log(x);
            if(x.status != 200){
              this.$errorTip("创建链路失败:" + x.message);
            }
          }
          this.$success("修改成功！");
          this.closeChange();
        } else {
          this.$errorTip("创建失败:" + cRes.message);
        }
      } else {
        this.$errorTip("删除失败:" + dRes.message);
      }
    },
    exportResource() {
      this.isExport = true
      this.$refs.table.reloadData()
      this.$nextTick(() => {
        this.isExport = false
      })
    },
    identifyLinks(row) {
      this.identifyLinksDialog.visible = true;
      this.identifyLinksDialog.row = row;
      this.identifyLinksDialog.loading = true;
    },
    closeIdentifyLinksDialog() {
      this.identifyLinksDialog = getIdentifyLinksDialog();
    },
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
                    name: "changeMeta",
                    label: "切换类型",
                    icon: "&#xe6bf;",
                    hide: true,
                    permission: ({ row }) => this.$ifLikeAdministrator() || `cmdb:resource:${row.metaClass}:edit`,
                    validate: (row, index) => {
                      return row.metaClass == "ipDevice";
                    },
                    act: this.rowAction
                  },
                  {
                    name: "delete",
                    label: "删除",
                    icon: "delete",
                    permission: ({ row }) => this.$ifLikeAdministrator() || `cmdb:resource:${row.metaClass}:del`,
                    act: this.rowAction
                  },
                  {
                    name: "linkIdentification",
                    label: "链路识别",
                    icon: "&#xe6a0",
                    permission: ({ row }) =>
                      this.$ifLikeAdministrator() ||
                      `cmdb:resource:${row.metaClass}:edit`,
                    hide: true,
                    validate: (row, index) => {
                      const ifTerminalOrDevice =
                        this.__isMeta(row.metaClass, "terminal") ||
                        this.__isMeta(row.metaClass, "device");
                      return ifTerminalOrDevice;
                    },
                    act: this.identifyLinks,
                  }]
              };
              let tableConfig = this.__parseTableConfig(res.data.tableConfig, operation);
              tableConfig.refresh = { topics: "meta_object_resource_change" };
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
