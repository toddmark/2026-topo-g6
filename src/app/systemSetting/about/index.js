import aboutService from "@/api/systemSetting/about/aboutService.js";
export default {
  name: 'about',
  data() {
    return {
      authorizedTable: [{
        total: 500,
        used: 379,
        remain: 121
      }],
      authorizedTableConfig: {
        selectMode: "null",
        columns: [
          { name: "total", label: "总节点", search: false },
          { name: "used", label: "已用节点", search: false },
          { name: "remain", label: "剩余节点", search: false }
        ],
        stripe: false,
      },
      usedTable: [],
      usedTableConfig: {
        selectMode: "null",
        tableHeight: undefined,
        spanMethod: undefined,
        columns: [
          { name: "resourceClass", label: "类型", type: 'meta', search: false },
          { name: "resouceName", label: "子类型", search: false },
          { name: "used", label: "已用节点", search: false },
          { name: 'sumTotal', label: "合计", search: false }
        ],
        stripe: false,
      },
      version: PRO_VERSION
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
      console.log('tableHeight:', tableHeight);
      this.usedTableConfig.tableHeight = tableHeight
    },
    getData() {
      this.usedTable = [
        {
          resourceClass: 'Network',
          resouceName: '三旺交换机',
          used: 30,
          sumTotal: 150
        },
        {
          resourceClass: 'Network',
          resouceName: '东土交换机',
          used: 40,
          sumTotal: 150
        },
        {
          resourceClass: 'Network',
          resouceName: '海思科交换机',
          used: 50,
          sumTotal: 150
        },
        {
          resourceClass: 'Network',
          resouceName: '华为交换机',
          used: 20,
          sumTotal: 150
        },
        {
          resourceClass: 'Network',
          resouceName: '网络摄像机',
          used: 10,
          sumTotal: 150
        },
        {
          resourceClass: 'Host',
          resouceName: 'Windows',
          used: 25,
          sumTotal: 60
        },
        {
          resourceClass: 'Host',
          resouceName: 'Linux',
          used: 35,
          sumTotal: 60
        },
        {
          resourceClass: 'Link',
          resouceName: '物理链路',
          used: 30,
          sumTotal: 30
        }
      ]
      this.usedTableConfig.spanMethod = ({ row, column, rowIndex, columnIndex }) => {
        if (columnIndex === 0) {
          if (rowIndex === 0) {
            return {
              rowspan: 5,
              colspan: 1
            };
          } else if(rowIndex === 1 || rowIndex === 2 || rowIndex === 3 || rowIndex === 4) {
            return {
              rowspan: 0,
              colspan: 0
            };
          } else if (rowIndex === 5) {
            return {
              rowspan: 2,
              colspan: 1
            };
          } else if(rowIndex === 6) {
            return {
              rowspan: 0,
              colspan: 0
            };
          } 
        } else if(columnIndex === 3) {
          if (rowIndex === 0) {
            return {
              rowspan: 5,
              colspan: 1
            };
          } else if(rowIndex === 1 || rowIndex === 2 || rowIndex === 3 || rowIndex === 4) {
            return {
              rowspan: 0,
              colspan: 0
            };
          } else if (rowIndex === 5) {
            return {
              rowspan: 2,
              colspan: 1
            };
          } else if(rowIndex === 6) {
            return {
              rowspan: 0,
              colspan: 0
            };
          } 
        }
      }
      this.$nextTick(() => {
        this.resizeTableHeight()
      })
    }
  },
};