import recordService from "@/api/discovery/recordService.js";
import resourceMeta from '@/app/components/meta/resource/index.vue';
import discoveryService from "@/api/discovery/discover.js";
import { filterTree, findNodeByLevelOrder } from "@/utils/tree";
import { getArray, getObject, getNumber } from "@/utils";
import SetTimeoutUtil from "@/utils/setTimeoutUtil.js";
import MonacoEditorDialog from "@/app/components/monaco/monacoEditorDialog/index.vue";
import { getDiscParamsDlCfg } from "@/app/components/discover/paramsDialog/utils/config";
import { debounce } from "lodash";
import {
  getDefaultNames,
  getMonacoEditorConfig,
  BASIC_NAME,
  DISCOVER_NAME,
  getTableColumns
} from "./utils/config.js";
import ImportedLog from "@/app/components/resource/imported/log/index.vue";

export default {
  props: {
    mode: { // 引用组件时，如果传入mode属性，且值是component，则是当作组件用，呈现的方式是父子组件引用；不传或者其它值时，则是页面，通过路由跳转过来
      type: String,
      default: 'router'
    },
    paramsDlgDisabled: {
      type: Boolean,
      default: true,
    },
    discoveryDetailId: {
      type: Number
    },
    topoLabel: {
      type: String
    },
    topoName: {
      type: String
    },
    disableMap: {
      type: Object,
      default: () => ({}),
    },
    hideMap: {
      type: Object,
      default: () => ({}),
    },
  },
  components: {
    MonacoEditorDialog,
    resourceMeta,
    ImportedLog,
  },
  computed: {
    isDevMode() {
      return sessionStorage.getItem("devMode") === "devManager";
    },
    isShowRefreshTimer() {
      const needRefresh = ["processing", "wait"];
      return needRefresh.includes(this.record.status);
    },
  },
  created() {
    this.id = this.mode === 'component'? this.discoveryDetailId: this.$route.params.id
    this.topic = "monitor_discovery_result_" + this.id
    // 初始化定时器
    this.initTimeout();
    this.refresh();
  },
  beforeDestroy() {
    // 销毁定时器
    this.destroyTimeout();
  },
  activated() {
    // 激活时，重新开启定时器
    this.startRefreshTimer();
  },
  deactivated() {
    // 失活时，停止定时器
    this.stopRefreshTimer();
  },
  data() {
    return {
      record: { param: {}},
      cost: "",
      topic: null,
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
        columns: getTableColumns(),
        propHeight: "100%",
        operation: { actions: [{ name: "import", label: "入库", icon: "&#xe65c;", act: this.importResult }]},
        sort: { column: 'updatedTime', order: 'desc' },
      },
      page: [],
      messages: [],
      id: null,
      importProgressData: {
        showProgress: false,
        loading: false,
        successCount: 0,
        total: 0,
      },
      discoverInfoZoom: false,
      BASIC_NAME,
      DISCOVER_NAME,
      timeoutUtil: null,
      collapseValue: getDefaultNames(),
      monacoEditorConfig: getMonacoEditorConfig(),
      discParamsDlCfg: getDiscParamsDlCfg(),
      processingTimeout: 1,
      recordId: null, // 入库记录id
      selectedTab: "importProgress",
      _startServerTime: Date.now(), // 服务器开始时间
      _startBroswerTime: Date.now(), // 浏览器开始时间
    };
  },
  methods: {
    load() {
      const promiseList = [];

      const getMessagesPromise = this.getMessages();
      const getRecordPromise = this.getRecord().then(() => {
        const promList = [];
        promList.push(this.getTree());
        promList.push(this.getImportProgress());

        return Promise.all(promList);
      });

      promiseList.push(getMessagesPromise);
      promiseList.push(getRecordPromise);

      return Promise.all(promiseList);
    },
    getRecord() {
      return recordService.get(this.id).then(res => {
        if (res.status == 200) {
          // 优先使用record中的serverTime，如果record中没有，则使用res.data中的serverTime，如果都没有，则使用当前时间
          // 目的是防止耗时回跳，比如从17秒跳到16秒
          if (this.record.serverTime) {
            res.data.serverTime = this.record.serverTime;
          } else {
            // 如果record中没有serverTime，则使用res.data中的serverTime
            res.data.serverTime = res.data.serverTime || Date.now();
            // 记录当前服务器开始时间
            this._startServerTime = res.data.serverTime;
            // 记录当前浏览器开始时间
            this._startBroswerTime = Date.now();
          }

          if (res.data.samplingAppId) {
            res.data.param.samplingAppId = res.data.samplingAppId;
          }

          this.record = res.data;
          this.$emit('recordStatus', this.record.status)
          if (this.record.status != "processing" && this.record.status != "wait") {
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
      return recordService.tree(this.id).then(res => {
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

          const currentMetaClass = this.current?.metaClass;
          const target = findNodeByLevelOrder({
            root: this.metaTree,
            condition: ({ node }) => {
              return node.metaClass === currentMetaClass;
            },
          });

          this.current = target ? target : this.metaTree[0];

          this.current &&
            this.$nextTick(() => {
              this.$refs.tree?.setCurrentKey(this.current.metaClass);
            });
        } else {
          this.$error("查询失败", res);
        }
      }).catch(err => {
      })
    },
    getMessages() {
      return recordService.getMessages(this.id).then(res => {
        if (res.status == 200) {
          this.messages = res.data;
        } else {
          this.$error("查询失败", res);
        }
      }).catch(err => {
      })
    },
    // 初始化定义计时器
    initTimeout() {
      this.timeoutUtil = new SetTimeoutUtil({
        delay: 10000, // 设置定时器的延迟时间为10秒
        callbacks: [() => this.refresh()],
      });
    },
    // 销毁定时器
    destroyTimeout() {
      this.timeoutUtil.destroy();
      this.timeoutUtil = null;
    },
    goBack() {
      this.$backPage({ to: { name: "discoveryRecord" }, close: true });
    },
    stop() {
      discoveryService.stop(this.id).then(res => {
        if(res.status == 200){
          this.load();
          this.$success("中止成功");
        }else{
          this.$errorTip("中止失败:" + res.message);
        }
      }).catch( err => {
        this.$errorTip("中止失败:" + err);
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
      } else if (this.record.status == "succeed_limit") {
        res = "成功(许可数量不足)";
      } else if (this.record.status == "wait") {
        res = "等待";
      }
      if(this.record.status !== "wait") {
        this.refreshCost();
        res = res + " 耗时:" + this.cost;
      }
      return res;
      // return this.record.status;
    },
    handleTabClick(ins) {
      // 避免重复点击
      if (ins.name === this.selectedTab) {
        return;
      }

      this.selectedTab = ins.name;

      if (this.selectedTab === "importedLog") {
        const importedLogRef = this.$refs.importedLog;

        if (importedLogRef) {
          importedLogRef.refresh();
        }
      }
    },
    toImportedLog() {
      this.selectedTab = "importedLog";
      const importedLogRef = this.$refs.importedLog;

      if (importedLogRef) {
        importedLogRef.checkFirstOrder();
      }
    },
    async refresh() {
      // 在执行前，先清除定时器
      this.stopRefreshTimer();

      await this.load();
      if (this.record.status == "processing") {
        this.cost = this.__formatDuration(
          this.record.startTime,
          this.record.serverTime
        );
      }

      this.startRefreshTimer();
    },
    startRefreshTimer() {
      // 在执行后判断当状态是 进行中 或 等待 时开启定时器，否则销毁定时器
      if (['processing', 'wait'].includes(this.record.status)) {
        // 启动定时器
        this.timeoutUtil.startTimer();
      }
    },
    stopRefreshTimer() {
      this.timeoutUtil.clearTimer();
    },
    refreshCost() {
      if (this.record.status == "processing") {
        this.refreshServertime();
        this.cost = this.__formatDuration(
          this.record.startTime,
          this.record.serverTime
        );
      }
    },
    refreshServertime() {
      // 计算当前时间与浏览器开始时间的差值
      const diff = Date.now() - this._startBroswerTime;
      // 将服务器开始时间加上差值，得到当前服务器时间
      this.record.serverTime = this._startServerTime + diff;
    },
    metaChange(data,node,c) {
      this.current = data;
      this.tableConfig.pageNum = 1
    },
    formatIps({ row }) {
      const ips = getArray(row.data.ips);

      if (ips.length > 0) {
        return ips.map((item) => item.ip).join(", ");
      } else {
        return row.ip;
      }
    },
    loadPage(config) {
      recordService.pageRecord(this.id, this.current.metaClass, config).then(res => {
        if (res.status == 200) {
          const rows = getArray(res.data.rows);
          this.page = rows.map(row => {
            row.data = getObject(row.data);
            row.data.ips = getArray(row.data.ips);

            if (row.data.ips.length === 0) {
              row.data.ips = [{ ip: row.ip }];
            }

            return row;
          });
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
    getImportProgress() {
      return recordService.importProgress()
        .then(res => {

          const data = getObject(res.data);

          // 判断目前的入库记录id和当前的id是否一致，一致则说明是本次操作，才进行进度展示
          if (this.recordId !== data.recordId) {
            return;
          }

          if (data.status === "processing") {
            this.importProgressData.showProgress = true;
            this.importProgressData.loading = true;
            this.importProgressData.successCount = getNumber(data.success);
            this.importProgressData.total = getNumber(data.total);
          } else if(data.status !== "failed") {
            const successCount = getNumber(data.success);
            const total = getNumber(data.total);

            if (this.importProgressData.loading) {
              this.$success(`入库完成，已成功入库${successCount}个`);
            }

            this.importProgressData.loading = false;
            this.importProgressData.successCount = successCount;
            this.importProgressData.total = total;
          } else {
            this.importProgressData.loading = false;
            this.importProgressData.showProgress = false;
            this.$errorTip(res.message || "导入失败");
          }
        })
        .catch(err => {
        });
    },
    importResult(row, index){
      if (this.importProgressData.loading) {
        return this.$warn("请等待当前入库执行完成，再进行操作");
      }
      this.importProgressData.loading = true;
      recordService.imports(row.id).then(res => {
        if(res.status == 200){
          const resData = getObject(res.data);
          this.recordId = resData.id;
          this.$success(`操作成功`);
          this.getImportProgress();
        }else{
          this.$errorTip(res.message || "导入失败");
          this.importProgressData.loading = false;
        }
      }).catch(err => {
        this.importProgressData.loading = false;
        this.$error("导入失败", err);
      });
    },
    zoom() {
      const { discoverCollapse } = this.$refs;
      const discoverCollapseDom = discoverCollapse.$el;
      this.$zoom({
        zoomDom: discoverCollapseDom,
        cb: ({ zoomTarget }) => {
          zoomTarget.classList.add("hite-collapse");
        },
      });

      this.discoverInfoZoom = true;
      this.showDiscoverColl();
    },
    zoomOut() {
      this.$zoomOut();

      this.discoverInfoZoom = false;
      this.showDiscoverColl();
    },
    showDiscoverColl() {
      const discoverIndex = this.collapseValue.findIndex(
        (name) => this.DISCOVER_NAME === name
      );
      const opening = discoverIndex > -1;

      if (!opening) {
        this.collapseValue.push(this.DISCOVER_NAME);
      }
    },
    clickDiscoverHeader(e) {
      if (this.discoverInfoZoom) {
        e.stopPropagation();
        e.preventDefault();
      }
    },
    batchImport(){
      if (this.importProgressData.loading) {
        return this.$warn("请等待当前入库执行完成，再进行操作");
      }

      let selection = this.$refs.table.getSelection();
      let arr = [];
      if(selection.length == 0) {
        this.$warn("请选择需要入库的数据!");
        return;
      }
      for(let s of selection){
        arr.push(s.id);
      }

      this.importProgressData.loading = true;

      recordService.imports(arr).then(res => {
        if(res.status == 200){
          this.$success(`操作成功`);
          const resData = getObject(res.data);
          this.recordId = resData.id;
          this.getImportProgress();
        }else{
          this.importProgressData.loading = false;
          this.$errorTip(res.message || "导入失败");
        }
      }).catch(err => {
        this.importProgressData.loading = false;
        this.$error("导入失败", err);
      });
    },
    openMonacoDialog({ row }) {
      const { label, ip } = row;
      let title = "";

      if (label) {
        title += `${label}`;
      }

      if (ip) {
        title += `(${ip})`;
      }

      this.monacoEditorConfig.title = title;
      this.monacoEditorConfig.text = JSON.stringify(row, null, 4);
      this.monacoEditorConfig.visible = true;
    },
    closeMonacoDialog() {
      this.monacoEditorConfig = getMonacoEditorConfig();
    },
    async exportExecuteLog() {
      const { action } = await this.$commonHiteConfirm({
        text: "确认导出执行日志吗?",
      });
      if (action === "cancel") return;

      if (this.messages.length === 0) {
        return this.$warn("没有可导出的执行日志");
      }

      const text = this.messages
        .map((item) => {
          return `${this.__formatTime(item.time)}: ${item.message}`;
        })
        .join("\n");
      const filename = `${this.record.name}-执行日志`;

      this.$downloadTXT({ filename, text });
    },
    handleCurrentChange(val) {
      this.tableLoaded = false;
      this.tableConfig.columns = getTableColumns(val?.metaClass)
      this.$nextTick(() => {
        let data = this.$refs.tree.getCurrentNode();
        let node = this.$refs.tree.getNode(data);
        if (node != null) {
          this.tableLoaded = true;
          this.formName = this.__getMetaForm(node.data.metaClass, "RESOURCE", "config");
        }
      });
    },
    showPlan(){
    },
    closeDiscoveryParamsDialog() {
      this.discParamsDlCfg = getDiscParamsDlCfg();
    },
  },
  watch: {
    current(val, oldVal) {
      oldVal = getObject(oldVal);
      const isMetaChange = val.metaClass !== oldVal.metaClass;

      // meta是否改变
      if (isMetaChange) {
        this.handleCurrentChange(val);
      } else {
        // meta没有改变，那么对比total，是否改变
        // count改变的话请求
        const isCountChange = val.count !== oldVal.count;
        const isZeroCount = val.count === 0;
        if (isCountChange || isZeroCount || this.record.status === "succeed") {
          this.handleCurrentChange(val);
        }
      }
    },
    "record.name": {
      handler: debounce(function (val) {
        if (this.mode === 'router') {
          const { path } = this.$route;
          this.$updateVisitedView({
            path,
            subTitle: val,
          });
        }
      }, 300),
      immediate: true,
    },
  },
};
