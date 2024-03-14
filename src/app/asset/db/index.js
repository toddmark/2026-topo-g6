import assetService from '@/api/cmdb/assetService.js';
import formService from '@/api/form/formService.js';
import formDataService from "@/api/form/formDataService.js";

export default {
  props: {
  },
  components: {
  },
  computed: {
  },
  data() {
    return {
      filterText:"",
      treeProps: { children: 'children', label: (data) => { return data.label + " (" + data.count + ")" } },
      metaTree: null,
      currentNode: null,
      formName: "",
      page: [],
      tableConfig: null,
      sync: {
        visible: false,
      },
      syncOptions: [],
      syncId: null,
      resourceTableConfig: {
        selectMode: "multi",
        columns:[
          { name: "label", label: "资源名称", width:120},
          { name: "metaClass", label: "资源类型", type:"meta",  width:80}, 
          { name: "ip", label: "IP地址", type: 'ip', width:100 },
          { name: "description", label: "描述", width:120 }
        ],
        sort: { column: 'updateTime', order: 'desc'}
      },
      resourcePage: [],
      selResourceTableConfig: {
        selectMode: "multi",
        columns:[
          { name: "label", label: "资源名称", width:120, sortable:"auto"},
          { name: "metaClass", label: "资源类型", type:"meta",  width:80, sortable:"auto"}, 
          { name: "ip", label: "IP地址", type: 'ip', width:100 , sortable:"auto"},
          { name: "description", label: "描述", width:120 , sortable:"auto"}
        ]
      },
      selResourcePage: []
    }
  },
  created() {
  },
  mounted() {
    assetService.tree().then(res => {
      if (res.status == 200) {
        if (res.data != null && res.data.length > 0) {
          let tree = res.data[0];
          this.metaTree = tree.children;
          this.currentNode = this.metaTree[0];
          this.nodeChangeGetTableConfig(this.currentNode.name)
          this.getRuleOptions()
          this.$nextTick(() => {
            this.$refs.tree.setCurrentKey(this.currentNode.name);
          });
        }
      } else {
        this.$error("加载失败", res);
      }
    }).catch(err => {
      this.$error("加载失败", err);
    })
  },
  methods: {
    getRuleOptions() {
      assetService.querySyncList(this.currentNode.name).then(res => {
        if (res.status == 200) {
          const datas = res.data
          if(datas && datas.length > 0) {
            this.syncOptions = datas.map(item => ({
              label: item.label,
              value: item.id
            }))
            this.syncId = datas[0].id
          } else {
            this.syncOptions = []
            this.syncId = null
          }
          this.$refs.resourceTable.reloadData()
        } else {
          this.$error("读取失败",res);
        }
      })
    },
    refreshData() {
      this.refreshTree()
      this.tableConfig.pageNum = 1
      this.$refs.table && this.$refs.table.reloadData()
    },
    refreshTree() {
      assetService.tree().then(res => {
        if (res.status == 200) {
          if (res.data != null && res.data.length > 0) {
            let tree = res.data[0];
            this.metaTree = tree.children;
            if(this.currentNode != null && this.currentNode != '') {
              this.$nextTick(() => {
                this.$refs.tree.setCurrentKey(this.currentNode.name);
              })
            }
          }
        } else {
          this.$error("读取失败", res);
        }
      })
    },
    metaChange(data) {
      this.currentNode = data;
      this.nodeChangeGetTableConfig(this.currentNode.name)
      this.tableConfig.pageNum = 1
      this.getRuleOptions()
      this.$nextTick(() => {
        this.$refs.tree.setCurrentKey(this.currentNode.name);
      });
    },
    typeChange(v) {
      this.$refs.resourceTable.reloadData()
    },
    getResourceList(config) {
      if(this.syncId == null) {
        this.resourcePage = []
        this.resourceTableConfig.total = 0
        return
      }

      let model = JSON.parse(JSON.stringify(config));
      model.metaClass = this.currentNode.name;
      if(this.selResourcePage.length > 0){
        let ids = [];
        for(let res of this.selResourcePage){
          ids.push(res.id);
        }
        model.filters = this.__andFilter( model.filters, "id", "N_I", ids);
      }

      assetService.querySyncResourceList(this.syncId, model).then(res => {
        if (res.status == 200) {
          this.resourcePage = res.data.rows;
          this.resourceTableConfig.total = res.data.total;
        } else {
          this.$error("读取失败", res);
        }
      }).catch(err => {
        this.$error("读取失败", err);
      });
    },
    loadPage(model) {
      formDataService.page(this.formName, model, this.currentNode.name).then(res => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        } else {
          this.$error("数据读取失败", res);
        }
      }).catch(err => {
        this.$error("数据读取失败", err);
      });
    },
    addClick() {
      this.$toPage({ name: "assetAdd", params: { meta: this.currentNode.name }, query: { form: this.formName } });
    },
    batchDelete() {      
      let selection = this.$refs.table.getSelection();
      if(selection.length == 0) {
        this.$warn("请选择需要删除的资产!");
        return
      }
      formDataService.deletes(this.formName, selection).then(res => {
        if (res.status == 200) {
          this.$deleteInfo(res.data);
        } else {
          this.$error("删除失败", res);
        }
      }).catch(err => {
        this.$error("删除失败", err);
      })
    },
    batchDelSelResource() {
      let selection = this.$refs.selResourceTable.getSelection()
      if(selection.length == 0) {
        return
      }
      selection.forEach(sel => {
        const index = this.selResourcePage.findIndex(item => item.id === sel.id)
        index >= 0 && this.selResourcePage.splice(index, 1)
      })
      this.$refs.resourceTable.reloadData();
    },
    addResource() {
      let selection = this.$refs.resourceTable.getSelection()
      if(selection.length == 0) {
        return
      }
      selection = selection.filter(sel => this.selResourcePage.findIndex(item => item.id === sel.id) < 0)
      selection.forEach(item => {
        this.selResourcePage.push(item)
      })
      this.$refs.resourceTable.reloadData()
    },
    rowAction(row, index, action) {
      if (action == "edit") {
        this.editAction(row);
      } else if (action == "delete") {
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
      this.$toPage({ name: "assetEdit", params: { id: row.id, meta: row.metaClass }, query: { form: this.formName } });
    },
    deleteAction(row) {
      formDataService.deletes(this.formName, row.id).then(res => {
        if (res.status == 200) {
          this.$success("删除成功");
        } else {
          this.$error("删除失败", res);
        }
      }).catch(err => {
        this.$error("删除失败", err);
      })
    },
    syncClick(){
      this.sync.visible = true;
      this.$nextTick(() => {
        const tableHeight = document.querySelector('.right-table').offsetHeight
        this.selResourceTableConfig.tableHeight = tableHeight
      })
    },
    closeSync(){
      this.sync.visible = false;
      this.selResourcePage = []
    },
    confirmAllSync() {
      assetService.syncAllSync(this.currentNode.name).then(res => {
        if (res.status == 200) {
          this.$success("同步成功");
          this.closeSync()
        } else {
          this.$error("同步失败", res);
        }
      }).catch(err => {
        this.$error("同步失败", err);
      })
    },
    confirmSync(){
      if(!this.selResourcePage || this.selResourcePage.length == 0) {
        this.$message({
          message: '请先选择资源，再进行同步',
          type: 'warning'
        });
        return
      }
      const idList = this.selResourcePage.map(item => item.id);
      assetService.syncSync(this.currentNode.name, idList).then(res => {
        if (res.status == 200) {
          this.$success("同步成功");
          this.closeSync()
        } else {
          this.$error("同步失败", res);
        }
      }).catch(err => {
        this.$error("同步失败", err);
      })
    },
    nodeChangeGetTableConfig(name) {
      this.formName = this.__getMetaForm(name, "ASSET", "config");
      formService.get(this.formName).then(res => {
        if (res.status == 200) {

          let operation = {
            actions: [
              { name: "edit", label: "编辑", icon: "edit", act: this.rowAction },
              { name: "delete", label: "删除", icon: "delete", act: this.rowAction }
            ]
          };
          let tableConfig = this.__parseTableConfig(res.data.tableConfig, operation);
          // tableConfig.refresh = { topics: "meta_object_asset_change" };
          this.tableConfig = tableConfig;
          this.$nextTick(() => {
            this.$refs.table && this.$refs.table.reloadData()
          })
        }
      }).catch(err => {
        console.log(err);
      })
    },
  },
  watch: {
    'currentNode.name': {
      handler(val) {
        console.log('watch currentNode.name val:', val);
      }
    },
    filterText(val) {
      this.$refs.tree.filter(val);
    },
  }
};