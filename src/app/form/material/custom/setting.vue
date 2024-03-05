<template>
  <el-form label-width="70px" class="list_form">
    <el-form-item label="标识">
      <hite-input v-model="element.name" />
    </el-form-item>
    <!-- <el-form-item label="宽度">
      <el-slider v-model="element.width" :step="1" :min="1" :max="24"></el-slider>
    </el-form-item>
    <el-form-item label="最大高度">
      <el-slider v-model="element.height" :step="20" :min="200" :max="2000"></el-slider>
    </el-form-item> -->
    <el-form-item label="权限">
      <el-checkbox v-model="element.hidden">隐藏</el-checkbox>
    </el-form-item>
    <el-form-item label="类型">
      <hite-radio-group v-model="element.parameters.mode" :options="[{value:'component', label:'组件'},{value:'inner', label:'内部页面'},{value:'html', label:'HTML'},{value:'vue', label:'VUE'}]"></hite-radio-group>
    </el-form-item>
    <el-form-item label="组件" v-if="element.parameters.mode === 'component'">
      <el-input v-model="element.parameters.component" ></el-input>
    </el-form-item>
    <el-form-item label="URL" v-if="element.parameters.mode === 'inner'">
      <el-input v-model="element.parameters.url" ></el-input>
    </el-form-item>
    <el-form-item label="HTML" v-if="element.parameters.mode === 'html'">
      <el-input v-model="element.parameters.code" type="textarea" :autosize="{ minRows: 2, maxRows: 3 }"></el-input>
    </el-form-item>
    <el-form-item label="VUE" v-if="element.parameters.mode === 'vue'">
      <el-input v-model="element.parameters.code" type="textarea" :autosize="{ minRows: 2, maxRows: 3 }"></el-input>
    </el-form-item>
    <el-form-item label="描述">
      <el-input v-model="element.description" type="textarea" :autosize="{ minRows: 2, maxRows: 3 }"></el-input>
    </el-form-item>
  </el-form>
</template>

<script>
import settingMixins from "../settingMixins.js";
export default {
  mixins: [settingMixins],
  components: {
  },
  data() {
    return {
    };
  },
  props: {
    element: {
      type: Object,
    },
    metaTemplate: {},
    metaClass: {},
  },
};
</script>

