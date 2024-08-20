<template>
  <el-tabs v-model="activeName" class="form-setting">
    <el-tab-pane name="basic">
      <span slot="label" class="tab-pane-text">基本信息</span>
      <el-form label-width="65px">
        <el-form-item label="标签宽度">
          <el-slider v-model="value.parameters.labelWidth" :step="10" :min="120" :max="200" style="margin-left: 8px;"></el-slider>
        </el-form-item>
      </el-form>
    </el-tab-pane>
    <el-tab-pane name="style">
      <span slot="label" class="tab-pane-text">样式信息</span>
      <style-setting v-model="value.style">
      </style-setting>
    </el-tab-pane>
    <el-tab-pane name="scripts">
      <span slot="label" class="tab-pane-text">脚本</span>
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
<style lang="scss">
  .form-setting {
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
        .tab-pane-text {
          padding-left: 12px;
          padding-right: 12px;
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