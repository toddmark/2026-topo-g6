<template>
  <el-tabs v-model="activeName" class="pad-setting">
    <el-tab-pane :label="metaClass" name="basic">
      <component :is="setting" :element="value" :meta-class="metaClass" :meta-template="metaTemplate"></component>
    </el-tab-pane>
    <el-tab-pane label="样式" name="style">
      <style-setting v-model="value.style">
      </style-setting>
    </el-tab-pane>
    <el-tab-pane label="脚本" name="scripts">
      <script-setting v-model="value.scripts" :type="value.type">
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
    metaTemplate: {},
    metaClass: {
      required: true,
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
<style lang="scss">
  .pad-setting {
    .el-tabs__header {
      border-bottom: 0 none !important;
      .el-tabs__nav-wrap {
        &::after {
          height: 1px;
          background-color: #3C4253;
        }
      }
      .el-tabs__item {
        border: 0 none !important;
        background: transparent !important;
        font-size: 14px;
        font-weight: 400;
        color: #FFFFFF;
        &.is-active {
          color: #39ADFF;
        }
      }
    }
    .el-tabs__content {
      .el-tab-pane {
        &#pane-basic {
          padding-left: 12px;
          padding-right: 20px;
        }
        &#pane-style {
          padding-left: 16px;
          padding-right: 16px;
        }
        &#pane-scripts {
          padding-left: 26px;
          padding-right: 26px;
        }
      }
    }
  }
</style>
