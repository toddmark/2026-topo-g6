<template>
  <el-form label-width="60px">
    <el-form-item label="标识">
      <el-input v-model="element.name"></el-input>
    </el-form-item>
    <el-form-item label="名称">
      <label-setting v-model="element" :form="form"></label-setting>
    </el-form-item>
    <el-form-item label="权限">
      <el-checkbox v-model="element.readonly">只读</el-checkbox>
      <el-checkbox v-model="element.hidden">隐藏</el-checkbox>
      <el-checkbox v-model="element.parameters.add">新增</el-checkbox>
    </el-form-item>
    <el-form-item label="描述">
      <el-input v-model="element.description" type="textarea" :autosize="{ minRows: 2, maxRows: 3 }"></el-input>
    </el-form-item>
    <el-form-item label="必填">
      <hite-switch v-model="element.parameters.required"></hite-switch>
    </el-form-item>
    <el-form-item label="关联字段">
      <property-select v-model="element.property" :meta-class="metaClass" :meta-template="metaTemplate"
        :type="propertyType" @change="onPropertyChange"></property-select>
    </el-form-item>
    <el-form-item label="资源类型">
      <meta-resource v-model="element.parameters.meta"></meta-resource>
    </el-form-item>
    <el-form-item label="排除类型">
      <meta-resource v-model="element.parameters.ignore" :multiple="true"></meta-resource>
    </el-form-item>

  </el-form>
</template>

<script>
import labelSetting from "../../item/labelSetting.vue";
import propertySelect from "../../item/propertySelect.vue";
import mixins from "../settingMixins.js";
import metaResource from "@/app/components/meta/resource/index.vue";
export default {
  mixins: [mixins],
  components: { propertySelect, labelSetting, metaResource },
  props: {
    element: {
      type: Object,
    },
    metaTemplate: {},
    metaClass: {},
    form: {},
  },
  data() {
    return {
      propertyType: "INTEGER",
    };
  },
  computed: {
  },
  created() { },
  watch: {
  },
  methods: {
  },
};
</script>
