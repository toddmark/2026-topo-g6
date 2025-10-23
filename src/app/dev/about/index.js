import { mapState } from "vuex";
import aboutService from "@/api/systemSetting/about/aboutService.js";
export default {
  name: 'systemAbout',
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

      //计算ip节点和资源节点剩余，ip节点不足的时候，需要兼容资源节点
      let nodeCountLeft = remain;
      let nodeCountUsed = used;
      let nodeIpCountUsed = 0;
      let ipDeviceCountLeft = ipDeviceCount - this.deviceUsedCount;
      let ipDeviceCountUsed = this.deviceUsedCount;
      if(remain > 0 && ipDeviceCountLeft < 0){
        if(remain + ipDeviceCountLeft > 0){
          nodeIpCountUsed = -ipDeviceCountLeft;
        } else {
          nodeIpCountUsed = remain;
        }
        nodeCountUsed = nodeCountUsed + nodeIpCountUsed;
        nodeCountLeft = total - nodeCountUsed;
        ipDeviceCountUsed = this.deviceUsedCount - nodeIpCountUsed;
        ipDeviceCountLeft = ipDeviceCountLeft + nodeIpCountUsed;
      }
      if(nodeCountLeft < 0){
        nodeCountLeft = 0;
      }
      if(ipDeviceCountLeft < 0){
        ipDeviceCountLeft = 0;
      }
      let nodeDesc = '';
      let deviceDesc = '';
      const licensedContentList = [];
      const usedAndRemain = [];
      const ipDeviceUsedAndRemain = [];

      if (typeof total === "number") {
        nodeDesc += `节点${total}个`;

        if (typeof nodeCountUsed === "number") {
          usedAndRemain.push(`已用${nodeCountUsed}个`);
        }
        if (nodeIpCountUsed > 0) {
          usedAndRemain.push(`其中未知设备占用${nodeIpCountUsed}个`);
        }

        if (typeof nodeCountLeft === "number") {
          usedAndRemain.push(`剩余${nodeCountLeft}个`);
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
      if (typeof ipDeviceCount === "number" && ipDeviceCount !== 0) {
        deviceDesc += `IP设备和未知交换机${ipDeviceCount}个`
        if(this.deviceUsedCount != null) {
          ipDeviceUsedAndRemain.push(`已用${ipDeviceCountUsed}个`)
          ipDeviceUsedAndRemain.push(`剩余${ipDeviceCountLeft}个`)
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
    isSegmentIpRole() {
      return this.$store.getters.userInfo.ipRange.length !== 0 ;
    }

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
            remain: this.form.nodeCount - usedCount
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
