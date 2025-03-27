<template>
  <div v-if="comparison != 'IS_N' && comparison != 'IS_NN'" class="params">
    <template v-if="calcColumn.type === 'ENUM'">
      <hite-select v-model="current" :enum="calcColumn.enum" :options="calcColumn.options" :disabled="readonly" :first="!readonly"></hite-select>
    </template>
    <template v-else-if="calcColumn.type === 'META'">
      <resource-meta v-model="current" :disabled="readonly"></resource-meta>
    </template>
    <template v-else-if="calcColumn.type === 'BOOLEAN'">
      <hite-select v-model="current" :options="[{ value: true, label: '是' }, { value: false, label: '否' }]" :disabled="readonly" :first="!readonly">
      </hite-select>
      </hite-enum>
    </template>
    <template v-else-if="calcColumn.type === 'DATE'">
      <el-date-picker v-if="comparison == 'BT'" v-model="current" range-separator="至" :disabled="readonly"
        type="datetimerange">
      </el-date-picker>
      <el-date-picker v-else v-model="current" value-format="yyyy-MM-dd HH:mm:ss" :disabled="readonly" type="datetime">
      </el-date-picker>
    </template>
    <template v-else>
      <el-input v-model="current" :readonly="readonly"></el-input>
    </template>
  </div>
</template>

<script src="./params.js"></script>
<style lang="scss" scoped></style>
