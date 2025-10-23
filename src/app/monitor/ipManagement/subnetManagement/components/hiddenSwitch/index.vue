<template>
  <el-dropdown
    placement="bottom-start"
    :hide-timeout="hideTimeout"
    @command="handleDisplayNameClick"
  >
    <div class="hidden-switch">
      <div v-if="value === ALL" class="btn-wrapper" title="全部" key="all">
        <i class="iconfont" style="font-size: 16px; color: #39adff">&#xe6e6;</i>
      </div>
      <div v-else class="btn-wrapper" title="部分" key="hidden">
        <i class="iconfont" style="font-size: 16px; color: #39adff">&#xe6e7;</i>
      </div>
    </div>
    <el-dropdown-menu slot="dropdown">
      <el-dropdown-item
        v-for="item in displayNameOpts"
        :key="item._id"
        :command="item"
      >
        {{ item.label }}
      </el-dropdown-item>
    </el-dropdown-menu>
  </el-dropdown>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.btn-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 32px;
  height: 32px;
  line-height: 32px;
  border: 1px solid var(--basic-border-color);
  background: rgba(199, 208, 229, 0.1);
  border-radius: 4px 4px 4px 4px;
  cursor: pointer;
  &.disabled {
    opacity: 0.6;
    cursor: not-allowed;
    .iconfont {
      opacity: 0.6;
    }
  }
}
</style>
