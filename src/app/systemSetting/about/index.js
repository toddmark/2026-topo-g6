import { mapState } from "vuex";
import aboutService from "@/api/systemSetting/about/aboutService.js";
export default {
  name: 'about',
  data() {
    return {
      authorizedData: {},
      form: {

      },
      type2Label: {
        official: "正式版",
        trial: "试用版",
        forever: "正式版"
      },
      usedTable: [],
      usedTableConfig: {
        selectMode: "null",
        spanMethod: undefined,
        columns: [
          { label: "资源类型", type: 'nest', search: false, sortable: false, nestColumns: [
            { name: "resourceClass", label: "", type: 'meta', search: false, sortable: false},
            { name: "subResourceClass", label: "", type: 'meta', search: false, sortable: false},
          ] },
          { name: "used", label: "已用节点", search: false, sortable: false },
          { name: 'sumTotal', label: "合计", search: false, sortable: false }
        ],
      },
      version: PRO_VERSION,
      releaseTime: PRO_RELEASE_TIME,
      deviceUsedCount: null
    };
  },
  computed: {
    ...mapState({
      systemAuthorization: state => state.app.systemAuthorization,
      aboutConfig: state => state.app.config.about.config,
    }),
    licensedContent() {
      const { total, used, remain } = this.authorizedData;
      const { samplingCount, ipDeviceCount } = this.form;
      let nodeDesc = '';
      let deviceDesc = '';
      const licensedContentList = [];
      const usedAndRemain = [];
      const ipDeviceUsedAndRemain = [];

      if (typeof total === "number") {
        nodeDesc += `节点${total}个`;

        if (typeof used === "number") {
          usedAndRemain.push(`已用${used}个`);
        }

        if (typeof remain === "number") {
          usedAndRemain.push(`剩余${remain}个`);
        }

        if (usedAndRemain.length) {
          nodeDesc += `(${usedAndRemain.join("，")})`
        }
      }

      if (nodeDesc.length) {
        licensedContentList.push(nodeDesc);
      }

      if (typeof samplingCount === "number") {
        licensedContentList.push(`采集器${samplingCount}个`);
      }
      if (typeof ipDeviceCount === "number") {
        deviceDesc += `未知设备${ipDeviceCount}个`
        if(this.deviceUsedCount != null) {
          ipDeviceUsedAndRemain.push(`已用${this.deviceUsedCount}个`)
          ipDeviceUsedAndRemain.push(`剩余${Math.max(0, ipDeviceCount - this.deviceUsedCount)}个`)
        }
        if (ipDeviceUsedAndRemain.length) {
          deviceDesc += `(${ipDeviceUsedAndRemain.join("，")})`
        }
      }
      if(deviceDesc.length) {
        licensedContentList.push(deviceDesc);
      }


      return licensedContentList.join("；");
    },
    computedEndDate() {
      const { type, endDate } = this.form;

      if (type === "forever") {
        return "永久";
      } else {
        return endDate ? `${endDate}到期` : "";
      }
    },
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

          // 过滤掉count为0的项
          if (this.form?.metaCount?.children) {
            this.form.metaCount.children = this.form.metaCount.children.filter((item) => item.count > 0);
          }
          this.deviceUsedCount = 0
          this.form?.metaCount?.children?.length > 0 && this.form.metaCount.children.forEach(firstItem => {
            usedCount += firstItem.count
            if(firstItem.children && firstItem.children.length > 0) {
              let firstChild = true
              firstItem.children && firstItem.children.forEach(secondItem => {
                // 如果已用节点数据不为0
                if (secondItem.count !== 0) {
                  if(this.__isMeta(secondItem.name, 'device')) {
                    this.deviceUsedCount += secondItem.count
                  }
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
                used: firstItem.count,
                sumTotal: firstItem.count
              })
              currIndex++
            }
          })
          usedCount -= this.deviceUsedCount // 未知设备不算在节点中
          this.usedTableConfig.spanMethod = ({ rowIndex, columnIndex }) => {
            if (columnIndex === 0 || columnIndex === 3) {
              const item = tableRowSpan.find(r => r.rowIndex === rowIndex)
              return {
                rowspan: item.rowspan,
                colspan: item.colspan
              }
            }
          }
          this.authorizedData = {
            total: this.form.nodeCount,
            used: usedCount,
            remain: Math.max(0, this.form.nodeCount - usedCount)
          }
        }else{
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    rowClass({ row, column, rowIndex, columnIndex }) {
      if (rowIndex === 1) {
        return {
          display: 'none',
        };
      }
    },
  },
};
