<template>
  <div>
    <!-- -->
    <el-table
      class="statistic-table"
      header-row-class-name="table-header"
      :data="tableData"
      border
      height="300"
      :summary-method="getSummaries"
      show-summary
    >
      <el-table-column prop="metaClass" label="资源类型" width="150">
      </el-table-column>
      <el-table-column prop="count" sortable label="数量"> </el-table-column>
      <el-table-column prop="onLine" sortable label="在线"> </el-table-column>
      <el-table-column prop="offLine" sortable label="离线"> </el-table-column>
      <el-table-column prop="unknown" sortable label="未知"> </el-table-column>
    </el-table>
  </div>
</template>

<script>
import { groupBy } from "lodash";
export default {
  name: "ResourceStatistic",

  data() {
    return {
      tableData: [],
    };
  },

  mounted() {},

  methods: {
    showStatistic({graph}) {
      console.log('gg',graph);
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

        this.tableData.sort((a, b) => {
          return b.count - a.count;
        });
      } catch (error) {
        console.error(error);
      }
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
  },
};
</script>
