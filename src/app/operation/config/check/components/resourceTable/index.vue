<template>
  <div class="static-table-container">
    <div class="table-wrapper">
      <el-table
        class="static-table-wrapper"
        :data="data"
        header-row-class-name="headerRowClassName"
        :header-cell-style="{
          height: '32px',
        }"
        :row-style="{ height: '36px' }"
        row-class-name="rowClassName"
        cell-class-name="cellClassName"
        style="width: 100%"
      >
        <el-table-column prop="resourceLabel" label="资源名称"> </el-table-column>
        <el-table-column prop="ip" label="管理IP"> </el-table-column>
        <el-table-column prop="manufacturer" label="厂商"> </el-table-column>
        <el-table-column prop="model" label="型号"> </el-table-column>
        <el-table-column label="最近配置与基线配置比对">
          <el-table-column prop="compareWithBaseline" width="220">
            <template slot="header" slot-scope="scope">
              <el-checkbox
                :indeterminate="indeterminate[scope.column.property]"
                :value="checkAll[scope.column.property]"
                @change="
                  (value, event) =>
                    handleCheckAllChange({ scope, value, event })
                "
              ></el-checkbox>
            </template>
            <template slot-scope="scope">
              <el-checkbox
                :value="scope.row[scope.column.property]"
                @change="
                  (value, event) => handleCheckChange({ scope, value, event })
                "
              ></el-checkbox>
            </template>
          </el-table-column>
        </el-table-column>
        <el-table-column label="最近配置与基线配置比对">
          <el-table-column prop="compareWithLast" width="220">
            <template slot="header" slot-scope="scope">
              <el-checkbox
                :indeterminate="indeterminate[scope.column.property]"
                :value="checkAll[scope.column.property]"
                @change="
                  (value, event) =>
                    handleCheckAllChange({ scope, value, event })
                "
              ></el-checkbox>
            </template>
            <template slot-scope="scope">
              <el-checkbox
                :value="scope.row[scope.column.property]"
                @change="
                  (value, event) => handleCheckChange({ scope, value, event })
                "
              ></el-checkbox>
            </template>
          </el-table-column>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.static-table-container .static-table-wrapper {
  ::v-deep {
    .cell {
      padding-left: 10px !important;
      padding-right: 10px !important;
    }
  }
}
</style>
