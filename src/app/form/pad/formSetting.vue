<template>
  <el-tabs v-model="activeName" type="card">
    <el-tab-pane label="基本信息" name="basic">
      <el-form label-width="70px">
        <el-form-item label="标签宽度">
          <el-slider v-model="value.parameters.labelWidth" :step="10" :min="120" :max="200"></el-slider>
        </el-form-item>
      </el-form>
    </el-tab-pane>
    <el-tab-pane label="样式信息" name="style">
      <style-setting v-model="value.style">
      </style-setting>
    </el-tab-pane>
    <el-tab-pane label="脚本" name="scripts">
      <script-setting v-model="value.scripts" :type="'form'">
      </script-setting>
    </el-tab-pane>
  </el-tabs>
</template>

<script>
import styleSetting from "@/app/form/item/styleSetting.vue";
import scriptSetting from "@/app/form/item/scriptSetting.vue";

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
  },
  data() {
    return {
      activeName: 'basic'
    };
  },
  computed: {
  }
};
</script>