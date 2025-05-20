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
    <el-form-item label="必填">
      <hite-switch v-model="element.parameters.required"></hite-switch>
    </el-form-item>
    <el-form-item label="关联字段">
      <property-select v-model="element.property" :meta-class="metaClass" :meta-template="metaTemplate"
        :type="propertyType" @change="onCompPropertyChange"></property-select>
    </el-form-item>
    <el-form-item label="部件类型" v-if="element.property != null">
      <el-col :span="16">
        <el-input v-model="element.parameters.meta" disabled></el-input>
      </el-col>
      <el-col :span="8">
        <hite-select v-model="element.parameters.relationType" :enum="'meta_relation_type'" placeholder="请选择" disabled></hite-select>
      </el-col>
    </el-form-item>
    <el-form-item label="表单" v-if="element.parameters.meta != null">
      <form-select v-model="element.parameters.form" :category="'component'"
        :meta="element.parameters.meta"></form-select>
    </el-form-item>
    <el-form-item label="权限" v-if="element.parameters.form != null && element.parameters.form != ''">
      <el-row>
        <el-col :span="12">
          <el-checkbox v-model="element.parameters.action.create">新增</el-checkbox>
        </el-col>
        <el-col :span="12">
          <el-checkbox v-model="element.parameters.action.select">选择</el-checkbox>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-checkbox v-model="element.parameters.action.update">修改</el-checkbox>
        </el-col>
        <el-col :span="12">
          <el-checkbox v-model="element.parameters.action.delete">删除</el-checkbox>
        </el-col>
      </el-row>
    </el-form-item>
    <el-form-item v-if="element.parameters.action.select || element.parameters.action.create" label="数量限制">
      <el-input-number size="mini" controls-position="right" v-model="element.parameters.limit" :min="-1" :max="100">
      </el-input-number>
    </el-form-item>
  </el-form>
</template>

<script>
import labelSetting from "../../item/labelSetting.vue";
import propertySelect from "../../item/propertySelect.vue";
import formSelect from '@/app/components/form/select'
import mixins from "../settingMixins.js";
export default {
  mixins: [mixins],
  components: { propertySelect, formSelect, labelSetting },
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
      propertyType: "COMPONENT",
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
    onCompPropertyChange(val, property) {
      if (property.meta != null) {
        if (property.meta.name != null) {
          this.element.parameters.meta = property.meta.name;
          this.element.parameters.relationType = property.meta.relationType
        }
      }

      this.onPropertyChange(val, property);
    }
  },
};
</script>
