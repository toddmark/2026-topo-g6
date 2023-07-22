<template>
  <el-form label-width="70px">
    <el-form-item label="标识">
      <el-input v-model="element.name"></el-input>
    </el-form-item>
    <el-form-item label="名称">
      <el-input v-model="element.label"></el-input>
      <el-slider v-model="element.parameters.labelWidth" :step="10" :min="120" :max="200"></el-slider>
    </el-form-item>
    <el-form-item label="只读">
      <el-switch v-model="element.readonly"></el-switch>
    </el-form-item>
    <el-form-item label="隐藏">
      <el-switch v-model="element.hidden"></el-switch>
    </el-form-item>
    <el-form-item label="描述">
      <el-input v-model="element.description" type="textarea" :autosize="{ minRows: 2, maxRows: 3 }"></el-input>
    </el-form-item>
    <el-form-item label="必填">
      <el-switch v-model="element.parameters.required"></el-switch>
    </el-form-item>
    <el-form-item label="关联字段">
      <property-select v-model="element.property" :meta-class="metaClass" :meta-template="metaTemplate" :type="propertyType"
        @change="onPropertyChange"></property-select>
    </el-form-item>
    <el-form-item label="默认值">
      <el-input textType="textarea" v-model="element.parameters.defaultValue" autosize></el-input>
    </el-form-item>
  </el-form>
</template>

<script>
import propertySelect from "../../item/propertySelect.vue";
import mixins from "../settingMixins.js";
export default {
  mixins: [mixins],
  components: { propertySelect },
  props: {
    element: {
      type: Object,
    },
    metaTemplate: {},
    metaClass: {},
  },
  data() {
    return {
      propertyType: {"STRING":"true","NUMBER":"true"},
    };
  },
  computed: {
  },
  created() { },
  watch: {
    "element.parameters.inputType": {
      deep: true,
      handler: function (val) {
      },
    },
    "element.property": {
      deep: true,
      immediate: true,
      handler(val) {
      },
    },
  },
  methods: {
  },
};
</script>
