import analysisItemService from '@/api/monitor/analysisItemService.js';
import filterUtils from "@/utils/filterUtils";

export default {
  name: 'analysisItem',
  components: {},
  data() {
    return {
      config: {
        resourceClass: [],
        filters: []
      },
      tableConfig: {
        selectMode: "multi",
        refresh: {
          topics: "fa_analyzer_change"
        },
        columns: [
          {name: "label", label: "名称", type: "router", width: 120, router: {name: "analysisItemDetail", params: "id"}},
          {name: "type", label: "类型", type: "enum", options: [{label: "指标", value: "INDICATOR"}, {label: "数据流", value: "DATA_FLOW"}], width: 120, widthFixed: true},
          {name: "resourceClass", label: "资源类型", type: "meta", width: 120, widthFixed: true},
          {name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true},
        ],
        operation: {
          width: 80,
          actions: [
            {name: "edit", label: "编辑", icon: "edit", act: this.analysisItemEdit},
            {name: "del", label: "删除", icon: "delete", act: this.delAnalysisItem}
          ]
        },
        sort: {column: 'updatedTime', order: 'desc'},
      },
      page: [],
      multipleSelection: [],
    }
  },
  created() {
  },
  methods: {
    queryAnalysisItemList(config) {
      analysisItemService.queryAnalysisItemPage(config).then(res => {
        if(res.status == 200) {
          this.page = res.data.rows
          this.tableConfig.total = res.data.total
        } else {
          this.$errorTip(res.message)
        }
      })
    },
    analysisItemEdit({id}) {
      this.$toPage({
        name: 'analysisItemEdit',
        params: {
          id
        }
      })
    },
    addAnalysisItem() {
      this.$toPage({
        name: 'analysisItemAdd'
      })
    },
    delAnalysisItem(row) {
      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        trapSettingService.deleteTrap([row.id]).then(res => {
          if (res.status === 200) {
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData();
          } else {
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
    batchDelAnalysisItem() {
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

            this.$refs.table.reloadData();
          } else {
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
