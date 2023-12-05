<template>
  <div class="static-table-container">
    <div class="a-wrapper" v-if="!readonly">
      <a @click="createItems" style="margin-left: 12px; color: #39adff">
        <svg-icon
          icon-class="add"
          style="width: 16px; height: 16px"
          class-name="add"
        /><span style="margin-left: 4px">新增</span></a
      >
    </div>

    <el-table
      class="static-table-wrapper"
      :data="tableData"
      header-cell-class-name="condition-table-header"
      row-class-name="rowClassName"
      cell-class-name="cellClassName"
      header-row-class-name="headerRowClassName"
      border
    >
      <el-table-column label="比较符" width="140">
        <template slot-scope="scope">
          <el-select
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
      <el-table-column label="关联条件" width="90">
        <template slot-scope="scope">
          <el-select
            :disabled="readonly"
            v-model="scope.row.condition"
            @change="changeData"
          >
            <el-option label="或" value="OR" />
            <el-option label="且" value="AND" />
          </el-select>
        </template>
      </el-table-column>
      <el-table-column label="操作">
        <template slot-scope="scope">
          <el-button
            type="text"
            @click="handleDelete(scope.$index, scope.row)"
            v-if="!readonly"
          >
            <svg-icon icon-class="delete" style="width: 16px; height: 16px" />
          </el-button>
          <!-- <span v-if="readonly">-</span> -->
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script>
export default {
  name: "ConditionTable",
  props: ["data", "readonly"],
  data() {
    return {
      tableData: [],
    };
  },
  watch: {
    data(newVal) {
      this.tableData = newVal;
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
  },
};
</script>

<style lang="scss" scoped>
</style>
