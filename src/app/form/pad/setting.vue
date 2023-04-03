<template>
  <el-tabs v-model="activeName" type="card">
    <el-tab-pane label="基本信息" name="basic">
      <component :is="value.setting" :element="value" :form-class="formClass"></component>
    </el-tab-pane>
    <el-tab-pane label="样式信息" name="style">
      <style-setting v-model="value.style">
      </style-setting>
    </el-tab-pane>
    <el-tab-pane label="脚本" name="script">
      <style-setting v-model="value.script">
      </style-setting>
    </el-tab-pane>
  </el-tabs>
</template>

<script>
import styleSetting from "../item/style.vue"

export default {
  model: {
    prop: "value",
    event: ["change"],
  },
  components: { styleSetting },
  props: {
    value: {
      required: false,
    },
    formClass: {
      required: false,
    },
  },
  data() {
    return {
      activeName: 'basic'
    };
  }
};
</script>
