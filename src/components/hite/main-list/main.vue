<template>
  <div class="main-list-container">
    <template v-if="list.length > 0">
      <div class="list-content">
        <template v-for="(item, index) in list">
          <slot :item="item" :index="index"></slot>
        </template>
      </div>
      <div class="pagination" v-show="total > pageSize">
        <el-pagination
          ref="pagination"
          :key="$$random"
          :page-sizes="pageSizes"
          :layout="layout"
          :current-page.sync="innerCurrentPage"
          :page-size="pageSize"
          :total="total"
          :small="small"
          @size-change="onSizeChange"
          @current-change="onPageNumChange"
          :popper-class="popperClass"
        >
        </el-pagination>
      </div>
    </template>
    <hite-null-data v-else text="暂无数据" />
  </div>
</template>

<script src="./main.js"></script>

<style lang="scss" scoped>
.main-list-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  .list-content {
    flex: 1;
    overflow: auto;
  }
  .pagination {
    display: flex;
    justify-content: flex-end;
    padding: 5px 16px;
    border-top: 1px solid var(--basic-border-color);
  }
}
</style>
