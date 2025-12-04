<template>
  <div class="resource-picker">
    <hite-main-table
      ref="mainTable"
      v-model="tableConfig"
      :page="page"
      @load="queryList"
      :isShowSearchMode="false"
      :class="{ 'read-only': readOnly }"
    >
      <template v-if="!readOnly" #headers>
        <hite-button type="primary" @click="handleAdd">添加</hite-button>
        <hite-button type="primary" @click="handleDelete">删除</hite-button>
      </template>
      <template v-slot:row="data">
        <hite-cell-tooltip
          v-if="data.column.name === 'monitorState'"
          :class="getOnlineStatusClassName(data.row.monitorState)"
          :value="__translateByEnum('monitor_state', data.row.monitorState)"
        />

        <hite-enum
          v-if="data.column.name === 'workingState'"
          :class="getWorkingStateColor(data.row.workingState)"
          :value="data.row.workingState"
          :enum="data.column.enum"
        ></hite-enum>
      </template>
    </hite-main-table>
    <div class="main-table-container">
      <el-pagination
        class="pagination"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="pagination.currentPage"
        :page-sizes="pagination.pageSizes"
        :page-size="pagination.pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="pagination.total"
        popper-class="select_bottom"
      >
      </el-pagination>
    </div>

    <resource-picker-dialog
      :visible.sync="dialogVisible"
      :resource-ids="allPage.map((item) => item.id)"
      @close="dialogVisible = false"
      @cancel="dialogVisible = false"
      @confirm="handleConfirmSelection"
    />
  </div>
</template>

<script>
import { tableConfig } from "./utils/config";
import ResourcePickerDialog from "./ResourcePickerDialog.vue";
import resourceService from "@/api/cmdb/resourceService";

export default {
  name: "ResourcePicker",
  components: {
    ResourcePickerDialog,
  },
  props: {
    readOnly: {
      type: Boolean,
      default: false,
    },
    resourceIds: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      dialogVisible: false,
      page: [],
      allPage: [],
      tableConfig: structuredClone(tableConfig), // 自执行函数在引入时只会执行一次，所以这里copy一份
      pagination: {
        currentPage: 1,
        pageSize: 15,
        pageSizes: [15, 30, 50, 100],
        total: 0,
      },
    };
  },

  watch: {
    allPage: {
      handler(newValue) {
        this.pagination.total = newValue.length;
        const start =
          (this.pagination.currentPage - 1) * this.pagination.pageSize;
        const end = start + this.pagination.pageSize;
        this.page = newValue.slice(start, end);
      },
      deep: true,
    },
  },
  mounted() {
    // 绑定删除方法到操作配置中
    this.tableConfig.operation.actions[0].act = this.deleteResource;
    this.loadPage();
  },
  methods: {
    loadPage() {
      /**完善这个方法
       * 根据props里的 resourceIds 获取数据，数据从 resourceService.pageResource() 获取
       * 将获取的数据赋值给 page
       */
      // 检查 resourceIds 是否存在且不为空
      if (
        this.resourceIds &&
        Array.isArray(this.resourceIds) &&
        this.resourceIds.length > 0
      ) {
        // 调用 getResourcePeekById 方法获取数据
        resourceService
          .getResourcePeekById(this.resourceIds.map((item) => Number(item)))
          .then((res) => {
            if (res && res.data) {
              // 实现分页逻辑
              const allData = res.data;
              this.pagination.total = allData.length;

              // 根据当前页和页面大小计算要显示的数据
              const start =
                (this.pagination.currentPage - 1) * this.pagination.pageSize;
              const end = start + this.pagination.pageSize;
              this.page = allData.slice(start, end);
              this.allPage = allData;

              this.$emit("update:page", {
                page: this.page,
                allPage: this.allPage,
                init: true,
              });
            }
          })
          .catch((err) => {
            console.error("获取资源数据失败:", err);
            this.page = [];
          });
      } else {
        // 如果 resourceIds 为空，将 page 设置为空数组
        this.page = [];
        this.pagination.total = 0;
      }
    },
    queryList(config) {
      // 这里应该查询已选择的资源
      // 暂时留空，根据实际业务需求实现
    },

    handleAdd() {
      this.dialogVisible = true;
    },

    handleDelete() {
      const selections = this.$refs.mainTable.getSelection();
      if (selections.length === 0) {
        this.$message.warning("请先选择要删除的资源");
        return;
      }

      this.$hiteConfirm(
        `确定要删除选中的${selections.length}个资源吗？`,
        "提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }
      )
        .then(() => {
          // 执行删除操作
          // 这里根据实际业务需求实现删除逻辑
          // 获取selections 的row.id，然后提出在this.page 中的数据
          const selectionIds = selections.map((item) => item.id);
          const filterAllPage = this.allPage.filter(
            (item) => !selectionIds.includes(item.id)
          );
          if (filterAllPage.length === 0) {
            this.$errorTip("至少保留一个资源");
            return;
          }
          this.allPage = filterAllPage;
          this.page = this.page.filter((item) => !selectionIds.includes(item.id));
          this.reCountPage();
          this.$emit("update:page", { page: this.page, allPage: this.allPage });
          this.$message.success("删除成功");
        })
        .catch(() => {
          // 取消删除
          this.$message.info("已取消删除");
        });
    },

    deleteResource(row) {
      if (this.allPage.length === 1) {
        this.$errorTip("至少保留一个资源");
        return;
      }
      this.$hiteConfirm(`确定要删除资源"${row.label}"吗？`, "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          // 执行删除单个资源的操作
          // 根据实际业务需求实现
          // 获取row.id 的值，然后在this.page中找出并删除该行数据
          const index = this.page.findIndex((item) => item.id === row.id);
          if (index !== -1) {
            this.page.splice(index, 1);
            this.allPage = this.allPage.filter((item) => item.id !== row.id);
            this.reCountPage();
            this.$emit("update:page", { page: this.page, allPage: this.allPage });
            this.$message.success("删除成功");
          } else {
            this.$message.warning("未找到要删除的资源");
          }
        })
        .catch(() => {
          // 取消删除
        });
    },

    reCountPage() {
      const start =
        (this.pagination.currentPage - 1) * this.pagination.pageSize;
      const end = start + this.pagination.pageSize;
      if (this.page.length === 0 && this.pagination.currentPage > 1) {
        this.page = this.allPage.slice(start - this.pagination.pageSize, end - this.pagination.pageSize);
      }
    },

    handleConfirmSelection(selections) {
      // 处理选中的资源
      this.dialogVisible = false;
      // this.$message.success(`成功添加${selections.length}个资源`);
      // this.page.push(...selections);
      this.allPage.push(...selections);
      this.$emit("update:page", { page: this.page, allPage: this.allPage });
    },

    handleSizeChange(val) {
      this.pagination.pageSize = val;
      this.pagination.currentPage = 1; // 页大小改变时回到第一页
      const start =
        (this.pagination.currentPage - 1) * this.pagination.pageSize;
      const end = start + this.pagination.pageSize;
      this.page = this.allPage.slice(start, end);
    },

    handleCurrentChange(val) {
      this.pagination.currentPage = val;
      const start =
        (this.pagination.currentPage - 1) * this.pagination.pageSize;
      const end = start + this.pagination.pageSize;
      this.page = this.allPage.slice(start, end);
    },
  },
};
</script>

<style lang="scss" scoped>
.resource-picker {
  height: 92%;
  ::v-deep {
    .btn-group-form__keywords {
      display: none;
    }
    .split-line {
      display: none;
    }
    .read-only {
      .btn-group {
        display: none;
      }
    }
  }
}
.content {
  padding: 10px;
}
</style>
