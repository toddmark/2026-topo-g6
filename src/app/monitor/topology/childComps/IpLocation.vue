<template>
  <div>
    <hite-dialog title="IP定位" :visible.sync="ipTableVisible" width="1200px" @close="closeIpTableDialog">
      <div class="dialog-wrapper">
        <div class="dialog-table" :style="{'padding-bottom': (!ipPage || ipPage.length == 0)? '10px': '0px'}">
          <div class="search-wrapper" style="display: flex; align-items: center; justify-content: flex-start;">
            <hite-input placeholder="关键字查询" v-model="ipFilter" class="search-input" style="width: 350px" @keyup.enter.native="getIpPage">
              <div class="search-suffix" slot="suffix">
                <i class="iconfont" style="width: 14px; height: 14px; opacity: 0.6; filter: alpha(opacity=60);" :style=" $$theme == 'dark'? 'color: #FFFFFF': 'color: #8C8C8C'">&#xe683;</i>
              </div>
            </hite-input>
            <hite-button @click="getIpPage" style="height: 32px; margin-left: 8px;">搜索</hite-button>
          </div>
          <hite-static-table
            ref="ipTable"
            :value="ipPageCopy.slice((ipTableConfig.pageNum - 1) * ipTableConfig.pageSize, ipTableConfig.pageNum * ipTableConfig.pageSize)"
            :config="ipTableConfig"
            @sortChange="ipTableSortChange"
          >
            <template v-slot:row="data">
              <template v-if="data.column.name == 'ips'">
                <span class="ip-name-cell" v-if="data.row.ips && data.row.ips.filter(ip => ip.ip != null && ip.ip !== '').length > 0">
                  <span class="col-ip" v-for="ip in data.row.ips.filter(ip => ip.ip != null && ip.ip !== '')" :key="ip.ip">
                    {{ ip.ip }}
                  </span>
                </span>
                <span style="margin-left: 6px; color: var(--basic-font-color);" v-else>--</span>
              </template>
            </template>
          </hite-static-table>
          <div class="ip-table-pagination" v-if="ipPage && ipPage.length > 0">
            <el-pagination
              @size-change="ipTableSizeChange"
              @current-change="ipTableCurrentChange"
              :current-page.sync="ipTableConfig.pageNum"
              :page-sizes="[10, 20, 50, 100]"
              :page-size="ipTableConfig.pageSize"
              small
              layout="total, sizes, prev, pager, next, jumper"
              :total="ipTableConfig.total"
              popper-class="select_bottom"
            >
            </el-pagination>
          </div>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeIpTableDialog">关闭</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script>
import resourceService from '@/api/cmdb/resourceService.js';
import {
  executeAnimation
} from "@/app/monitor/topology/g6Assets/utils";
export default {
  name: "IpLocationDialog",

  components: {
    
  },

  props: {
    topoRef: {},
  },

  data() {
    return {
      ipFilter: '',
      ipTableVisible: false,
      ipTableConfig: {
        selectMode: false,
        tableHeight: 408,
        columns: [
          { name: "metaClass", label: "资源类型", type: 'meta', width:150, widthFixed: true},
          { name: "label", label: "资源名称", width:150},
          { name: "ip", label: "管理IP", type:"ip", width:160, widthFixed: true},
          { name: "ips", label: "IP地址", type: "template", width:300, sortable:false },
        ],
        operation: {
          width: 98,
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
            {
              name: "searchNode",
              label: "图元定位",
              icon: "&#xe6b3;",
              act: this.searchNode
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
    };
  },
  watch: {
  },

  mounted() {},

  methods: {
    confirmSync() {
      this.$emit("updateTopoConfig", this.form);
      this.ipTableVisible = false;
    },
    closeSync() {
      this.ipTableVisible = false;
    },
    openIpTableDialog(ipFilter) {
      this.ipFilter = ipFilter ||''
      this.ipTableConfig.pageNum = 1
      this.ipTableConfig.pageSize = 10
      this.ipTableConfig.colName = ''
      this.ipTableConfig.orderRank = ''
      this.ipPage = []
      this.ipPageCopy = []
      this.ipTableVisible = true
      if(this.ipFilter != null && this.ipFilter !== '') {
        const dotReg = /^[\.]+$/
        const reg = /^[0-9\.]+$/
        if(!dotReg.exec(this.ipFilter) && reg.exec(this.ipFilter)) {
          this.getIpPage()
        }
      }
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
      if(this.ipFilter == null || this.ipFilter === '') {
        this.$warn("请输入IP搜索条件!");
        return
      }
      const dotReg = /^[\.]+$/
      if(dotReg.exec(this.ipFilter)) {
        this.$warn("IP搜索条件不能全是'.'");
        return
      }
      const reg = /^[0-9\.]+$/
      if(!reg.exec(this.ipFilter)) {
        this.$warn("IP搜索条件只能输入数字和'.'");
        return
      }
      resourceService.searchByIp(this.ipFilter).then(res => {
        if(res.status == 200) {
          if(res.data) {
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
      if(!sort) {
        return
      }
      this.colName = sort.column
      this.orderRank = sort.order
      this.orderPage(this.physicalPageCopy, this.physicalOrderColName, this.physicalOrderRank)
    },
    orderPage(page, orderColName, orderRank) {
      if(page.length > 0) {
        page.sort((a, b) => {
          if(orderRank === 'desc') {
            if(Number.isNaN(Number(b[orderColName]))) {
              return (b[orderColName] + '').localeCompare(a[orderColName] + '')
            } else {
              return b[orderColName] - a[orderColName]
            }
          } else {
            if(Number.isNaN(Number(a[orderColName]))) {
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
      if(formName === 'perf_default') {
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
    searchNode(row) {
      const node = this.topoRef.graph.find('node', node => node.getModel().resourceId === row.id)
      if(!node) {
        this.$message.error("资源不在该拓扑中!");
        return
      }
      this.closeIpTableDialog()
      this.topoRef.graph.getNodes()?.map(item => {
        item.setState("selected", false);
        item.update({});
      });
      node.setState("selected", true);
      executeAnimation(node, this.topoRef.graph);
      // this.$emit('searchNode', row)
    }
  },
};
</script>

<style lang="scss" scoped>
.content {
  padding: 20px;
  height: 400px;
}
.sync-setting-resource {
  ::v-deep .el-cascader-menu__wrap {
    height: 304px;
  }
}
</style>
