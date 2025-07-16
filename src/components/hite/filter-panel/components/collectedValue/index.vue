<template>
  <div class="collected-value">
    <range-params
      v-if="data.comparison.toUpperCase() === 'BT'"
      v-model="data.params"
      :column="data.$$column"
      :comparison="data.comparison"
      :data="data"
      :columns="columns"
      :readonly="readonly || !data.column"
      style="width: 100%"
    ></range-params>
    <params
      v-else
      v-model="data.params"
      :column="data.$$column"
      :comparison="data.comparison"
      :data="data"
      :columns="columns"
      :readonly="readonly || !data.column"
      style="width: 100%"
    ></params>
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.collected-value {
  width: 100%;
  display: flex;
  align-items: center;
}
</style>
