import resourceService from '@/api/cmdb/resourceService.js';
import formService from '@/api/form/formService.js';
import formDataService from "@/api/form/formDataService.js";
import discoveryDialog from "@/app/discovery/quick/dialog.vue";
import { getArray } from "@/utils/index";

export default {
  props: {
  },
  components: {
    discoveryDialog
  },
  computed: {
    notAbstract(){
      return this.current.abstraction == "0";
    }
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
        // this.$message.error(res.message);
        this.$errorTip(res.message)
      }
    }).catch(err => {
    })
  },
  data() {
    return {
      filterText:"",
      treeProps: { children: 'children', label: (data) => { return data.label + " (" + data.count + ")" } },
      metaTree: null,
      tableLoaded: false,
      current: null,
      formName: "",
      page: [],
      tableConfig: null,
      add: {
        visible: false,
        meta: ""
      },
      discovery: {
        visible: false,
        plan: {},
        disableItems: {},
      },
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
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    renderNode(h, { node, data, store }) {
      let res = (
        <span class="custom-tree-node">
          <span>{data.label} ({data.count})</span>
          <span class="node-btns">
          </span>
        </span>
      );
      if (this.hasDiscovery(data.name)) {
        res = (
          <span class="custom-tree-node">
            <span>{data.label} ({data.count})</span>
            <span class="node-btns">
              <i style="width: 28px;height: 32px;padding: 4px 2px;" class="iconfont" title="发现" on-click={(e) => this.openMetaDiscovery(e, data)}>&#xe67b;</i>
            </span>
          </span>
        );
      } else {
      }
      return res;
    },
    openMetaDiscovery(e, data) {
      let label = "[";
      if(data.parent != "Resource"){
        label = label +  this.__getMetaLabel(data.parent) + "-";
      }
      label = label + data.label + "]"
      this.discovery.plan.label = label;

      this.discovery.plan.ipRanges = [];
      this.discovery.plan.method = "direct";
      // this.discovery.mode = "meta";
      if(data.name == "ipDevice"){
        this.discovery.plan.meta = "all";
      }else{
        this.discovery.plan.meta = "custom";
        this.discovery.plan.metaClasses = [data.name];
      }

      const children = getArray(data.children);

      if (children.length) {
        this.discovery.disableItems = {};
      } else {
        this.discovery.disableItems = {
          meta: true,
          metaClasses: true,
          excludeMetaClasses: true,
        };
      }

      this.discovery.mode = "free";
      this.discovery.visible = true;
    },
    openResourceDiscovery(row) {
      this.discovery.plan.label = row.label;

      this.discovery.plan.ipRanges = [row.ip];
      this.discovery.plan.method = "refresh";
      // this.discovery.mode = "resource";
      if(row.metaClass == "ipDevice"){
        this.discovery.plan.meta = "all";
      }else{
        this.discovery.plan.meta = "custom";
        this.discovery.plan.metaClasses = [row.metaClass];
      }
      this.discovery.mode = "static";
      this.discovery.visible = true;
    },
    closeDiscovery(id) {
      this.discovery.visible = false;
      this.discovery.plan = {};
      if(id != null){
        this.$toPage({name: "discoveryRecordDetail", params :{id:id}});
      }
    },
    metaChange(data) {
      this.current = data;
    },
    loadPage(model) {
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
    },
    addClick() {
      this.$toPage({ name: "resourceAdd", params: { meta: this.current.name }, query: { form: this.formName } });
    },
    batchDelete() {
      let selection = this.$refs.table.getSelection();
      if(selection.length == 0) {
        this.$warn("请选择需要删除的资源!");
        return
      }
      this.$confirm('确认删除选中的资源吗?', '提示', {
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
      if (action == "dicovery") {
        this.openResourceDiscovery(row);
      } else if (action == "edit") {
        this.editAction(row);
      }else if (action == "start") {
        this.start(row);
      } else if (action == "stop") {
        this.stop(row);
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
    start(row){
      // let data = {id: row.id, metaClass: row.metaClass, monitorState: "1"}
      resourceService.updateStatus("1", row).then(res => {
        if(res.status == 200){
          this.$refs.table.reloadData();
          this.$success("启用成功");
        }else{
          this.$error("启用失败", res);
        }
      }).catch(err => {
        this.$error("启用失败", err);
      })
    },
    stop(row){
      // let data = {id: row.id, metaClass: row.metaClass, monitorState: "0"}
      resourceService.updateStatus("0", row).then(res => {
        if(res.status == 200){
          this.$refs.table.reloadData();
          this.$success("停用成功");
        }else{
          this.$error("停用失败", res);
        }
      }).catch(err => {
        this.$error("停用失败", err);
      })
    },
    validateDiscovery(data){
      return this.hasDiscovery(data.metaClass);
    },
    hasDiscovery(meta){
      return meta === "ipDevice" || (!this.__isMeta(meta, 'Link') && !this.__isMeta(meta, 'Subnet') && !this.__isMeta(meta, 'device'));
    },
    editAction(row) {
      this.$toPage({ name: "resourceEdit", params: { id: row.id, meta: row.metaClass } });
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
    filterNode(value, data) {
      if (!value) return true;
      return data.label.indexOf(value) !== -1;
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
                  { name: "dicovery", label: "发现", icon: "&#xe67b;", hide:true, act: this.rowAction, validate: this.validateDiscovery },
                  { name: "start", label: "启用", icon: "start", act: this.rowAction, hide: true, validate:(row, index)=>{
                    return row.monitorState == "0";
                  }},
                  { name: "stop", label: "停用", icon: "stop", act: this.rowAction, hide: true, validate:(row, index)=>{
                    return row.monitorState == "1";
                  }},
                  { name: "edit", label: "编辑", icon: "edit", act: this.rowAction },
                  { name: "delete", label: "删除", icon: "delete", act: this.rowAction }]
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