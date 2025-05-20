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
    </el-form-item>
    <el-form-item label="描述">
      <el-input v-model="element.description" type="textarea" :autosize="{ minRows: 2, maxRows: 3 }"></el-input>
    </el-form-item>
    <el-form-item label="开关类型">
      <hite-select v-model="element.parameters.type" :options="[
        { value: 'switch', label: '开关' },
        { value: 'checkbox', label: '多选框' },
      ]"></hite-select>
    </el-form-item>
    <el-form-item label="必填">
      <hite-switch v-model="element.parameters.required"></hite-switch>
    </el-form-item>
    <el-form-item label="关联字段">
      <property-select v-model="element.property" :meta-class="metaClass" :meta-template="metaTemplate"
        :type="propertyType" @change="onPropertyChange"></property-select>
    </el-form-item>
    <el-form-item label="默认值">
      <hite-switch v-if="element.parameters.type == 'switch'" v-model="element.parameters.defaultValue"></hite-switch>
      <el-checkbox v-else v-model="element.parameters.defaultValue"></el-checkbox>
    </el-form-item>
    <el-form-item label="校验">
      <el-select v-model="element.parameters.validator" placeholder="请选择">
        <el-option v-for="item in validatorOptions" :key="item.value" :label="item.label" :value="item.value">
        </el-option>
      </el-select>
    </el-form-item>
    <el-form-item label="正则表达式" v-if="element.parameters.validator == 'pattern'">
      <el-input textType="textarea" v-model="element.rules.currentValue[1].pattern"
        :autosize="{ minRows: 2, maxRows: 4 }"></el-input>
    </el-form-item>
    <el-form-item label="提示信息" v-if="element.parameters.validator == 'pattern'">
      <el-input textType="textarea" v-model="element.rules.currentValue[1].message" autosize></el-input>
    </el-form-item>
  </el-form>
</template>

<script>
import labelSetting from "../../item/labelSetting.vue";
import propertySelect from "../../item/propertySelect.vue";
import mixins from "../settingMixins.js";
export default {
  mixins: [mixins],
  components: { propertySelect, labelSetting },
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
      propertyType: "BOOLEAN",
      validatorOptions: [
        { value: "none", label: "不校验" },
        { value: "pattern", label: "正则表达式" },
      ],
    };
  },
  computed: {},
  created() { },
  watch: {
    "element.property": {
      deep: true,
      immediate: true,
      handler(val) { },
    },
  },
  methods: {
    onPropertyChange(val, property) {
      if (this.element.id == null) {
        this.element.label = property.label;
      }
    },
  },
};
</script>
