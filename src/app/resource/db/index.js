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
      isExport: false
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
