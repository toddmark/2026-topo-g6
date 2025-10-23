import { exportResourceStatisticExcel } from "@/api/topology";
import { groupBy } from "lodash";
export default {
  name: "ResourceStatistic",
  props: {
    topologyId: {
      type: Number,
      default: -1,
    },
  },
  data() {
    return {
      tableData: [],
      visible: false,
      resourceTypePage: [], // 资源类型列表数据
      resourceTypeTableConfig: {
        height: 500,
        columns: [
          {
            label: "资源类型",
            name: "metaClass",
            sortable: false,
          },
        ],
      },
    };
  },

  computed: {
    disabledConfirm() {
      return (
        this.resourceTypePage.length === 0 ||
        this.$refs.resourceTypeTable.getSelection().length === 0
      );
    },
  },

  mounted() {},

  methods: {
    showStatistic({ graph }) {
      this.tableData = [];
      try {
        // ! this code may carsh because of config is null or undefined, so using trycatch in case of this situation.
        let nodeList = graph
          .getNodes()
          .filter((item) => item.getModel().config.resourceInfo)
          .map((item) => item.getModel().config.resourceInfo);

        // 找出有效metaClass
        nodeList = nodeList.filter((item) => item.metaClass);

        const metaClassArr = Object.entries(
          groupBy(nodeList, (item) => item.metaClass)
        );

        metaClassArr.forEach((item) => {
          let row = {
            metaClass: this.__getMetaLabel(item[0]),
            count: item[1].length,
            onLine: 0,
            offLine: 0,
            unknown: 0,
            name: item[0],
            rootClass: this.__getMetaBloods(item[0]),
          };

          item[1].forEach((device) => {
            if (
              device.workingState.toLowerCase() === "online"
              // device.metaClass === "hubDevice"
            ) {
              row.onLine++;
            } else if (device.workingState.toLowerCase() === "unknown") {
              row.unknown++;
            } else {
              row.offLine++;
            }
          });

          this.tableData.push(row);
        });

        this.sortTableData();
      } catch (error) {
        console.error(error);
      }
    },

    // 加载资源类型列表
    loadResourceTypeList() {
      // 构造分页数据
      const pageData = [];
      this.tableData.forEach((type, index) => {
        let rootName = "";
        let rootClass = "";
        const parent = this.__getMetaBloods(type.name);
        if (parent && parent.length > 1) {
          rootName = parent.at(-2);
        }
        if (["host", "terminal"].includes(rootName)) {
          // 服务器取资源关系中的第二个父节点
          rootName = parent.at(-3);
        } else if (rootName === "device") {
          // 位置设备取它自己的类型
          rootName = type.name;
        }
        rootClass = this.__getMetaLabel(rootName);
        const pageDataMetas = pageData.map((item) => item.name);
        if (
          !pageDataMetas.includes(rootName) &&
          !["hubDevice"].includes(type.name)
        ) {
          pageData.push({
            metaClass: rootClass,
            name: rootName,
            id: index,
            seflType: [type.name],
          });
        }
        const ifExistItem = pageData.find((item) => item.name === rootName);
        if (ifExistItem) {
          const ifExistItemSelfType = ifExistItem.seflType;
          if (!ifExistItemSelfType.includes(type.name)) {
            ifExistItem.seflType.push(type.name);
          }
        }
      });

      this.resourceTypePage = pageData;
    },

    getSummaries(param) {
      const { columns, data } = param;
      const sums = [];
      columns.forEach((column, index) => {
        if (index === 0) {
          sums[index] = "合计";
          return;
        }
        const values = data.map((item) => Number(item[column.property]));
        if (!values.every((value) => isNaN(value))) {
          sums[index] = values.reduce((prev, curr) => {
            const value = Number(curr);
            if (!isNaN(value)) {
              return prev + curr;
            } else {
              return prev;
            }
          }, 0);
          sums[index] += "";
        } else {
          sums[index] = "N/A";
        }
      });

      return sums;
    },

    // 关闭对话框
    closeDialog() {
      this.visible = false;
    },
    openExport() {
      this.visible = true;
      this.$nextTick(() => {
        this.$refs.resourceTypeTable.$refs.table.$refs.table.toggleAllSelection();
      });
    },

    confirm() {
      const selection = this.$refs.resourceTypeTable.getSelection();
      exportResourceStatisticExcel({
        id: this.topologyId,
        metaClassList: selection.map((item) => item.seflType),
      })
        .then((res) => {
          this.$message.success("导出成功");
          this.closeDialog();
        })
        .catch((err) => {
          this.$error("导出失败");
          this.closeDialog();
        });
    },
    sortTableData() {
      this.tableData.sort((a, b) => {
        const aRoot = a.rootClass || [];
        const bRoot = b.rootClass || [];

        const aParent = aRoot.length >= 2 ? aRoot[aRoot.length - 2] : '';
        const bParent = bRoot.length >= 2 ? bRoot[bRoot.length - 2] : '';

        if (aParent === bParent) {
          const aLast = aRoot.length >= 1 ? aRoot[aRoot.length - 1] : '';
          const bLast = bRoot.length >= 1 ? bRoot[bRoot.length - 1] : '';
          return aLast.localeCompare(bLast);
        }

        return aParent.localeCompare(bParent);
      });
    },
  }
}
