<template>
  <div class="resource-picker">
    <hite-input-picker
      v-model="hits"
      v-bind="$attrs"
      v-on="$listeners"
      @clickDefaultAppend="openSetting"
    />
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.resource-picker {
  display: inline-block;
  width: 100%;
}
</style>
