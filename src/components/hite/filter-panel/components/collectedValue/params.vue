<template>
  <div v-if="comparison != 'IS_N' && comparison != 'IS_NN'" class="params">
    <template v-if="calcColumn.type === 'ENUM'">
      <hite-select v-model="current" :enum="calcColumn.enum" :options="calcColumn.options" v-if="!readonly" first></hite-select>
      <hite-enum v-model="current" :enum="calcColumn.enum" v-else> </hite-enum>
    </template>
    <template v-else-if="calcColumn.type === 'META'">
      <resource-meta v-model="current" :disabled="readonly"></resource-meta>
    </template>
    <template v-else-if="calcColumn.type === 'BOOLEAN'">
      <hite-select v-model="current" :options="[{ value: true, label: '是' }, { value: false, label: '否' }]" first
        v-if="!readonly">
      </hite-select>
      <hite-enum v-model="current" :options="[{ value: true, label: '是' }, { value: false, label: '否' }]" v-else>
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
      <template v-if="readonly">
        <el-input v-if="comparison == 'BT'" :value="getReadonlyValue()" readonly></el-input>
        <span v-else style="color: var(--basic-font-color)">{{ getReadonlyValue() }}</span>
      </template>
      <template v-else>
        <el-input v-model="current"></el-input>
      </template>
    </template>
  </div>
</template>

<script src="./params.js"></script>
<style lang="scss" scoped></style>
