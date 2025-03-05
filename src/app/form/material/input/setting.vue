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
    <el-form-item label="类型">
      <el-select v-model="element.parameters.inputType" placeholder="请选择">
        <el-option v-for="item in typeOptions" :key="item.value" :label="item.label" :value="item.value">
        </el-option>
      </el-select>
    </el-form-item>
    <el-form-item label="必填">
      <hite-switch v-model="element.parameters.required"></hite-switch>
    </el-form-item>
    <el-form-item label="关联字段">
      <property-select v-model="element.property" :meta-class="metaClass" :meta-template="metaTemplate"
        :type="propertyType" @change="onPropertyChange"></property-select>
    </el-form-item>
    <el-form-item v-if="element.parameters.inputType == 'textarea'" label="行数">
      <el-input-number size="mini" controls-position="right" v-model="element.parameters.rows" :min="1" :max="20">
      </el-input-number>
    </el-form-item>
    <el-form-item label="默认值">
      <el-input textType="textarea" v-model="element.parameters.defaultValue" autosize></el-input>
    </el-form-item>
    <el-form-item label="长度">
      <el-input-number v-model="element.parameters.max" controls-position="right" :min="0" :max="Infinity"></el-input-number>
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
    <el-form-item label="单位">
      <el-input v-model="element.parameters.unit"></el-input>
    </el-form-item>
    <el-form-item label="单位转换">
      <hite-checkbox v-model="element.parameters.unitConvert"></hite-checkbox>
    </el-form-item>
  </el-form>
</template>

<script>
import labelSetting from "../../item/labelSetting.vue";
import propertySelect from "../../item/propertySelect.vue";
import mixins from "../settingMixins.js";
export default {
  mixins: [mixins],
  components: { propertySelect, labelSetting},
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
      propertyType: {"STRING":true,"IP":true,"INTEGER":true,"LONG":true},
      typeOptions: [{ value: "text", label: "单行文本" }, { value: "textarea", label: "多行文本" }, { value: "password", label: "密码" }],
      validatorOptions: [{ value: "none", label: "不校验" }, { value: "pattern", label: "正则表达式" }]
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
    onPropertyChange(val, property) {
      if (this.element.id == null) {
        this.element.label = property.label;
        this.element.parameters.precision = property.decimals;
      }
    },
  },
};
</script>
