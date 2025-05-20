<template>
  <div class="range-params">
    <params v-bind="$attrs" v-model="calcValue[0]" style="width: 100%"></params>
    <params
      v-bind="$attrs"
      v-model="calcValue[1]"
      style="width: 100%; margin-left: 12px"
    ></params>
  </div>
</template>
<script src="./rangeParams.js"></script>
<style lang="scss" scoped>
.range-params {
  display: flex;
}
</style>
