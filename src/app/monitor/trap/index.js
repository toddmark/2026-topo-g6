import trapSettingService from '@/api/monitor/trapSettingService.js';
import filterUtils from "@/utils/filterUtils";
import {getArray} from "@/utils/index";
import { getAllLeafNodes } from "@/utils/tree";
import { clear } from "./utils/request";

export default {
  name: 'trap',
  components: {},
  computed: {
    tableTab() {
      if(this.config.resourceClass == null || this.config.resourceClass == '') {
        return this.otherTableConfig
      }
      return this.tableConfig
    }
  },
  data() {
    return {
      filterText: '',
      treeData: [],
      defaultProps: {
        children: 'child',
        label: function (data, node) {
          return data.label + "(" + data.count + ")"
        }
      },
      showTable: false,
      config: {
        resourceClass: null,
        filters: []
      },
      tableConfig: {
        selectMode: "multi",
        columns: [
          {name: "label", label: "主题", type: "router", width: 220, router: {name: "trapDetail", params: "id"}},
          {
            name: "manageIp",
            label: "管理IP",
            type: "template",
            width: 150,
            dataType:"IP",
            widthFixed: true,
          },
          {name: "resourceClass", label: "资源类型", type: "meta", width: 120, widthFixed: true},
          {name: "collectTime", label: "接收时间", type: Date, width: 180, widthFixed: true},
        ],
        operation: {
          width: 60,
          actions: [
            {name: "del", label: "删除", icon: "delete", permission: "monitor:trap:del", act: this.delTrap}
          ]
        },
        sort: {column: 'id', order: 'desc'},
      },
      otherTableConfig: {
        selectMode: "multi",
        columns: [
          {name: "label", label: "主题", type: "router", width: 220, router: {name: "trapDetail", params: "id"}},
          {
            name: "ip",
            label: "IP",
            width: 150,
            widthFixed: true,
          },
          {name: "collectTime", label: "接收时间", type: Date, width: 180, widthFixed: true},
        ],
        operation: {
          width: 60,
          actions: [
            {name: "del", label: "删除", icon: "delete", permission: "monitor:trap:del", act: this.delTrap}
          ]
        },
        sort: {column: 'id', order: 'desc'},
      },
      page: [],
      multipleSelection: [],
      dialogSettingTrapVisible: false,
      settingTrapForm: {
        trap_validity: 31
      },
      clearBtnLoading: false,
      currentNode: null,
      settingTrapFormLoading: false,
      settingTrapRules: {
        trap_validity: { required: true, message: "不能为空", trigger: "change" },
      }
    }
  },
  watch: {
    filterText(val) {
      this.$refs.tree.filter(val);
    },
  },
  created() {
    this.refreshTree().then(res => {
      if (this.treeData && this.treeData.length > 0) {
        this.currentNode = this.treeData[0];
        const firstName = this.treeData[0].name
        if (firstName != null && firstName != '' && firstName != "-1") {
          this.config.resourceClass = []
          this.config.filters = []
          this.addMetaClass({ node: this.treeData[0] });
        } else if (firstName == "-1") {
          this.config.resourceClass = null
          this.config.filters = [filterUtils.newFilter({column: "resourceClass", comparison: "IS_N"})]
        }
        this.showTable = true
        this.$nextTick(() => {
          this.$refs.tree.setCurrentKey(firstName);
        })
      } else {
        this.showTable = true
      }
    })
  },
  methods: {
    refreshTree() {
      return trapSettingService.getTrapTree().then(res => {
        if (res.status === 200) {
          const data = res.data.child
          this.treeData = []
          if (data && data.length > 0) {
            let otherItem = null
            for (let i = 0; i < data.length; i++) {
              const item = data[i]
              if (item.name == 'Resource') {
                this.treeData = this.sortTreeData(item.child);
              } else if (item.name == '-1') {
                otherItem = item
              }
            }
            if (otherItem != null && otherItem.count > 0) {
              this.treeData.push({
                name: "-1",
                label: "其它",
                count: otherItem.count
              })
            }
          }
        } else {
          this.$errorTip(res.message);
        }
      })
    },
    sortTreeData(data) {
      data = getArray(data);

      data.sort(function (a, b) {
        return a.sortIndex - b.sortIndex
      });

      return data.reduce((list, item) => {
        if (item.count > 0) {
          item.child = this.sortTreeData(item.child);
          list.push(item);
        }

        return list;
      }, []);
    },
    queryTrapList(config) {
      if (!config) {
        config = {filters: []}
      }
      config.filters = filterUtils.andFilters(config.filters, this.config.filters);
      config = {resourceClass: this.config.resourceClass, ...config}
      trapSettingService.queryTrapList(config).then(res => {
        if (res.status == 200) {
          this.page = res.data.rows
          if(this.config.resourceClass == null || this.config.resourceClass == '') {
            this.otherTableConfig.total = res.data.total
          } else {
            this.tableConfig.total = res.data.total
          }
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    delTrap(row) {
      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        trapSettingService.deleteTrap([row.id]).then(res => {
          if (res.status === 200) {
            this.$deleteInfo(res.data);
            this.refreshData();
          } else {
            // this.$message({
            //   message: '删除失败:'+res.message,
            //   type: 'error'
            // });
            this.$errorTip("删除失败:" + res.message);
          }
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })
      })
    },
    batchDelTrap() {
      let selection = this.$refs.table.getSelection();
      if (selection.length == 0) {
        this.$message({
          message: '请至少选择一条记录，再批量删除',
          type: 'warning'
        });
        return
      }
      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.multipleSelection = selection.map(item => item.id);
        trapSettingService.deleteTrap(this.multipleSelection).then(res => {
          if (res.status === 200) {
            this.$deleteInfo(res.data);

            const selectionLength = selection.length;
            const pageLength = this.page.length;
            const ifDeleteAllInCurrentPage = selectionLength === pageLength;
            if(this.config.resourceClass == null || this.config.resourceClass == '') {
              const ifNotFirstPage = this.otherTableConfig.pageNum > 1;
              const totalPage = Math.ceil(this.otherTableConfig.total / this.otherTableConfig.pageSize);
              const ifLastPage = this.otherTableConfig.pageNum === totalPage;

              if (ifDeleteAllInCurrentPage && ifLastPage && ifNotFirstPage) {
                this.otherTableConfig.pageNum--;
              }
            } else {
              const ifNotFirstPage = this.tableConfig.pageNum > 1;
              const totalPage = Math.ceil(this.tableConfig.total / this.tableConfig.pageSize);
              const ifLastPage = this.tableConfig.pageNum === totalPage;

              if (ifDeleteAllInCurrentPage && ifLastPage && ifNotFirstPage) {
                this.tableConfig.pageNum--;
              }
            }

            this.refreshData();
          } else {
            // this.$message({
            //   message: '删除失败:'+res.message,
            //   type: 'error'
            // });
            this.$errorTip("删除失败:" + res.message);
          }
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      })
    },
    async clear() {
      const { action } = await this.$commonHiteConfirm({ text: "确认清空Trap信息吗?" });
      if (action === "cancel") return;

      this.clearBtnLoading = true;
      const { success, message } = await clear();
      this.clearBtnLoading = false;

      if (success) {
        this.$success("清空操作成功");
        this.refreshData();
      } else {
        this.$errorTip("清空操作失败:" + message);
      }
    },
    nodeClick(data, node) {
      this.currentNode = data;
      if (data.name != null && data.name != '' && data.name != "-1") {
        this.config.resourceClass = []
        this.config.filters = []
        this.addMetaClass({ node: data });
        this.tableConfig.pageNum = 1;
        this.$refs.table.reloadData();
      } else if (data.name == "-1") {
        this.config.resourceClass = null
        this.config.filters = [filterUtils.newFilter({column: "resourceClass", comparison: "IS_N"})]
        this.tableConfig.pageNum = 1;
        this.$refs.table.reloadData();
      }
    },
    addMetaClass({ node }) {
      this.config.resourceClass = getAllLeafNodes({
        root: node,
        children: "child",
        format: (node) => node.name,
      });
    },
    refreshData() {
      this.refreshTree()
        .then(() => {
          if(this.currentNode != null && this.currentNode != '') {
            this.$nextTick(() => {
              this.$refs.tree.setCurrentKey(this.currentNode.name);
            })
          }
        });
      this.$refs.table.reloadData();
    },
    settingTrap() {
      this.settingTrapFormLoading = true
      this.dialogSettingTrapVisible = true
      trapSettingService.getSetting().then(res => {
        if (res.status == 200) {
          this.settingTrapFormLoading = false
          if(res.data.trap_validity == null) {
            this.settingTrapForm.trap_validity = 31
          } else {
            this.settingTrapForm.trap_validity = res.data.trap_validity
          }
        } else {
          this.$errorTip(res.message)
        }
      })
    },
    closeSettingTrapDialog() {
      this.dialogSettingTrapVisible = false
      this.settingTrapForm.trap_validity = 31
    },
    confirmSettingTrap() {
      trapSettingService.updateSetting(this.settingTrapForm).then(res => {
        if (res.status === 200) {
          this.$message({
            message: "保存成功",
            type: 'success'
          });
          this.closeSettingTrapDialog()
        } else {
          this.$errorTip("保存失败:" + res.message);
        }
      })
    },
    async toResourceView(row) {
      const formName = this.__getMetaForm(row.resourceClass, "RESOURCE", "config");

      const { resourceStatus, res } = await this.$isResourceDeleted({
        form: formName,
        id: row.resourceId,
      });

      if (resourceStatus === "exist") {
        this.$toPage({name: 'resourceView', params:{meta: row.resourceClass, template: 'resource', id: row.resourceId}});
      } else if (resourceStatus === "deleted") {
        this.$message.warning("该资源已删除");
      } else if (resourceStatus === "requestFailed") {
        this.$error("读取资源失败", res);
      }
    }
  },
};
