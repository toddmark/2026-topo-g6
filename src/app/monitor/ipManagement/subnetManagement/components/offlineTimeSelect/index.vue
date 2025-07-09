<template>
  <div class="offline-time-select-wrapper">
    <span>离线时长超过</span>
    <hite-select
      class="offline-time-select"
      v-model="innerValue"
      :options="options"
      placeholder="请选择"
      allow-create
      clearable
      filterable
    />
    <span>天</span>
    <el-tooltip
      class="item"
      effect="dark"
      content="可分配IP默认范围为未分配且未在线过的IP，可通过配置扩大范围。"
      placement="top"
    >
      <span class="icon-wrapper"><i class="iconfont">&#xe6b1;</i></span>
    </el-tooltip>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.offline-time-select-wrapper {
  display: flex;
  align-items: center;
  font-size: 14px;
  margin-right: 16px;
  .offline-time-select {
    width: 100px;
    margin: 0 4px;
  }
}
.icon-wrapper {
  margin-left: 5px;
  line-height: 1;
  .iconfont {
    font-size: 21px;
    color: #39ADFF;
  }
}
::v-deep {
  .el-form-item {
    margin-bottom: 0px;
    padding-right: 0 !important;
  }
  .el-popper.el-dropdown-menu {
    padding: 8px !important;
  }
  .alert-display {
    padding: 5px;
  }
}
</style>
