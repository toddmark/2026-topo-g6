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
        @change="onCompPropertyChange"></property-select>
    </el-form-item>
    <el-form-item label="部件类型" v-if="element.property != null">
      <el-input v-model="element.parameters.meta" disabled></el-input>
    </el-form-item>
    <el-form-item label="表单" v-if="element.parameters.meta != null">
      <form-select v-model="element.parameters.form" :category="'component'" :meta="element.parameters.meta"></form-select>
    </el-form-item>
  </el-form>
</template>

<script>
import propertySelect from "../../item/propertySelect.vue";
import formSelect from '@/app/components/formSelect'
import mixins from "../settingMixins.js";
export default {
  mixins: [mixins],
  components: { propertySelect, formSelect },
  props: {
    element: {
      type: Object,
    },
    metaTemplate: {},
    metaClass: {},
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
    onCompPropertyChange(val, property){
      if(property.meta != null){
        if(property.meta.name != null){
          this.element.parameters.meta = property.meta.name;
        }
      }

      this.onPropertyChange(val, property);
    }
  },
};
</script>
