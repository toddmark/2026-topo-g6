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
        <el-table-column prop="label" label="拓扑图" width="260"> </el-table-column>
        <el-table-column label="操作权限">
          <el-table-column prop="view">
            <template slot="header" slot-scope="scope">
              <el-checkbox
                :indeterminate="indeterminate[scope.column.property]"
                :value="checkAll[scope.column.property]"
                :disabled="disabled || disableAll[scope.column.property]"
                @change="
                  (value, event) =>
                    handleCheckAllChange({ scope, value, event })
                "
                >查看</el-checkbox
              >
            </template>
            <template slot-scope="scope">
              <el-checkbox
                :value="scope.row._check[scope.column.property]"
                :disabled="
                  disabled || scope.row._disabled[scope.column.property]
                "
                @change="
                  (value, event) => handleCheckChange({ scope, value, event })
                "
                >查看</el-checkbox
              >
            </template>
          </el-table-column>
          <el-table-column prop="update">
            <template slot="header" slot-scope="scope">
              <el-checkbox
                :indeterminate="indeterminate[scope.column.property]"
                :value="checkAll[scope.column.property]"
                :disabled="disabled || disableAll[scope.column.property]"
                @change="
                  (value, event) =>
                    handleCheckAllChange({ scope, value, event })
                "
                >编辑</el-checkbox
              >
            </template>
            <template slot-scope="scope">
              <el-checkbox
                :value="scope.row._check[scope.column.property]"
                :disabled="
                  disabled || scope.row._disabled[scope.column.property]
                "
                @change="
                  (value, event) => handleCheckChange({ scope, value, event })
                "
                >编辑</el-checkbox
              >
            </template>
          </el-table-column>
          <el-table-column v-if="roleType === 'custom'" prop="delete" label="删除">
            <template slot="header" slot-scope="scope">
              <el-checkbox
                :indeterminate="indeterminate[scope.column.property]"
                :value="checkAll[scope.column.property]"
                :disabled="disabled || disableAll[scope.column.property]"
                @change="
                  (value, event) =>
                    handleCheckAllChange({ scope, value, event })
                "
                >删除</el-checkbox
              >
            </template>
            <template slot-scope="scope">
              <el-checkbox
                v-if="isNotDefaultTopo(scope.row)"
                :value="scope.row._check[scope.column.property]"
                :disabled="
                  disabled || scope.row._disabled[scope.column.property]
                "
                @change="
                  (value, event) => handleCheckChange({ scope, value, event })
                "
                >删除</el-checkbox
              >
            </template>
          </el-table-column>
        </el-table-column>
      </el-table>
    </div>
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
    disableAll: {
      type: Object,
      default: () => ({
        view: false,
        update: true,
        delete: true,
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
    roleType: {
      type: String,
    }
  },
  data() {
    return {};
  },
  computed: {
    filteredData() {
      return this.data.filter(this.isNotDefaultTopo);
    },
  },
  methods: {
    handleCheckAllChange(data) {
      const {
        scope: {
          column: { property },
        },
        value,
      } = data;

      // 点击查看
      // 若check查看，则编辑和删除取消禁用；
      // 若取消check查看则编辑和删除取消选中且禁用；
      if (property === "view") {
        if (value) {
          this.disableAll.update = false;
          this.disableAll.delete = false;
        } else {
          this.disableAll.update = true;
          this.disableAll.delete = true;
        }
      }

      this.data.forEach((row) => {
        if (row._disabled[property]) {
          // 禁用的权限，不能操作
          return;
        }
        this.setItemCheck({ row, property, value });
      });

      this.$emit("check-all-change", { property, value });
    },
    handleCheckChange(data) {
      const { scope, value } = data;
      const {
        column: { property },
        row,
      } = scope;

      this.setItemCheck({ row, property, value });
    },
    // property: view update delete
    setItemCheck({ row, property, value }) {
      row._check[property] = value;

      const list = property === "delete" ? this.filteredData : this.data;
      const checkedCount = list.filter((row) => {
        return row._check[property];
      }).length;

      const ifCheckAll = checkedCount > 0 && checkedCount === list.length;
      const ifIndeterminate = checkedCount > 0 && checkedCount < list.length;

      this.checkAll[property] = ifCheckAll;
      this.indeterminate[property] = ifIndeterminate;

      // 点击查看
      // 若check查看，则编辑和删除取消禁用；
      // 若取消check查看则编辑和删除取消选中且禁用；
      if (property === "view") {
        if (value) {
          this.setItemDisabled({ row, property: "update", value: false });
          this.setItemDisabled({ row, property: "delete", value: false });
        } else {
          this.setItemCheck({ row, property: "update", value: false });
          this.setItemCheck({ row, property: "delete", value: false });

          this.setItemDisabled({ row, property: "update", value: true });
          this.setItemDisabled({ row, property: "delete", value: true });
        }

        // 全选中的查看是选中，那么后面的编辑和删除需要解除禁用
        if (ifCheckAll) {
          this.disableAll.update = false;
          this.disableAll.delete = false;
          console.log('this.disableAll',this.roleType);
        } else {
          this.disableAll.update = true;
          this.disableAll.delete = true;
        }
      }

      this.$emit("check-change", { row, property, value });
    },
    setItemDisabled({ row, property, value }) {
      row._disabled[property] = value;
    },
    isNotDefaultTopo(data) {
      return data.resourceId !== 1;
    },
  },
};
</script>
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
