import recordService from "@/api/discovery/recordService.js";
import resourceMeta from '@/app/components/meta/resource/index.vue';
import discoveryService from "@/api/discovery/discover.js";
import { filterTree } from "@/utils/tree";
import { getArray } from "@/utils";
import planInfo from "./plan.vue";
import { debounce } from "lodash";

export default {
  props: {
  },
  components: {
    resourceMeta,
    planInfo,
  },
  computed: {
  },
  created() {
    this.load();
  },
  data() {
    return {
      record: { param: {}},
      ruleVisible:false,
      cost: "",
      topic: "monitor_discovery_result_" + this.$route.params.id,
      treeProps: { children: 'children', label: (data) => {
        let label = "";
        if(data.metaClass == "Resource"){
          label = "所有";
        }else{
          label = this.__getMetaLabel(data.metaClass);
        }
        return label + " (" + data.count + ")"
      } },
      metaTree: null,
      current: null,
      formName:"",
      tableLoaded:false,
      tableConfig: {
        columns: [
        { name: "metaClass", label: "资源类型", width: 150, type:"meta", widthFixed: true},
        { name: "label", label: "名称"},
        { name: "ip", label: "IP地址", width: 150, type:"IP", widthFixed: true},
        { name: "name", label: "标识"},
        { name: "type", label: "状态", type: "enum", enum:"discovery_result_type", width: 100, widthFixed: true }],
        operation: { actions: [{ name: "import", label: "入库", icon: "&#xe65c;", act: this.importResult }]},
        sort: { column: 'updatedTime', order: 'desc' },
      },
      page: [],
      messages: []
    };
  },
  methods: {
    async load() {
      this.getMessages()
      await this.getRecord();
      this.getTree();
    },
    getRecord() {
      return recordService.get(this.$route.params.id).then(res => {
        if (res.status == 200) {
          this.record = res.data;
          if (this.record.status != "processing") {
            this.cost = this.__formatDuration(this.record.startTime, this.record.endTime);
          }
        } else {
          this.$error("读取失败", res);
        }
      }).catch(err => {
        this.$error("读取失败", err);
      })
    },
    getTree() {
      recordService.tree(this.$route.params.id).then(res => {
        if (res.status == 200) {
          const excludeMetaClasses = getArray(this.record?.param?.excludeMetaClasses);
          let tree = [res.data];

          if (excludeMetaClasses.length > 0) {
            tree = filterTree({
              root: tree,
              condition: ({ node }) => {
                return node.metaClass && !excludeMetaClasses.includes(node.metaClass);
              },
            });
          }
          this.metaTree = tree;
          this.current = this.metaTree[0];
          this.$nextTick(() => {
            this.$refs.tree.setCurrentKey("Resource");
          });
        } else {
          this.$error("查询失败", res);
        }
      }).catch(err => {
      })
    },
    getMessages() {
      recordService.getMessages(this.$route.params.id).then(res => {
        if (res.status == 200) {
          this.messages = res.data;
        } else {
          this.$error("查询失败", res);
        }
      }).catch(err => {
      })
    },
    goBack() {
      this.$toPage("discoveryRecord", true);
    },
    stop() {
      discoveryService.stop(this.$route.params.id).then(res => {
        if(res.status == 200){
          this.load();
          this.$success("中止成功");
        }else{
          this.$error("中止失败", res);
        }
      }).catch( err => {
        this.$error("中止失败", err);
      });
    },
    format(v) {
      let res = this.record.status;
      if (this.record.status == "processing") {
        res = "进行中";
      } else if (this.record.status == "interrupted") {
        res = "中断";
      } else if (this.record.status == "failed") {
        res = "失败";
      } else if (this.record.status == "succeed") {
        res = "成功";
      }
      this.refreshCost();
      res = res + " 耗时:" + this.cost;
      return res;
      // return this.record.status;
    },
    refresh(){
      this.load();
      if (this.record.status == "processing") {
        this.cost = this.__formatDuration(this.record.startTime);
      }
    },
    refreshCost() {
      if (this.record.status == "processing") {
        this.cost = this.__formatDuration(this.record.startTime);
      }
    },
    metaChange(data,node,c) {
      this.current = data;
    },
    loadPage(config) {
      recordService.pageRecord(this.$route.params.id, this.current.metaClass, config).then(res => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        } else {
          // this.$message.error("数据读取失败:" + res.message);
          this.$errorTip("数据读取失败:" + res.message)
        }
      }).catch(err => {
        // this.$message.error("数据读取失败:" + err);
        this.$errorTip("数据读取失败:" + err)
      });
    },
    importResult(row, index){
      recordService.imports(row.id).then(res => {
        if(res.status == 200){
          // const successCount = res.data.importCount;
          // this.$success(`导入成功${successCount}条数据`);
          this.$success("导入成功");
        }else{
          this.$error("导入失败", res);
        }
      }).catch(err => {
        this.$error("导入失败", err);
      })
    },
    batchImport(){
      let selection = this.$refs.table.getSelection();
      let arr = [];
      if(selection.length == 0) {
        this.$warn("请选择需要导入的数据!");
        return;
      }
      for(let s of selection){
        arr.push(s.id);
      }
      recordService.imports(arr).then(res => {
        if(res.status == 200){
          // const successCount = res.data.importCount;
          // const message = this.$operateInfo({
          //   total: arr.length,
          //   successCount,
          // });

          // if (successCount > 0) {
          //   this.$refs.table.reloadData();
          // }

          // this.$success(message);
          this.$success("导入成功");
        }else{
          this.$error("导入失败", res);
        }
      }).catch(err => {
        this.$error("导入失败", err);
      })
    },
    showPlan(){
    }
  },
  watch: {
    current(val) {
      this.tableLoaded = false;
      this.$nextTick(() => {
        let data = this.$refs.tree.getCurrentNode();
        let node = this.$refs.tree.getNode(data);
        if (node != null) {
          this.tableLoaded = true;
          this.formName = this.__getMetaForm(node.data.metaClass, "RESOURCE", "config");
          // formService.get(this.formName).then(res => {
          //   if (res.status == 200) {
          //     let operation = {
          //       actions: [
          //         { name: "delete", label: "删除", icon: "&#xe65c;", act: this.rowAction }]
          //     };
          //     let tableConfig = this.__parseTableConfig(res.data.tableConfig, operation);
          //     this.tableConfig = tableConfig;
          //     this.tableLoaded = true;
          //   }
          // }).catch(err => {
          //   console.log(err);
          // })
        }
      });
    },
    "record.name": {
      handler: debounce(function (val) {
        const { path } = this.$route;
        this.$updateVisitedView({
          path,
          subTitle: val,
        });
      }, 300),
      immediate: true,
    },
  },
};
