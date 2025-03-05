<template>
  <span>
    <el-input v-model="element.label"></el-input>
    <span style="display: flex">
      <hite-select v-model="element.parameters.labelPosition" :first="true" style="width: 110px; padding-right: 25px;"
        :options="[{ 'value': 'right', 'label': '居右' }, { 'value': 'left', 'label': '居左' }, { 'value': 'hidden', 'label': '隐藏' }]">
      </hite-select>
      <el-slider v-if="element.parameters.labelPosition != 'hidden'" v-model="labelWidth" :step="10"
        :min="20" :max="300" style="width: calc(100% - 110px)"></el-slider>
    </span>
  </span>
</template>

<script>

export default {
  model: {
    prop: ["element"],
    event: ["change"],
  },
  props: {
    element: {},
    form: {}
  },
  data() {
    return {
      labelWidth: this.element.parameters.labelWidth != null? this.element.parameters.labelWidth: this.form.parameters.labelWidth || 20
    };
  },
  created() {
  },
  watch: {
    labelWidth(val) {
      this.$set(this.element.parameters, 'labelWidth', val)
    }
  },
  components: {},
  methods: {
  },
  computed: {
  }
};
</script>