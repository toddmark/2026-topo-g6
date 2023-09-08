<template>
  <!-- <el-collapse v-model="activeNames">
    <el-collapse-item title="显示" name="expand"> -->
      <el-form label-width="80px" class="list_form">
        <el-form-item label="标识">
          <itsnow-text v-model="field.name" />
        </el-form-item>
        <el-form-item label="宽度">
          <el-slider v-model="field.width" :step="1" :min="1" :max="24"></el-slider>
        </el-form-item>
        <el-form-item label="权限">
          <el-checkbox v-model="element.hidden">隐藏</el-checkbox>
        </el-form-item>
        <el-form-item label="内容">
          <itsnow-textarea :config="{rows:15, maxlength:500 }" :autoSize="{minRows:15, maxRows:30 }" v-model="element.parameters.html" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="field.description" type="textarea" :autosize="{ minRows: 2, maxRows: 3}"></el-input>
        </el-form-item>
      </el-form>
    <!-- </el-collapse-item>
  </el-collapse> -->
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

