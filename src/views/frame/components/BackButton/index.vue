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
  padding: 10px;
  opacity: 0.5;
  &:hover {
    opacity: 1;
  }
}
</style>
