<template>
  <span>
    <el-input v-model="element.label"></el-input>
    <span style="display: flex">
      <hite-select v-model="element.parameters.labelPosition" :first="true" style="width: 110px; padding-right: 25px;"
        :options="[{ 'value': 'right', 'label': '居右' }, { 'value': 'left', 'label': '居左' }, { 'value': 'hidden', 'label': '隐藏' }]">
      </hite-select>
      <el-slider v-if="element.parameters.labelPosition != 'hidden'" v-model="element.parameters.labelWidth" :step="10"
        :min="120" :max="200" style="width: calc(100% - 110px)"></el-slider>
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
    element: {}
  },
  data() {
    return {
    };
  },
  created() {
  },
  watch: {
  },
  components: {},
  methods: {
  },
  computed: {
  }
};
</script>