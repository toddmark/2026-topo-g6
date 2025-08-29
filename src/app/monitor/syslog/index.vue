<template>
  <div class="container trap-container">
    <left-right-template :leftWidth="260" height="100%">
      <div class="leftsideBody" slot="leftside">
        <div class="search-wrapper">
          <hite-input placeholder="关键字查询" v-model="filterText" class="search-input">
            <div class="search-suffix" slot="suffix">
              <i class="iconfont" style="width: 14px; height: 14px; opacity: 0.6; filter: alpha(opacity=60);" :style=" $$theme == 'dark'? 'color: #FFFFFF': 'color: #8C8C8C'">&#xe683;</i>
            </div>
          </hite-input>
        </div>
        <div class="tree-wrapper">
          <hite-tree class="filter-tree" :data="treeData" :props="defaultProps" :highlight-current="true"
            :expand-on-click-node="false" node-key="name" default-expand-all :filter-node-method="(value, data, node) => this.$filterNode(value, data, node, defaultProps.label)"
            @current-change="nodeClick" ref="tree">
          </hite-tree>
        </div>
      </div>
      <div class="rightsideBody" slot="rightside">
        <div class="right-flexible-wrapper">
          <hite-main-table v-if="showTable" ref="table" v-model="tableConfig" :page="page" @load="queryList">
            <template #headers>
              <hite-button key="batchDel" @click="batchDelTrap" permission="monitor:syslog:del">删除</hite-button>
              <hite-button key="clear" :loading="clearBtnLoading" @click="clear" permission="monitor:syslog:del">清空</hite-button>
            </template>
            <template v-slot:row="data">
              <template v-if="data.column.name =='manageIp'">
                <a
                  @click="toResourceView(data.row)"
                  style="color:#18AFFF" v-if="data.row.manageIp != null && data.row.manageIp !== '' ">
                  {{ data.row.manageIp}}
                </a>
                <span v-else>{{ data.row.ip }}</span>
              </template>
            </template>
          </hite-main-table>
        </div>
      </div>
    </left-right-template>
    <hite-beeper type="websocket" topics="monitor_syslog_change" @beep="refreshData"></hite-beeper>
  </div>
</template>

<script>
import syslogSettingService from "@/api/monitor/syslogSettingService.js";
import filterUtils from "@/utils/filterUtils";
import { syslogLevel, syslogType } from "../moSetting/sampling/constant";
import { getArray } from "@/utils/index";
import { clear } from "./utils/request";

