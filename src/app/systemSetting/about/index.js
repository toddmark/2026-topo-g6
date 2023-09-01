import aboutService from "@/api/systemSetting/about/aboutService.js";
export default {
  name: 'about',
  data() {
    return {
      authorizedTable: [],
      authorizedTableConfig: {
        selectMode: "null",
        columns: [
          { name: "total", label: "总节点", search: false },
          { name: "used", label: "已用节点", search: false },
          { name: "remain", label: "剩余节点", search: false }
        ],
        stripe: false,
      },
      form: {

      },
      usedTable: [],
      usedTableConfig: {
        selectMode: "null",
        tableHeight: undefined,
        spanMethod: undefined,
        columns: [
          { name: "resourceClass", label: "类型", type: 'meta', search: false },
          { name: "subResourceClass", label: "子类型", type: 'meta', search: false },
          { name: "used", label: "已用节点", search: false },
          { name: 'sumTotal', label: "合计", search: false }
        ],
        stripe: false,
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
  mounted() {
    window.addEventListener('resize', this.resizeTableHeight)
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.resizeTableHeight)
  },
  methods: {
    resizeTableHeight() {
      const tableHeight = document.querySelector('.resize-table').offsetHeight
      this.usedTableConfig.tableHeight = tableHeight
    },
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
            tableRowSpan.push({
              rowIndex: currIndex,
              rowspan: firstItem.children && firstItem.children.length > 0? firstItem.children.length: 1,
              colspan: 1
            })
            if(firstItem.children && firstItem.children.length > 0) {
              let firstChild = true
              firstItem.children && firstItem.children.forEach(secondItem => {
                if(!firstChild) {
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
              })
            } else {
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
          this.$message.error(res.message);
        }
      })
      this.$nextTick(() => {
        this.resizeTableHeight()
      })
    }
  },
};