<template>
  <!-- <el-collapse v-model="activeNames">
    <el-collapse-item title="显示" name="display"> -->
      <el-form label-width="70px">
        <el-form-item label="标识">
          <el-input v-model="element.name"></el-input>
        </el-form-item>
        <el-form-item label="名称">
          <el-input v-model="element.label"></el-input>
          <el-slider
            v-model="element.parameters.labelWidth"
            :step="10"
            :min="120"
            :max="200"
          ></el-slider>
        </el-form-item>
        <el-form-item label="只读">
          <el-switch v-model="element.readonly"></el-switch>
        </el-form-item>
        <el-form-item label="隐藏">
          <el-switch v-model="element.hidden"></el-switch>
        </el-form-item>
        <el-form-item label="描述">
          <el-input
            v-model="element.description"
            type="textarea"
            :autosize="{ minRows: 2, maxRows: 3 }"
          ></el-input>
        </el-form-item>
      <!-- </el-form>
    </el-collapse-item>
    <el-collapse-item title="数据" name="data">
      <el-form label-width="70px"> -->
        <el-form-item label="开关类型">
          <hite-select
            v-model="element.parameters.type"
            :options="[
              { value: 'switch', label: '开关' },
              { value: 'checkbox', label: '多选框' },
            ]"
          ></hite-select>
        </el-form-item>
        <el-form-item label="必填">
          <el-switch v-model="element.parameters.required"></el-switch>
        </el-form-item>
        <el-form-item label="关联字段">
          <property-select
            v-model="element.property"
            :meta-class="metaClass" :meta-template="metaTemplate"
            :type="propertyType"
            @change="onPropertyChange"
          ></property-select>
        </el-form-item>
        <el-form-item label="默认值">
          <el-switch v-if="element.parameters.type == 'switch'" v-model="element.parameters.defaultValue"></el-switch>
          <el-checkbox v-else v-model="element.parameters.defaultValue"></el-checkbox>
        </el-form-item>
        <el-form-item label="校验">
          <el-select
            v-model="element.parameters.validator"
            placeholder="请选择"
          >
            <el-option
              v-for="item in validatorOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            >
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item
          label="正则表达式"
          v-if="element.parameters.validator == 'pattern'"
        >
          <el-input
            textType="textarea"
            v-model="element.rules.currentValue[1].pattern"
            :autosize="{ minRows: 2, maxRows: 4 }"
          ></el-input>
        </el-form-item>
        <el-form-item
          label="提示信息"
          v-if="element.parameters.validator == 'pattern'"
        >
          <el-input
            textType="textarea"
            v-model="element.rules.currentValue[1].message"
            autosize
          ></el-input>
        </el-form-item>
      </el-form>
    <!-- </el-collapse-item>
  </el-collapse> -->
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
      propertyType: "BOOLEAN",
      validatorOptions: [
        { value: "none", label: "不校验" },
        { value: "pattern", label: "正则表达式" },
      ],
    };
  },
  computed: {},
  created() {},
  watch: {
    "element.property": {
      deep: true,
      immediate: true,
      handler(val) {},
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
