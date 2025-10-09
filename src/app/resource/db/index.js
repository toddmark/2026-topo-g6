import resourceService from '@/api/cmdb/resourceService.js';
import formService from '@/api/form/formService.js';
import formDataService from "@/api/form/formDataService.js";
import discoveryMixin from "@/app/resource/db/discoveryMixin.js"
import { getArray } from "@/utils/index";
import DebounceUtil from "@/utils/lodash/debounceUtil";
import metaResource from "@/app/components/meta/resource/index.vue";
import UploadExcel from '@/components/element-admin/UploadExcel/index.vue'
import ImportDialog from "./components/importDialog/index.vue";
import ChangeMetaDialog from "./components/changeMetaDialog/index.vue";
import ImportManagementInfoDialog from "./components/importManagementInfoDialog/index.vue";
import BatchUpdateIconDialog from "./components/batchUpdateIconDialog/index.vue";
import LinkRefresh from "@/app/monitor/topology/childComps/linkRefresh/index.vue";
import {
  getImportDialogConfig,
  getChangeMetaDialogConfig,
  getImportManagementInfoDialogConfig,
  getBatchUpdateIconDialogConfig,
  filterLabel2Key,
  getLabel2KeyForImport,
} from "./utils/config";
import { formatImportList } from "./utils/format";
import { getByIp } from "./utils/request";

// import LinkRefresh from "../childComps/linkRefresh/index.vue";

