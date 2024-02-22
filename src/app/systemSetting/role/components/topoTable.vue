<template>
  <div class="static-table-container">
    <el-table class="static-table-wrapper" :data="data" header-row-class-name="headerRowClassName" :header-cell-style="{
      height: '32px',
    }" :row-style="{ height: '36px' }" row-class-name="rowClassName" cell-class-name="cellClassName"
      style="width: 100%">
      <el-table-column prop="label" label="拓扑图">
      </el-table-column>
      <el-table-column label="操作权限">
        <el-table-column prop="view" width="79">
          <template slot="header" slot-scope="scope">
            <el-checkbox :indeterminate="indeterminate[scope.column.property]" :disabled="disabled"
              :value="checkAll[scope.column.property]"
              @change="(value, event) => handleCheckAllChange({ scope, value, event })">查看</el-checkbox>
          </template>
          <template slot-scope="scope">
            <el-checkbox :value="scope.row._check[scope.column.property]" :disabled="disabled"
              @change="(value, event) => handleCheckChange({ scope, value, event })">查看</el-checkbox>
          </template>
        </el-table-column>
        <el-table-column prop="update" width="79">
          <template slot="header" slot-scope="scope">
            <el-checkbox :indeterminate="indeterminate[scope.column.property]" :disabled="disabled"
              :value="checkAll[scope.column.property]"
              @change="(value, event) => handleCheckAllChange({ scope, value, event })">编辑</el-checkbox>
          </template>
          <template slot-scope="scope">
            <el-checkbox :value="scope.row._check[scope.column.property]" :disabled="disabled"
              @change="(value, event) => handleCheckChange({ scope, value, event })">编辑</el-checkbox>
          </template>
        </el-table-column>
        <el-table-column prop="delete" label="删除">
          <template slot="header" slot-scope="scope">
            <el-checkbox :indeterminate="indeterminate[scope.column.property]" :disabled="disabled"
              :value="checkAll[scope.column.property]"
              @change="(value, event) => handleCheckAllChange({ scope, value, event })">删除</el-checkbox>
          </template>
          <template slot-scope="scope">
            <el-checkbox :value="scope.row._check[scope.column.property]" :disabled="disabled"
              @change="(value, event) => handleCheckChange({ scope, value, event })">删除</el-checkbox>
          </template>
        </el-table-column>
      </el-table-column>
    </el-table>
  </div>
</template>
<script>
export default {
  name: "TopoTable",
  props: {
    data: {
      type: Array,
      default: () => [],
    },
    checkAll: {
      type: Object,
      default: () => ({
        view: false,
        update: false,
        delete: false,
      }),
    },
    indeterminate: {
      type: Object,
      default: () => ({
        view: false,
        update: false,
        delete: false,
      }),
    },
    disabled: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {};
  },
  methods: {
    handleCheckAllChange(data) {
      const { scope: { column: { property } }, value } = data;
      this.checkAll[property] = value; // 设置全选
      this.data.forEach((row) => {
        row._check[property] = value; // 设置全选
      });
      this.indeterminate[property] = false;

      this.$emit("check-all-change", data);
    },
    handleCheckChange(data) {
      const { scope, value } = data;
      const { column: { property } } = scope;

      // 设置单选
      scope.row._check[property] = value;

      const checkedCount = this.data.filter((row) => {
        return row._check[property];
      }).length;

      const ifCheckAll = checkedCount > 0 && checkedCount === this.data.length;

      this.checkAll[property] = ifCheckAll;

      this.indeterminate[property] = checkedCount > 0 && checkedCount < this.data.length;

      this.$emit("check-change", data);
    },
  },
}
</script>