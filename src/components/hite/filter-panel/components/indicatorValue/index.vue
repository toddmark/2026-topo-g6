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
        v-if="!readonly && data.column"
        v-model="data.params"
      ></hite-input>
      <span v-else>{{ data.params }}</span>
    </template>
    <template v-else>
      <hite-select
        v-if="!readonly && data.column"
        v-model="data.params"
        :options="filteredColumns"
      ></hite-select>
      <template v-else>
        <hite-enum v-model="data.params" :options="filteredColumns">
        </hite-enum>
        <span v-if="__isNotEmpty(data.compareValue)"
          >（{{ data.compareValue }}）</span
        >
      </template>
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
