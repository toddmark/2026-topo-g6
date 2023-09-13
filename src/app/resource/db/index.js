import LeftRightTemplate from '@/components/template/left-right-template';
import resourceService from '@/api/cmdb/resourceService.js';
import formService from '@/api/form/formService.js';
import formDataService from "@/api/form/formDataService.js";

export default {
  props: {
  },
  components: {
    LeftRightTemplate
  },
  computed: {
  },
  created() {
  },
  mounted() {
    resourceService.tree().then(res => {
      if (res.status == 200) {
        if (res.data != null && res.data.length > 0) {
          let tree = res.data[0];
          this.metaTree = tree.children;
          this.current = this.metaTree[0];
          this.$nextTick(() => {
            this.$refs.tree.setCurrentKey(this.current.name);
          });
        }
      } else {
        this.$message.error(res.message);
      }
    }).catch(err => {
    })
  },
  data() {
    return {
      treeProps: { children: 'children', label: (data) => { return data.label + " (" + data.count + ")" } },
      metaTree: null,
      tableLoaded: false,
      current: null,
      formName: "",
      page: [],
      tableConfig: {},
      add:{
        visible: false,
        meta: ""
      }
    }
  },
  methods: {
    refreshTree() {
      resourceService.tree().then(res => {
        if (res.status == 200) {
          if (res.data != null && res.data.length > 0) {
            let tree = res.data[0];
            this.metaTree = tree.children;
          }
        } else {
          this.$message.error(res.message);
        }
      })
    },
    metaChange(data) {
      this.current = data;
    },
    loadPage(model) {
      formDataService.page(this.formName, this.current.name, model).then(res => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        } else {
          this.$message.error("数据读取失败:" + res.message);
        }
      }).catch(err => {
        this.$message.error("数据读取失败:" + err);
      });
    },
    addClick() {
      this.$toPage({ name: "resourceAdd", params: { meta: this.current.name }, query: { form: this.formName } });
    },
    batchDelete() {
      
    },
    rowAction(row, index, action) {
      if (action == "edit") {
        this.editAction(row);
      } else if (action == "delete") {
        this.$confirm('确认删除吗?', '提示', {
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
      this.$toPage({ name: "resourceEdit", params: { id: row.id, meta: row.metaClass }, query: { form: this.formName } });
    },
    deleteAction(row) {
      formDataService.deleteOne(this.formName, row.id).then(res => {
        if (res.status == 200) {
          this.$message.success("删除成功");
        } else {
          this.$message.error("删除失败:" + res.message);
        }
      }).catch(err => {
        this.$message.error("删除失败:" + err);
      })
    }
  },
  watch: {
    current(val) {
      this.$nextTick(() => {
        let data = this.$refs.tree.getCurrentNode();
        let node = this.$refs.tree.getNode(data);
        if (node != null) {
          this.formName = this._getMetaForm(node.data.name, "RESOURCE", "config");
          this.tableLoaded = false;
          formService.get(this.formName).then(res => {
            if (res.status == 200) {

              let operation = {
                actions: [
                  { name: "edit", label: "编辑", icon: "edit", isPermission: 'false', act: this.rowAction },
                  { name: "delete", label: "删除", icon: "delete", isPermission: 'false', act: this.rowAction }]
              };
              let tableConfig = this._parseTableConfig(res.data.tableConfig, operation);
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
  }
};