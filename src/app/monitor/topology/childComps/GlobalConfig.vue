<template>
  <div>
    <!-- -->
    <hite-dialog
      title="同步设置"
      :visible.sync="visible"
      width="60%"
      top="10vh"
      @close="closeSync"
    >
      <hite-collapse>
        <hite-form
          :model="form"
          label-position="right"
          label-width="140px"
          ref="form"
          class="content-form"
        >
          <hite-collapse-item title="图元" name="1">
            <hite-row class="content">
              <hite-col :span="12">
                <hite-form-item label="图元尺寸" prop="label">
                  <el-input-number
                    controls-position="right"
                    v-model="form.nodeSize"
                    :min="50"
                    :max="200"
                  />
                </hite-form-item>
              </hite-col>
              <hite-col :span="12">
                <hite-form-item label="文本大小" prop="label">
                  <el-input-number
                    controls-position="right"
                    v-model="form.nodeFontSize"
                    :min="12"
                    :max="50"
                  />
                </hite-form-item>
              </hite-col>
              <hite-col :span="12">
                <hite-form-item label="图元下标" prop="label">
                  <hite-checkbox-group v-model="form.nodeLabelType">
                    <span class="checkbox-item" v-for="item in nodeLabelOptions">
                      <hite-checkbox
                        class="topo-tool-check"
                        :label="item.value"
                        >{{ item.label }}</hite-checkbox
                      >
                    </span>
                  </hite-checkbox-group>
                </hite-form-item>
              </hite-col>
              <hite-col :span="12">
                <hite-form-item label="文本颜色" prop="label"> </hite-form-item>
              </hite-col>
            </hite-row>
          </hite-collapse-item>
          <hite-collapse-item title="链路" name="2">
            <hite-row class="content">
              <hite-col :span="12">
                <hite-form-item label="线条形状" prop="label"> </hite-form-item>
              </hite-col>
              <hite-col :span="12">
                <hite-form-item label="实\虚线" prop="label"> </hite-form-item>
              </hite-col>
              <hite-col :span="12">
                <hite-form-item label="箭头" prop="label"> </hite-form-item>
              </hite-col>
              <hite-col :span="12">
                <hite-form-item label="粗细" prop="label"> </hite-form-item>
              </hite-col>
              <hite-col :span="12">
                <hite-form-item label="文本大小" prop="label"> </hite-form-item>
              </hite-col>
              <hite-col :span="12">
                <hite-form-item label="文本颜色" prop="label"> </hite-form-item>
              </hite-col>
              <hite-col :span="12">
                <hite-form-item label="链路下标" prop="label"> </hite-form-item>
              </hite-col>
            </hite-row>
          </hite-collapse-item>
        </hite-form>
      </hite-collapse>
    </hite-dialog>
  </div>
</template>

<script>
import { nodeLabelOptions } from "../constant";

export default {
  name: "HportalGlobalConfig",

  data() {
    return {
      visible: false,
      nodeLabelOptions,
      form: { nodeSize: 50, nodeFontSize: 12, nodeLabelType: [] },
    };
  },

  mounted() {},

  methods: {
    closeSync() {},
  },
};
</script>

<style lang="scss" scoped>
.content-form {
  padding: 10px;
}
.content {
  margin-top: 20px;
}
.checkbox-item {
  display: inline-block;
  line-height: 33px;
}
</style>