export default {
  name: "syslog",
  components: {},
  computed: {},
  data() {
    return {
      filterText: '',
      treeData: [],
      defaultProps: {
        children: 'child',
        label: function(data, node) {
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
        // refresh: {
        //   topics: ""
        // },
        columns: [
          {
            name: "content",
            label: "日志内容",
            width: 200,
            sortable: false,
            search: false,
            type: "router",
            router: { name: "syslogDetail", params: "id" }
          },
          {
            name: "manageIp",
            label: "管理IP",
            type: "template", width: 150, dataType:"IP", widthFixed: true,
            hidden: () => {
              return !this.config.resourceClass
            }
          },
          {
            name: "ip",
            label: "IP",
            width: 180,
            hidden: () => {
              return this.config.resourceClass
            }
          },
          {
            name: "resourceClass",
            label: "资源类型",
            type: "meta",
            width: 150,
            widthFixed: true,
          },
          {
            name: "collectTime",
            label: "接收时间",
            type: Date,
            width: 180,
            widthFixed: true,
          },
          {
            name: "type",
            label: "类型",
            width: 100,
            type: "enum",
            options: syslogType.map((item, index) => ({ value: index, label: item })),
            widthFixed: true,
          },
          {
            name: "level",
            label: "等级",
            width: 100,
            type: "enum",
            options: syslogLevel.map((item, index) => ({ value: index, label: item })),
            widthFixed: true,
          },
        ],
        operation: {
          width: 60,
          actions: [
            { name: "del", label: "删除", icon: "delete", permission: "monitor:syslog:del", act: this.delSyslog },
          ],
        },
        sort: { column: "id", order: "desc" },
      },
      clearBtnLoading: false,
      page: [],
      currentNode: null,
      multipleSelection: [],
      syslogLevel,
      syslogType,
    };
  },
  watch: {
    filterText(val) {
      this.$refs.tree.filter(val);
    },
  },
  created() {
    this.refreshTree().then(res => {
      if(this.treeData && this.treeData.length > 0) {
        this.currentNode = this.treeData[0];
        const firstName = this.treeData[0].name
        if(firstName != null && firstName != '' && firstName != "-1") {
          this.config.resourceClass = []
          this.config.filters = []
          this.addMetaClass(firstName, this.config.resourceClass)
        } else if(firstName == "-1") {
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
      return syslogSettingService.getSyslogTree().then(res => {
        if(res.status === 200) {
          const data = res.data.child
          this.treeData = []
          if(data && data.length > 0) {
            let otherItem = null
            for(let i = 0; i < data.length; i++) {
              const item = data[i]
              if(item.name == 'Resource') {
                this.treeData = this.sortTreeData(item.child);
              } else if(item.name == '-1') {
                otherItem = item
              }
            }
            if(otherItem != null && otherItem.count > 0) {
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

      data.sort(function(a, b) {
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
    queryList(config) {
      if(!config) {
        config = {filters: []}
      }
      config.filters = filterUtils.andFilters(config.filters, this.config.filters);
      config = {resourceClass: this.config.resourceClass, ...config}
      syslogSettingService.syslogList(config).then((res) => {
        if (res.status == 200) {
          this.page = res.data.rows.map((item) => {
            const { resourceClass, ip } = item;
            let _resourceLabel = '';

            if (resourceClass) {
              _resourceLabel += `${resourceClass}`;
            }

            if (ip) {
              _resourceLabel += `[${ip}]`;
            }

            item._resourceLabel = _resourceLabel;

            return item;
          });
          this.tableConfig.total = res.data.total;
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      });
    },
    delSyslog(row) {
      this.$hiteConfirm("确认删除吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          syslogSettingService.deleteSyslog([row.id]).then((res) => {
            if (res.status === 200) {
              this.$deleteInfo(res.data);
              this.refreshData();
            } else {
              // this.$message({
              //   message: "删除失败:" + res.message,
              //   type: "error",
              // });
              this.$errorTip("删除失败:" + res.message);
            }
          });
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "已取消操作",
          });
        });
    },
    batchDelTrap() {
      let selection = this.$refs.table.getSelection();
      if (selection.length == 0) {
        this.$message({
          message: "请至少选择一条记录，再批量删除",
          type: "warning",
        });
        return;
      }
      this.$hiteConfirm("确认删除吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        this.multipleSelection = selection.map((item) => item.id);
        syslogSettingService
          .deleteSyslog(this.multipleSelection)
          .then((res) => {
            if (res.status === 200) {
              this.$deleteInfo(res.data);

              const selectionLength = selection.length;
              const pageLength = this.page.length;
              const ifDeleteAllInCurrentPage = selectionLength === pageLength;
              const ifNotFirstPage = this.tableConfig.pageNum > 1;
              const totalPage = Math.ceil(this.tableConfig.total / this.tableConfig.pageSize);
              const ifLastPage = this.tableConfig.pageNum === totalPage;

              if (ifDeleteAllInCurrentPage && ifLastPage && ifNotFirstPage) {
                this.tableConfig.pageNum--;
              }

              this.refreshData();
            } else {
              // this.$message({
              //   message: "删除失败:" + res.message,
              //   type: "error",
              // });
              this.$errorTip("删除失败:" + res.message);
            }
          })
          .catch(() => {
            this.$message({
              type: "info",
              message: "已取消操作",
            });
          });
      });
    },
    async clear() {
      const { action } = await this.$commonHiteConfirm({ text: "确认清空Syslog信息吗?" });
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

      if(data.name != null && data.name != '' && data.name != "-1") {
        this.config.resourceClass = []
        this.config.filters = []
        this.addMetaClass(data.name, this.config.resourceClass)
        this.showTable = false;
        this.$nextTick(() => {
          this.showTable = true;
        });
      } else if(data.name == "-1") {
        this.config.resourceClass = null
        this.config.filters = [filterUtils.newFilter({column: "resourceClass", comparison: "IS_N"})]
        this.showTable = false;
        this.$nextTick(() => {
          this.showTable = true;
        });
      }
    },
    addMetaClass(name, arr) {
      arr.push(name)
      let meta = this.__getMetaClass(name)
      if(meta && meta.children && meta.children.length > 0) {
        for (let item of meta.children) {
          this.addMetaClass(item.name, arr)
        }
      }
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
</script>

<style lang="scss">
::v-deep {
  .leftsideBody {
    .tree-wrapper {
      flex: 1;
      overflow: auto;

      .filter-tree {
        background-color: transparent;
      }
    }
  }
}
</style>