export default {
  props: {},
  mixins: [discoveryMixin],
  components: {
    metaResource,
    UploadExcel,
    ImportDialog,
    ChangeMetaDialog,
    ImportManagementInfoDialog,
    BatchUpdateIconDialog,
    LinkRefresh,
  },
  computed: {
    notAbstract() {
      return this.current.abstraction == "0";
    },
    showImportManagementInfoBtn() {
      let ifExcludeResourceClass = false;

      if (
        ["hubDevice", "macDevice", "device"].includes(this.current.name) ||
        this.__isMeta(this.current.name, "Link") ||
        this.__isMeta(this.current.name, "Subnet")
      ) {
        ifExcludeResourceClass = true;
      }

      return !ifExcludeResourceClass;
    },
    showImportBtn() {
      let ifIncludeResourceClass = false;
      const hasBtnMeta = ["database", "middleware", "ipDevice", "webcam"];

      if (
        hasBtnMeta.some((resourceClass) =>
          this.__isMeta(this.current.name, resourceClass)
        )
      ) {
        ifIncludeResourceClass = true;
      }

      return ifIncludeResourceClass;
    },
    showExport() {
      if (['network', 'switch', 'ipDevice'].includes(this.current.name)) {
        return true
      } else if (this.currentNode.level == 2 && ['server', 'webcam', 'plc', 'PhysicalLink'].includes(this.current.name)) {
        return true
      } else if (this.currentNode.level == 3 && this.currentNode.parent && ['switch', 'server', 'webcam', 'plc', 'PhysicalLink'].includes(this.currentNode.parent.data.name)) {
        return true
      } else if (
        ["database", "middleware"].some((resourceClass) =>
          this.__isMeta(this.current.name, resourceClass)
        )
      ) {
        return true
      }
      return false
    },
    isShowUpdateIconBtn() {
      const targetMeta = ["ipDevice"].includes(this.current.name);
      return targetMeta;
    },
    isShowChangeMetaBtn() {
      const targetMeta = ["ipDevice", "unknownCam", "unknownSwitch"].includes(
        this.current.name
      );
      return (
        targetMeta &&
        (this.$ifLikeAdministrator() || [
          `cmdb:resource:${this.current.name}:edit`,
        ])
      );
    },
  },
  created() {
    // 500ms内，只执行最后一次，避免socket频繁推送时，导致页面频繁刷新
    this.debounceUtil.add(this.refreshAll, 500);
    this.debounceUtil.add(this.refreshTree, 500);
    this.debounceUtil.add(this.refreshPage, 500);
  },
  mounted() {
    this.cacheHosts().then(() => {
      this.refreshTree(true);
    })
  },
  beforeDestroy() {
    this.debounceUtil.removeAll();
    this.debounceUtil = null;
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
      selectMetaAdd: {
        visible: false,
        meta: '',
        formName: ''
      },
      selectMetaAddRules: {
        meta: [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
      },
      isExport: false,
      exportResourceLoading: false,
      hosts: {},
      importBtnLoading: false,
      importDialogConfig: getImportDialogConfig(),
      changeMetaDialogConfig: getChangeMetaDialogConfig(),
      importManagementInfoDialogConfig: getImportManagementInfoDialogConfig(),
      batchUpdateIconDialogConfig: getBatchUpdateIconDialogConfig(),
      currentSearchModel: {},
      ipFilter: '',
      ipTableVisible: false,
      ipTableConfig: {
        selectMode: false,
        tableHeight: 408,
        columns: [
          { name: "metaClass", label: "资源类型", type: 'meta', width: 150, widthFixed: true },
          { name: "label", label: "资源名称", width: 150 },
          { name: "ip", label: "管理IP", type: "ip", width: 160, widthFixed: true },
          { name: "ips", label: "IP地址", type: "template", width: 300, sortable: false },
        ],
        operation: {
          width: 70,
          actions: [
            {
              name: "resourceView",
              label: "资源详情",
              icon: "&#xe6e4;",
              act: this.toResourceView
            },
            {
              name: "performanceView",
              label: "性能详情",
              icon: "&#xe6e5;",
              act: this.toPerformanceView,
              hide: true,
              validate:(row, index)=>{
                return !this.__isMeta(row.metaClass, "database") && !this.__isMeta(row.metaClass, "middleware") && !this.__isMeta(row.metaClass, "device") && !this.__isMeta(row.metaClass, "Subnet")
              }
            },
          ]
        },
        pageNum: 1,
        pageSize: 10,
        sort: {},
        colName: '',
        orderRank: ''
      },
      ipPage: [],
      ipPageCopy: [],
      hideZeroLeafNode: true,
      treeDataCopy: [],
      debounceUtil: new DebounceUtil(),
    }
  },
  methods: {
    refreshTree(isInit=false) {
      resourceService.tree().then(res => {
        if (res.status == 200) {
          if (res.data != null && res.data.length > 0) {
            this.treeDataCopy = res.data
            if(isInit) {
              this.initTree(JSON.parse(JSON.stringify(this.treeDataCopy)))
            } else {
              this.paintTree(JSON.parse(JSON.stringify(this.treeDataCopy)));
            }
            if (this.current == null) {
              this.current = this.metaTree[0];
            } else if(!this.$store.getters.resourceMeta[this.current.name]) {
              this.current = this.metaTree[0];
            }
            this.$nextTick(() => {
              if (this.current) {
                this.$refs.tree.setCurrentKey(this.current.name);
                this.$nextTick(() => {
                  this.currentNode = this.$refs.tree.getNode(this.current.name)

                  // 如果当前节点不存在，说明当前节点被删除了，需要重新设置当前节点
                  if (!this.currentNode) {
                    this.current = this.metaTree[0];
                    this.currentNode = this.$refs.tree.getNode(this.current.name)
                  }
                })
              }
            });
          }
        } else {
          this.$errorTip(res.message)
        }
      }).catch(err => {
      })
    },
    refreshPage() {
      this.cacheHosts().then(() => {
        this.$refs.table.reloadData()
      })
    },
    refreshAll() {
      this.refreshTree();
      this.repaintTable();
    },
    metaTreeChanges() {
      this.cacheHosts().then(() => {
        this.refreshTree()
      })
    },
    initTree(data) {
      let arr = data[0].children;
      let ps = this.$store.getters.permissions;
      let temp = {};
      for (let p of ps) {
        temp[p] = true;
      }
      this.metaTree = this.walk(arr, temp);
    },
    // 刷新树时，this.metaTree和里面现有节点不能被重新赋值，否则树的之前的操作状态就没了
    paintTree(data) {
      let arr = data[0].children;
      let ps = this.$store.getters.permissions;
      let temp = {};
      for (let p of ps) {
        temp[p] = true;
      }
      const newTreeData = this.walk(arr, temp);
      this.alterTreeDataProp(this.metaTree, newTreeData)
    },
    walk(arr, temp) {
      let res = [];
      if (arr.length > 0) {
        for (let meta of arr) {
          if (meta.settings.hidden) {
            meta.children = []
            res.push(meta);
          } else {
            const hasPermission = temp["cmdb:resource:" + meta.name + ":view"] || this.$ifLikeAdministrator();
            if (hasPermission) {
              const children = meta.children
              if (children && children.length > 0) {
                meta.children = []
                res.push(meta);
                meta.children = this.walk(children, temp);
              } else {
                if(meta.count > 0 || !this.hideZeroLeafNode || meta.name === 'Subnet') {
                  meta.children = []
                  res.push(meta);
                }
              }
            }
          }
        }
      }
      return res;
    },
    alterTreeDataProp(oldTreeChildren, newTreeChildren) {
      if(!oldTreeChildren ) {
        oldTreeChildren = []
      }
      if(oldTreeChildren.length == 0) {
        oldTreeChildren.splice(0, 0, ...newTreeChildren);
        return
      } else if(!newTreeChildren || newTreeChildren.length == 0) {
        oldTreeChildren.splice(0, oldTreeChildren.length)
        return
      }
      let oldNames = oldTreeChildren.map(child => child.name) || []
      let newNames = newTreeChildren.map(child => child.name) || []

      let oldRemoveNames = oldNames.filter(oldName => !newNames.includes(oldName))
      let newAddNames = newNames.filter(newName => !oldNames.includes(newName))

      // 1、先删除
      for(let i = oldTreeChildren.length - 1; i >= 0; i--) {
        if(oldRemoveNames.includes(oldTreeChildren[i].name)) {
          oldTreeChildren.splice(i, 1)
          oldNames.splice(i, 1)
        }
      }
      // 2、再新增新节点
      newAddNames.forEach(oa => {
        const node = newTreeChildren.find(child => child.name === oa)
        oldTreeChildren.push(node)
      })
      // 3、最后按照新数据排序
      const newNameIndex = {}
      newNames.forEach((nn, index) => {
        newNameIndex[nn] = index
      })
      oldTreeChildren.sort((a, b) => newNameIndex[a.name] - newNameIndex[b.name])
      // 对剩余节点数据，进行更新
      oldTreeChildren.forEach((oldChild, index) => {
        if(!newAddNames.includes(oldChild.name)) {
          const newChildData = JSON.parse(JSON.stringify(newTreeChildren[index]))
          Reflect.deleteProperty(newChildData, 'children')
          Object.assign(oldChild, newChildData)
        }
      })
      oldTreeChildren.forEach((oldChild, index) => {
        this.alterTreeDataProp(oldChild.children, newTreeChildren[index].children)
      })
    },
    metaChange(data, node) {
      this.current = data;
      this.currentNode = node
    },
    // 重新渲染表格，否则会存在表格数据更新，但是UI没有更新的问题
    repaintTable() {
      this.tableLoaded = false;
      this.$nextTick(() => {
        this.tableLoaded = true;
      })
    },
    loadPage(model) {
      this.currentSearchModel = JSON.parse(JSON.stringify(model));

      if (!this.isExport) {
        formDataService.page(this.formName, model, this.current.name).then(res => {
          if (res.status == 200) {
            this.page = getArray(res.data?.rows);

            // 物理链路需要特殊处理，有别名时，使用别名显示
            if (this.__isMeta(this.current.name, "PhysicalLink")) {
              this.page.forEach(row => {
                // 存在别名
                if (row.aliasLabel) {
                  // 那么使用别名
                  row.label = row.aliasLabel;
                }
                // 存储label，用于beforeSubmit判断是否变化
                row._originalLabel = row.label;
              })
            }

            this.tableConfig.total = res.data.total;
            this.page.forEach(p => {
              if (Object.hasOwn(p, 'hostId') && p.hostId != null && p.hostId !== '') {
                if (Object.hasOwn(this.hosts, p.hostId)) {
                  this.$set(p, 'hostLabel', this.hosts[p.hostId].label)
                  this.$set(p, 'hostMetaClass', this.hosts[p.hostId].metaClass)
                }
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
      } else {
        this.isExport = false
        const config = { metaClass: this.current.name, ...model }
        this.exportResourceLoading = true
        resourceService.downloadResource(config).finally(() => {
          this.exportResourceLoading = false
        })
      }
    },
    addClick() {
      if (this.notAbstract) {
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
        if (valid) {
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
            this.refreshAll();
          } else {
            this.$error("删除失败", res);
          }
        }).catch(err => {
          this.$error("删除失败", err);
        })
      }).catch(() => {
      })
    },
    batchChangeMeta() {
      const selection = this.$refs.table.getSelection();

      if (selection.length === 0) {
        return this.$warn("请选择需要切换类型的资源!");
      }

      this.openChangeMetaDialog({ list: selection });
    },
    rowAction(row, index, action) {
      //! 这里显然应该用switch更好，忙发布，下次改！
      if (action === "discovery") {
        // this.openResourceDiscovery(row);
        this.openDeviceRefresh(row);
      } else if (action === "edit") {
        this.editAction(row);
      } else if (action === "changeMeta") {
        this.openChangeMetaDialog({ list: [row] });
      } else if (action === "delete") {
        this.$hiteConfirm('确认删除吗?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.deleteAction(row);
        }).catch(() => {
        })
      } else if(action === 'linkRefresh') {
        this.$refs.linkRefresh.showDialog([row.id]);
      }
    },
    editAction(row) {
      this.$toPage({ name: "resourceEdit", params: { id: row.id, meta: row.metaClass } });
    },
    async toResourceView(row) {
      const formName = this.__getMetaForm(row.metaClass, "RESOURCE", "performance");
      const { resourceStatus, res } = await this.$isResourceDeleted({
        form: formName,
        id: row.id,
      });

      if (resourceStatus === "exist") {
        this.closeIpTableDialog()
        this.$nextTick(() => {
          this.$toPage({ name: "resourceView", params: { id: row.id, meta: row.metaClass } });
        })
      } else if (resourceStatus === "deleted") {
        this.$message.warning("该资源已删除");
      } else if (resourceStatus === "requestFailed") {
        this.$error("读取资源失败", res);
      }
    },
    async toPerformanceView(row) {
      const formName = this.__getMetaForm(row.metaClass, "RESOURCE", "performance");
      if (formName === 'perf_default') {
        this.$message.warning(this.__getMetaLabel(row.metaClass) + "不可跳转性能详情页")
        return
      }
      const { resourceStatus, res } = await this.$isResourceDeleted({
        form: formName,
        id: row.id,
      });

      if (resourceStatus === "exist") {
        this.closeIpTableDialog()
        this.$nextTick(() => {
          this.$toPage({ name: "performanceDetail", params: { id: row.id, meta: row.metaClass } });
        })
      } else if (resourceStatus === "deleted") {
        this.$message.warning("该资源已删除");
      } else if (resourceStatus === "requestFailed") {
        this.$error("读取资源失败", res);
      }
    },
    openChangeMetaDialog({ list }) {
      this.changeMetaDialogConfig.visible = true;
      this.changeMetaDialogConfig.list = list;
    },
    closeChangeMetaDialog() {
      this.changeMetaDialogConfig = getChangeMetaDialogConfig();
    },
    deleteAction(row) {
      formDataService.deletes(this.formName, row.id).then(res => {
        if (res.status == 200) {
          this.$success("删除成功");
          this.refreshAll();
        } else {
          // this.$message.error("删除失败:" + res.message);
          this.$errorTip("删除失败:" + res.message);
        }
      }).catch(err => {
        // this.$message.error("删除失败:" + err);
        this.$errorTip("删除失败:" + err);
      })
    },
    async importSuccess(data) {
      const metaClass = this.current.name;
      const label2KeyForImport = getLabel2KeyForImport({
        metaClass,
      });
      const label2Key = filterLabel2Key({
        header: data.header,
        label2Key: label2KeyForImport,
      });
      const results = getArray(data.results);
      const { formatedList } = formatImportList({
        list: results,
        label2Key,
      });
      this.importDialogConfig = getImportDialogConfig({
        label2Key,
        metaClass,
      });
      this.importBtnLoading = true;

      try {
        const { ipList, res, notTargetMetaIpList } = await getByIp({
          list: formatedList,
          metaClass,
        });

        if (res.status === 200) {
          if (notTargetMetaIpList.length > 0) {
            const metaLabel = this.__getMetaLabel(metaClass);
            // 等dialog的dom渲染完再弹出提示，否则提示会在dialog的下面，被dialog遮挡
            setTimeout(() => {
              this.$warn(`导入的资源类型应为${metaLabel}`);
            }, 0);
          }

          this.importDialogConfig.list = ipList;
          this.importDialogConfig.visible = true;
        } else {
          this.$errorTip(res.message || "查询失败");
        }
      } catch (err) {
        console.error(err);
      }

      this.importBtnLoading = false;
    },
    closeImportDialog() {
      this.importDialogConfig = getImportDialogConfig();
    },
    exportResource() {
      this.isExport = true
      this.$refs.table.reloadData()
      this.$nextTick(() => {
        this.isExport = false
      })
    },
    getWorkingStateColor(status) {
      if (status == "online") {
        return "online-color"
      } else if (status == "offline") {
        return "offline-color"
      } else {
        return "unknown-color"
      }
    },
    cacheHosts() {
      let model = {
        ageNum: 1,
        pageSize: 100000,
        sort: {
          column: "updatedTime",
          order: "desc"
        },
        metaClass: "host"
      }
      return resourceService.page(model).then(res => {
        this.hosts = {}
        if (res.status == 200) {
          const hosts = getArray(res.data.rows);
          hosts.forEach(h => {
            this.hosts[h.id] = {
              id: h.id,
              label: h.label,
              metaClass: h.metaClass
            }
          })
        }
      }).catch(() => {
        this.hosts = {}
      })
    },
    openImportManagementInfoDialog() {
      this.importManagementInfoDialogConfig.visible = true;
    },
    closeImportManagementInfoDialog() {
      this.importManagementInfoDialogConfig = getImportManagementInfoDialogConfig();
    },
    openBatchUpdateIconDialog() {
      const selection = this.$refs.table.getSelection();

      if (selection.length === 0) {
        return this.$warn("请选择需要编辑图标的资源!");
      }

      this.batchUpdateIconDialogConfig.visible = true;
      this.batchUpdateIconDialogConfig.list = JSON.parse(
        JSON.stringify(selection)
      );
    },
    closeBatchUpdateIconDialog() {
      this.batchUpdateIconDialogConfig = getBatchUpdateIconDialogConfig();
    },
    openIpTableDialog() {
      this.ipFilter = ''
      this.ipTableConfig.pageNum = 1
      this.ipTableConfig.pageSize = 10
      this.ipTableConfig.colName = ''
      this.ipTableConfig.orderRank = ''
      this.ipPage = []
      this.ipPageCopy = []
      this.ipTableVisible = true
    },
    closeIpTableDialog() {
      this.ipFilter = ''
      this.ipTableConfig.pageNum = 1
      this.ipTableConfig.pageSize = 10
      this.ipTableConfig.colName = ''
      this.ipTableConfig.orderRank = ''
      this.ipPage = []
      this.ipPageCopy = []
      this.ipTableVisible = false
    },
    getIpPage() {
      if (this.ipFilter == null || this.ipFilter === '') {
        this.$warn("请输入IP搜索条件!");
        return
      }
      const dotReg = /^[\.]+$/
      if (dotReg.exec(this.ipFilter)) {
        this.$warn("IP搜索条件不能全是'.'");
        return
      }
      const reg = /^[0-9\.]+$/
      if (!reg.exec(this.ipFilter)) {
        this.$warn("IP搜索条件只能输入数字和'.'");
        return
      }
      resourceService.searchByIp(this.ipFilter).then(res => {
        if (res.status == 200) {
          if (res.data) {
            this.ipPage = res.data
            this.ipPageCopy = JSON.parse(JSON.stringify(this.ipPage))
            this.ipTableConfig.total = this.ipPage.length
          } else {
            this.ipPage = []
            this.ipPageCopy = []
            this.ipTableConfig.total = 0
          }
        } else {
          this.$errorTip(res.message)
        }
      })
    },
    ipTableSortChange() {
      if (!sort) {
        return
      }
      this.colName = sort.column
      this.orderRank = sort.order
      this.orderPage(this.physicalPageCopy, this.physicalOrderColName, this.physicalOrderRank)
    },
    orderPage(page, orderColName, orderRank) {
      if (page.length > 0) {
        page.sort((a, b) => {
          if (orderRank === 'desc') {
            if (Number.isNaN(Number(b[orderColName]))) {
              return (b[orderColName] + '').localeCompare(a[orderColName] + '')
            } else {
              return b[orderColName] - a[orderColName]
            }
          } else {
            if (Number.isNaN(Number(a[orderColName]))) {
              return (a[orderColName] + '').localeCompare(b[orderColName] + '')
            } else {
              return a[orderColName] - b[orderColName]
            }
          }
        })
      }
    },
    ipTableSizeChange(val) {
      this.ipTableConfig.pageSize = val;
      this.ipTableConfig.pageNum = 1;
    },
    ipTableCurrentChange(val) {
      this.ipTableConfig.pageNum = val
    },
    showSwitchChange() {
      this.hideZeroLeafNode = !this.hideZeroLeafNode
      this.paintTree(JSON.parse(JSON.stringify(this.treeDataCopy)))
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
              const actions = [];

              actions.push({
                name: "discovery",
                label: "刷新",
                icon: "&#xe680;",
                hide: true,
                act: this.rowAction,
                validate: this.validateDiscovery
              })

              const linkRefresh = [
                "network",
                "host",
                "terminal",
                "snmpDevice",
                "ipDevice",
                "macDevice",
                "unknownSwitch",
              ];

              if (linkRefresh.some(item => this.__isMeta(this.current.name, item))) {
                actions.push({
                  name: "linkRefresh",
                  label: "链路识别",
                  icon: "&#xe6eb;",
                  permission: ({ row }) => this.$ifLikeAdministrator() || `cmdb:resource:${row.metaClass}:edit`,
                  act: this.rowAction
                })
              }

              actions.push({
                name: "edit",
                label: "编辑",
                icon: "edit",
                permission: ({ row }) => this.$ifLikeAdministrator() || `cmdb:resource:${row.metaClass}:edit`,
                act: this.rowAction
              })

              const ifHasChangeMeta = ['ipDevice', 'device', 'webcam', 'unknownCam'].includes(this.current.name);
              if (ifHasChangeMeta) {
                actions.push({
                  name: "changeMeta",
                  label: "切换类型",
                  icon: "&#xe6bf;",
                  hide: true,
                  permission: ({ row }) => this.$ifLikeAdministrator() || `cmdb:resource:${row.metaClass}:edit`,
                  validate: (row, index) => {
                    return ["ipDevice", "unknownCam", "unknownSwitch"].includes(row.metaClass);
                  },
                  act: this.rowAction
                })
              }

              actions.push({
                name: "delete",
                label: "删除",
                icon: "delete",
                permission: ({ row }) => this.$ifLikeAdministrator() || `cmdb:resource:${row.metaClass}:del`,
                act: this.rowAction
              })

              const totalGap = (actions.length - 1) * 8;
              const totalWidth =  actions.length * 19;
              const paddingWidth = 12 * 2;

              let operation = {
                width: totalGap + totalWidth + paddingWidth,
                actions: actions
              };
              let tableConfig = this.__parseTableConfig(res.data.tableConfig, operation);
              tableConfig.columns.forEach(col => {
                if (col.name === 'workingState' || col.name === 'hostId') {
                  col.type = 'template'
                }
              })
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
