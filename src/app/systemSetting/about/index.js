import aboutService from "@/api/systemSetting/about/aboutService.js";
export default {
  name: 'about',
  data() {
    return {
      authorizedTable: [],
      authorizedTableConfig: {
        selectMode: "null",
        columns: [
          { name: "total", label: "总节点", search: false, sortable: false },
          { name: "used", label: "已用节点", search: false, sortable: false },
          { name: "remain", label: "剩余节点", search: false, sortable: false }
        ],
      },
      form: {

      },
      usedTable: [],
      usedTableConfig: {
        selectMode: "null",
        spanMethod: undefined,
        columns: [
          { name: "resourceClass", label: "类型", type: 'meta', search: false, sortable: false },
          { name: "subResourceClass", label: "子类型", type: 'meta', search: false, sortable: false },
          { name: "used", label: "已用节点", search: false, sortable: false },
          { name: 'sumTotal', label: "合计", search: false, sortable: false }
        ],
      },
      version: PRO_VERSION,
      releaseTime: PRO_RELEASE_TIME
    };
  },
  computed: {
  },
  created() {
    this.getData();
  },
  methods: {
    getData() {
      aboutService.queryLicense().then(res => {
        if(res.status == 200){
          this.form = res.data
          
          this.usedTable = []
          const tableRowSpan = []
          let currIndex = 0
          let usedCount = 0
          this.form?.metaCount?.children?.length > 0 && this.form.metaCount.children.forEach(firstItem => {
            usedCount += firstItem.count
            if(firstItem.children && firstItem.children.length > 0) {
              let firstChild = true
              firstItem.children && firstItem.children.forEach(secondItem => {
                // 如果已用节点数据不为0
                if (secondItem.count !== 0) {
                  // 设置第一行的跨行
                  if(firstChild) {
                    const filterLength = firstItem.children.filter((item) => item.count !== 0).length;
                    tableRowSpan.push({
                      rowIndex: currIndex,
                      rowspan: filterLength > 0 ? filterLength : 1,
                      colspan: 1
                    })
                  } else {
                    tableRowSpan.push({
                      rowIndex: currIndex,
                      rowspan: 0,
                      colspan: 0
                    })
                  }
                  this.usedTable.push({
                    resourceClass: firstItem.name,
                    subResourceClass: secondItem.name,
                    used: secondItem.count,
                    sumTotal: firstItem.count
                  })
                  currIndex++
                  firstChild = false
                }
              })
            } else {
              tableRowSpan.push({
                rowIndex: currIndex,
                rowspan: 1,
                colspan: 1
              })
              this.usedTable.push({
                resourceClass: firstItem.name,
                subResourceClass: null,
                used: null,
                sumTotal: firstItem.count
              })
              currIndex++
            }
          })
          this.usedTableConfig.spanMethod = ({ rowIndex, columnIndex }) => {
            if (columnIndex === 0 || columnIndex === 3) {
              const item = tableRowSpan.find(r => r.rowIndex === rowIndex)
              return {
                rowspan: item.rowspan,
                colspan: item.colspan
              }
            }
          }
          this.authorizedTable = [{
            total: this.form.nodeCount,
            used: usedCount,
            remain: this.form.nodeCount - usedCount
          }]
        }else{
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    }
  },
};