<template>
  <el-tabs v-model="activeName" type="card">
    <el-tab-pane label="基本" name="basic">
      <component style="background: #303133;" :is="setting" :element="value" :form-class="formClass"></component>
    </el-tab-pane>
    <el-tab-pane label="样式" name="style">
      <style-setting style="background: #303133;" v-model="value.style">
      </style-setting>
    </el-tab-pane>
    <el-tab-pane label="脚本" name="scripts">
      <script-setting style="background: #303133;" v-model="value.scripts" :type="value.type">
      </script-setting>
    </el-tab-pane>
  </el-tabs>
</template>

<script>
import styleSetting from "@/app/form/item/styleSetting.vue";
import scriptSetting from "@/app/form/item/scriptSetting.vue";
import warehouse from "@/app/form/material/warehouse.js";

export default {
  model: {
    prop: "value",
    event: ["change"],
  },
  components: { styleSetting, scriptSetting },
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
  },
  computed: {
    setting(){
      let config = warehouse.getConfig(this.value.type);
      return config.setting;
    }
  }
};
</script>
