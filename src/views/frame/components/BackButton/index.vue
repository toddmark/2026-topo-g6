<template>
  <div v-show="showBackButton" class="back-button">
    <hite-button @click="goback">返回</hite-button>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.back-button {
  position: fixed;
  left: 0;
  top: 0;
  padding: 8px 0 5px 12px;
  opacity: 0.5;
  &:hover {
    opacity: 1;
  }
  ::v-deep {
    .el-button {
      height: 32px;
    }
  }
}
</style>
