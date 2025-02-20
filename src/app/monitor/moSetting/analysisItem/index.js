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
          {name: "type", label: "类型", type: "enum", enum: "fa_analyzer_type", width: 120, widthFixed: true},
          {name: "resourceClass", label: "资源类型", type: "meta", width: 120, widthFixed: true},
          {name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true},
        ],
        operation: {
          width: 80,
          actions: [
            {name: "edit", label: "编辑", icon: "edit", permission: "monitor:faAnalyzer:edit", act: this.analysisItemEdit},
            {name: "del", label: "删除", icon: "delete", permission: "monitor:faAnalyzer:del", act: this.delAnalysisItem}
          ]
        },
        sort: {column: 'updatedTime', order: 'desc'},
      },
      page: [],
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
        analysisItemService.deleteAnalysisItem(row.id).then(res => {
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
        const ids = selection.map(item => item.id).join(',');
        analysisItemService.deleteAnalysisItem(ids).then(res => {
          if (res.status === 200) {
            this.$deleteInfo(res.data);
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
  },
};
