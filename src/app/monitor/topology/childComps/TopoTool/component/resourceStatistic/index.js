import resourceService from "@/api/cmdb/resourceService";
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

  mounted() {
    this.getResourceTree();
  },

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
      // 按照 this.sortTree 里面的顺序，排列 this.tableData 的顺序
      if (!this.sortTree || !Array.isArray(this.sortTree)) {
        return;
      }

      this.tableData.sort((a, b) => {
        // 获取在sortTree中的索引位置
        const indexA = this.sortTree.indexOf(a.name);
        const indexB = this.sortTree.indexOf(b.name);

        // 如果都找不到，则保持原有顺序
        if (indexA === -1 && indexB === -1) {
          return 0;
        }

        // 找不到的元素排在后面
        if (indexA === -1) {
          return 1;
        }
        if (indexB === -1) {
          return -1;
        }

        // 按照sortTree中的顺序排序
        return indexA - indexB;
      });
    },

    getResourceTree() {
      resourceService.tree().then(res => {
        if (res.status == 200) {
          if (res.data != null && res.data.length > 0) {
            this.sortTree = this.getFlatSortTree(res.data).map(item => item.name);
          }
        } else {
          this.$errorTip(res.message)
        }
      }).catch(err => {
      })
    },

    getFlatSortTree(testArray) {
      // 实现扁平化树结构的函数，按照"父节点 -> 子节点"的顺序排列
      const result = [];

      // 递归处理函数，按父节点优先的顺序遍历
      const traverseWithParentFirst = (node, parent = null) => {
        // 先添加父节点
        result.push({
          ...node,
          parent: parent ? parent.name : null
        });

        // 然后依次处理每个子节点及其子树
        if (node.children && node.children.length > 0) {
          node.children.forEach(child => {
            traverseWithParentFirst(child, node);
          });
        }
      };

      // 遍历根节点数组
      testArray.forEach(node => {
        traverseWithParentFirst(node);
      });

      return result;


    }
  }
}
