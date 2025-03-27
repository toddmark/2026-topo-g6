<template>
  <div class="indicator-value">
    <template v-if="columnType == 'indicator'">
      <indicator-item
        :class="{ 'indicator-item-readonly': readonly || !data.column }"
        style="width: 100%"
        v-model="data.params"
        :limit="{ type: 'struct' }"
        :meta="meta"
        :disabled="readonly || !data.column"
      ></indicator-item>
    </template>
    <template v-else-if="columnType == 'input'">
      <hite-input
        v-if="data.column"
        v-model="data.params"
        :readonly="readonly"
      ></hite-input>
    </template>
    <template v-else>
      <hite-select
        v-if="data.column"
        v-model="data.params"
        :options="filteredColumns"
        :disabled="readonly"
      ></hite-select>
      <hite-enum v-else v-model="data.params" :options="filteredColumns">
      </hite-enum>
    </template>
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.indicator-value {
  width: 100%;
  display: flex;
  align-items: center;
}
</style>
