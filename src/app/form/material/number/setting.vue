<template>
  <!-- <el-collapse v-model="activeNames">
    <el-collapse-item title="显示" name="display"> -->
      <el-form :model="element" ref="element" label-width="100px">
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
      <el-form :model="element" ref="element" label-width="70px"> -->
        <el-form-item label="最大值">
          <el-input-number
            v-model="element.parameters.max"
            :controls="false"
            :min="0"
            :max="Infinity"
            @change="change"
          ></el-input-number>
        </el-form-item>
        <el-form-item label="最小值">
          <el-input-number
            v-model="element.parameters.min"
            :controls="false"
            :min="0"
            :max="Infinity"
          ></el-input-number>
        </el-form-item>
        <el-form-item label="计数器步长">
          <el-input-number
            v-model="element.parameters.step"
            :controls="false"
            :min="0"
            :max="Infinity"
          ></el-input-number>
        </el-form-item>
        <el-form-item label="数值精度">
          <el-input-number
            v-model="element.parameters.precision"
            :controls="false"
            :min="0"
          ></el-input-number>
        </el-form-item>
        <el-form-item label="控制按钮位置">
          <hite-select
            v-model="element.parameters.controlsPosition"
            :options="[
              { value: 'right', label: '靠右' },
              { value: 'null', label: '正常' },
            ]"
          ></hite-select>
        </el-form-item>

        <el-form-item label="必填">
          <el-switch v-model="element.parameters.required"></el-switch>
        </el-form-item>
        <el-form-item label="关联字段">
          <!-- element.property是表中某个字段 -->
          <property-select
            v-model="element.property"
            :meta-class="metaClass"
            :type="propertyType"
            @change="onPropertyChange"
          ></property-select>
        </el-form-item>
        <el-form-item label="默认值">
          <el-input-number
            v-model="element.parameters.defaultValue"
            :controls="false"
            :min="0"
          ></el-input-number>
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
      propertyType: "INTEGER",
      validatorOptions: [
        { value: "none", label: "不校验" },
        { value: "pattern", label: "正则表达式" },
      ],
    };
  },
  computed: {},
  created() {},
  watch: {
    "element.parameters.min": {
      deep: true,
      handler: function (val) {
        if (this.element.parameters.max < val) {
          this.$nextTick(() => {
            this.element.parameters.min = this.element.parameters.max;
          });
        }
      },
    },
    "element.property": {
      deep: true,
      immediate: true,
      handler(val) {},
    },
  },
  methods: {
    change(newVal, oldVal) {
      if (this.element.parameters.min > newVal) {
        this.$nextTick(() => {
          this.element.parameters.max = this.element.parameters.min;
        });
      }
    },
    onPropertyChange(val, property) {
      if (this.element.id == null) {
        this.element.label = property.label;
        this.element.parameters.precision = property.decimals;
      }
    },
  },
};
</script>
