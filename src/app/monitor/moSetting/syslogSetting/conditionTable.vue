<template>
  <div class="static-table-container">
    <div class="a-wrapper" v-if="!readonly">
      <a @click="createItems" style="margin-left: 12px; color: #39adff">
        <span style="margin-left: 4px">新增</span></a
      >
    </div>

    <div class="table-wrapper">
      <el-table
        class="static-table-wrapper"
        :data="tableData"
        header-cell-class-name="condition-table-header"
        row-class-name="rowClassName"
        cell-class-name="cellClassName"
        header-row-class-name="headerRowClassName"
        border
      >
        <el-table-column label="参数" width="140">
          <template slot-scope="scope">
            <span>{{ aliasMap[scope.$index] }}</span>
          </template>
        </el-table-column>
        <el-table-column label="比较符" width="140">
          <template slot-scope="scope">
            <el-select
              class="hite-select" popper-class="hite-select-popper"
              :disabled="readonly"
              v-model="scope.row.comparison"
              @change="changeData"
            >
              <el-option value="LIKE" label="包含" />
              <el-option value="NOT_LIKE" label="不包含" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column label="阈值" width="240">
          <template slot-scope="scope">
            <el-input
              :disabled="readonly"
              type="text"
              v-model="scope.row.params"
              @change="changeData"
            />
          </template>
        </el-table-column>
        <el-table-column label="关联条件" width="90" v-if="tableData.length>1">
          <template slot-scope="scope">
            <el-select
              class="hite-select" popper-class="hite-select-popper"
              :disabled="readonly"
              v-model="scope.row.condition"
              @change="changeData"
              v-if="scope.$index<tableData.length-1"
            >
              <el-option label="或" value="OR" />
              <el-option label="且" value="AND" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column label="操作">
          <template slot-scope="scope">
            <hite-button
              type="text"
              @click="handleDelete(scope.$index, scope.row)"
              v-if="!readonly"
            >
              <svg-icon icon-class="delete" style="width: 16px; height: 16px" />
            </hite-button>
            <!-- <span v-if="readonly">-</span> -->
          </template>
        </el-table-column>
      </el-table>

    </div>

    <footer class="condition-table-footer">
      <p>表达式：{{ expressionShow }}</p>
    </footer>
  </div>
</template>

<script>
export default {
  name: "ConditionTable",
  props: ["data", "readonly"],
  data() {
    return {
      tableData: [],
      aliasMap: "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz",
      level: 1,
    };
  },
  computed: {
    expressionShow() {
      return this.calExpression(this.data, 1);
    },
  },
  watch: {
    data: {
      handler(newVal) {
        this.tableData = newVal;
      },
      immediate: true,
    },
  },

  mounted() {},

  methods: {
    createItems() {
      this.tableData.push({
        comparison: "LIKE",
        condition: "AND",
        params: "",
      });
    },
    handleDelete(index, row) {
      this.tableData.splice(index, 1);
      this.$emit("change", this.tableData);
    },
    changeData() {
      this.$emit("change", this.tableData);
    },
    calExpression(filters, level) {
      let res = "";
      if (filters != null && filters.length > 0) {
        if (this.level < level) {
          this.level = level
        }
        let lastCondition = "且";
        for (let [index, filter] of filters.entries()) {
          let section = this.aliasMap[index];
          if (section != "") {
            if (res == "") {
              res = section;
            } else {
              res = res + " " + lastCondition + " " + section;
            }
            lastCondition = filter.condition == "AND" ? "且" : "或";
            let childExpression = this.calExpression(filter.filters, level + 1);
            if (childExpression != "") {
              res = res + " " + lastCondition + " ( " + childExpression + " )";
            }
          }
        }
      }
      return res;
    },
  },
};
</script>

<style lang="scss" scoped>
.condition-table-footer {
  color: var(--text-color);
}
</style>
