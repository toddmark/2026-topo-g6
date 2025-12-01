import resourceService from '@/api/cmdb/resourceService.js';
import formService from '@/api/form/formService.js';
import formDataService from "@/api/form/formDataService.js";
import discoveryMixin from "@/app/resource/db/discoveryMixin.js"
import { getArray } from "@/utils/index";
import ResourcePerformanceView from "@/app/monitor/topology/childComps/ResourcePerformanceView.vue";
import { filterTree } from "@/utils/tree";
import { downloadResource } from "./utils/request";

export default {
  props: {
  },
  mixins: [discoveryMixin],
  components: {
    ResourcePerformanceView,
  },
  computed: {
    showExport() {
      return this.$isShowExportButton({
        currentNode: this.currentNode,
        currentName: this.current,
      });
    },
    fileName() {
      return this.__getMetaLabel(this.current);
    },
  },
  created() {
  },
  mounted() {
    this.cacheHosts().then(() => {
      this.refreshTree(true)
    })
  },
  data() {
    return {
      filterText: "",
      treeProps: { children: 'children', label: (data) => { return data.label + " (" + data.count + ")" } },
      metaTree: null,
      tableLoaded: false,
      current: "",
      currentNode: null,
      searchedModel: null, // 当前搜索的model
      formName: "",
      page: [],
      tableConfig: {},
      btnLoading: false,
      hosts: {},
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
              validate: (row, index) => {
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
      ignore: 'macDevice,hubDevice,Subnet',
      hideZeroLeafNode: true,
      treeDataCopy: []
    }
  },
  methods: {
    // Excel导出时的单元格样式回调函数
    exportExcelGetCellStyle({ columnName, column, value, row }) {
      // 管理状态列：启用(绿色#339f28)，停用(红色#F84040)
      if (columnName === 'monitorState' || column.name === 'monitorState') {
        const fontColor = value === '启用' ? 'FF339F28' : 'FFF84040';
        return {
          font: {
            color: { argb: fontColor },
            bold: false
          }
        };
      }
      // 运行状态列：在线(绿色#339f28)，离线(红色#F84040)，未知(灰色#979797)
      else if (columnName === 'workingState' || column.name === 'workingState') {
        const fontColor = value === '在线' ? 'FF339F28' :
                        value === '离线' ? 'FFF84040' : 'FF979797';
        return {
          font: {
            color: { argb: fontColor },
            bold: false
          }
        };
      }
      // 可以在这里添加其他列的样式逻辑
      return null;
    },

    // Excel导出时的列宽计算回调函数
    exportExcelGetColumnWidth({ headers, columns }) {
      const columnWidths = {};

      // 为连续运行时长列设置固定宽度
      const runtimeColumn = headers.find(h => h.header === '连续运行时长' || h.key === 'runtime');
      if (runtimeColumn) {
        columnWidths[runtimeColumn.key] = 20; // 设置固定宽度为20个字符
      }

      // 可以在这里添加其他列的宽度计算逻辑
      return columnWidths;
    },

    // Excel导出时的模板回调函数
    exportExcelTemplate(args = {}) {
      const { column, row } = args;

      if (column.name === "hostId") {
        return row.hostLabel;
      }
    },

    refreshTree(isInit = false) {
      resourceService.tree("Resource", this.ignore).then(res => {
        if (res.status == 200) {
          if (res.data != null && res.data.length > 0) {
            this.treeDataCopy = res.data
            if (isInit) {
              this.initTree(JSON.parse(JSON.stringify(this.treeDataCopy)))
            } else {
              this.paintTree(JSON.parse(JSON.stringify(this.treeDataCopy)));
            }
            if (this.current == null || this.current === '') {
              this.current = this.metaTree[0].name;
            } else if (!this.$store.getters.resourceMeta[this.current]) {
              this.current = this.metaTree[0].name;
            }
            this.$nextTick(() => {
              if (this.current) {
                this.$refs.tree.setCurrentKey(this.current);
                this.$nextTick(() => {
                  this.currentNode = this.$refs.tree.getNode(this.current)

                  // 如果当前节点不存在，说明当前节点被删除了，需要重新设置当前节点
                  if (!this.currentNode) {
                    this.current = this.metaTree[0].name;
                    this.currentNode = this.$refs.tree.getNode(this.current)
                  }
                })
              }
            });
          }
        } else {
          // this.$message.error(res.message);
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
      const filteredTree = filterTree({
        root: arr,
        ifDeleteEmptyChildren: false,
        condition: ({ node, level, parent }) => {
          // 如果该节点的父节点被设置为隐藏子节点
          if (parent?.settings?.hidden) {
            return false;
          } else if (
            temp["cmdb:resource:" + node.name + ":view"] ||
            this.$ifLikeAdministrator()
          ) {
            // 有权限
            // 如果是第一层，直接返回true
            if (level === 1) {
              return true;
            } else {
              if (
                node.count > 0 ||
                !this.hideZeroLeafNode ||
                node.name === "Subnet"
              ) {
                return true;
              } else {
                return false;
              }
            }
          } else {
            return false;
          }
        },
      });

      return filteredTree;
    },
    alterTreeDataProp(oldTreeChildren, newTreeChildren) {
      if (!oldTreeChildren) {
        oldTreeChildren = []
      }
      if (oldTreeChildren.length == 0) {
        oldTreeChildren.splice(0, 0, ...newTreeChildren);
        return
      } else if (!newTreeChildren || newTreeChildren.length == 0) {
        oldTreeChildren.splice(0, oldTreeChildren.length)
        return
      }
      let oldNames = oldTreeChildren.map(child => child.name) || []
      let newNames = newTreeChildren.map(child => child.name) || []

      let oldRemoveNames = oldNames.filter(oldName => !newNames.includes(oldName))
      let newAddNames = newNames.filter(newName => !oldNames.includes(newName))

      // 1、先删除
      for (let i = oldTreeChildren.length - 1; i >= 0; i--) {
        if (oldRemoveNames.includes(oldTreeChildren[i].name)) {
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
        if (!newAddNames.includes(oldChild.name)) {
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
      this.current = data.name;
      this.currentNode = node;
    },
    loadPage(model) {
      const newModel = JSON.parse(JSON.stringify(model));
      const filter = [this.__newFilter({ column: "metaClass", comparison: "N_I", params: this.ignore })]
      newModel.filters = this.__andFilters(model.filters, filter)

      this.searchedModel = JSON.parse(JSON.stringify(newModel));

      formDataService.page(this.formName, newModel, this.current).then(res => {
        if (res.status == 200) {
          this.page = res.data.rows;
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
    },
    rowAction(row, index, action) {
      if (action === "discovery") {
        this.openDeviceRefresh(row);
      } else if (action === "config") {
        this.goConfig(row);
      } else if (action === "start") {
        this.start(row, 1);
      } else if (action === "stop") {
        this.stop(row);
      }
    },
    goConfig(row) {
      this.$refs.resourcePerformanceView.openDialog(row.metaClass, row.id, "resource");
    },
    batch(val) {
      let selection = this.$refs.table.getSelection();
      if (selection.length === 0) {
        this.$message({
          message: '请至少选择一条记录',
          type: 'warning'
        });
        return
      }
      if (val) {
        this.start(selection, 2);
      } else {
        this.stop(selection);
      }
    },
    start(row, type) {
      if (type == 1 && row.metaClass === 'PhysicalLink') {
        if (row.fromPort == null && row.toPort == null) {
          this.$message({
            message: '链路两端没有端口，不可开启管理状态',
            type: 'warning'
          });
          return
        }
      } else if (type == 2 && this.__isMeta(this.current, "Link")) {
        row = row.filter(r => (r.fromPort != null || r.toPort != null))
        if (!row || row.length == 0) {
          this.$message({
            message: '勾选的链路两端都没有端口，不可开启管理状态',
            type: 'warning'
          });
          return
        }
      }
      if (this.btnLoading) return;
      this.btnLoading = true;
      // let data = {id: row.id, metaClass: row.metaClass, monitorState: "1"}
      resourceService.updateStatus("1", row).then(res => {
        if (res.status == 200) {
          this.$refs.table.reloadData();
          this.$success("启用成功");
        } else {
          this.$error("启用失败", res);
        }
      }).catch(err => {
        this.$error("启用失败", err);
      }).finally(() => {
        this.btnLoading = false;
      });
    },
    stop(row) {
      if (this.btnLoading) return;

      this.btnLoading = true;
      // let data = {id: row.id, metaClass: row.metaClass, monitorState: "0"}
      resourceService.updateStatus("0", row).then(res => {
        if (res.status == 200) {
          this.$refs.table.reloadData();
          this.$success("停用成功");
        } else {
          this.$error("停用失败", res);
        }
      }).catch(err => {
        this.$error("停用失败", err);
      }).finally(() => {
        this.btnLoading = false;
      });
    },
    getMonitorStateColor(status) {
      if (status == "1") {
        return "green-column"
      } else {
        return "red-column"
      }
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
    async openResourceViewDialog(row) {
      const formName = this.__getMetaForm(
        row.metaClass,
        "RESOURCE",
        "performance"
      );
      const { resourceStatus, res } = await this.$isResourceDeleted({
        form: formName,
        id: row.id,
      });

      if (resourceStatus === "exist") {
        this.closeIpTableDialog();
        this.$nextTick(() => {
          this.$refs.resourcePerformanceView.openDialog(
            row.metaClass,
            row.id,
            "resource"
          );
        });
      } else if (resourceStatus === "deleted") {
        this.$message.warning("该资源已删除");
      } else if (resourceStatus === "requestFailed") {
        this.$error("读取资源失败", res);
      }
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
          this.formName = this.__getMetaForm(node.data.name, "RESOURCE", "performance");
          this.tableLoaded = false;
          formService.get(this.formName).then(res => {
            if (res.status == 200) {
              let operation = {
                width: 100,
                actions: [
                  { name: "config", label: "资源详情", icon: "setting", act: this.rowAction },
                  {
                    name: "start", label: "启用", icon: "start", act: this.rowAction, permission: "monitor:performance:enable", hide: true, validate: (row, index) => {
                      return row.monitorState == "0";
                    }
                  },
                  {
                    name: "stop", label: "停用", icon: "stop", act: this.rowAction, permission: "monitor:performance:enable", hide: true, validate: (row, index) => {
                      return row.monitorState == "1";
                    }
                  },
                  {
                    name: "discovery",
                    label: "刷新",
                    icon: "&#xe680;",
                    hide: true,
                    act: this.rowAction,
                    validate: this.validateDiscovery
                  },
                ]
              };
              let tableConfig = this.__parseTableConfig(res.data.tableConfig, operation);
              tableConfig.sort = { column: "label", order: "asc" };
              tableConfig.columns.forEach(col => {
                if (col.name === 'monitorState' || col.name === 'workingState' || col.name === 'hostId') {
                  col.type = 'template'
                }
                // if (col.name === "bizBusiness") {
                //   col.hideQuickFilter = true;
                // }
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
