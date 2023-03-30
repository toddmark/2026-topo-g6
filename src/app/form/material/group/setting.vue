<template>
  <el-collapse v-model="activeNames">
    <el-collapse-item title="显示" name="expand">
      <el-form label-width="60px" class="list_form">
        <el-form-item label="标识">
          <el-input v-model="field.name" />
        </el-form-item>
        <el-form-item label="名称">
          <el-input v-model="field.properties.title"></el-input>
        </el-form-item>
        <el-form-item label="宽度">
          <el-slider v-model="field.width" :step="1" :min="1" :max="24"></el-slider>
        </el-form-item>
        <el-form-item label="隐藏">
          <el-switch v-model="field.hidden"></el-switch>
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="field.description" type="textarea" :autosize="{ minRows: 2, maxRows: 3}"></el-input>
        </el-form-item>
      </el-form>
    </el-collapse-item>
  </el-collapse>
</template>

<script>
import mixins from "../settingMixins.js";

export default {
  mixins: [mixins],
  data() {
    return {
      activeNames: "expand"
    };
  },
  props: {
    field: {
      required: false
    }
  }
};
</script>

<style>
</style>
