<template>
  <hite-collapse-item title="基本信息" name="1">
    <main class="content">
      <hite-row>
        <hite-col :span="12">
          <hite-form-item label="面板名称" prop="label">
            <hite-input v-model="form.label" maxlength="40"></hite-input>
          </hite-form-item>
        </hite-col>
        <hite-col :span="12">
          <hite-form-item label="刷新频率" prop="frequency">
            <hite-select v-model="form.frequency" enum="widget_frequency"></hite-select>
          </hite-form-item>
        </hite-col>
      </hite-row>
      <hite-row>
        <hite-col :span="12">
          <hite-form-item label="显示标题">
            <hite-checkbox :value="form.showLabel === '1'" @change="v => form.showLabel = v? '1': '0'"></hite-checkbox>
          </hite-form-item>
        </hite-col>
      </hite-row>
    </main> 
  </hite-collapse-item>
</template>

<script>
export default {
  name: 'widgetSetting',
  props: {
    form: {
      type: Object
    },
  },
}
</script>

<style lang="scss" scoped>
</style>