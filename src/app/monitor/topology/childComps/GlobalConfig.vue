<template>
  <div>
    <!-- -->
    <hite-dialog
      title="全局设置"
      :visible.sync="visible"
      width="60%"
      top="10vh"
      @close="closeDialog"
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
                    @change="updateForm('nodeSize')"
                    :min="50"
                    :max="200"
                  />
                </hite-form-item>
              </hite-col>
              <hite-col :span="12">
                <hite-form-item label="图元风格" prop="label">
                  <el-radio-group
                    v-model="form.nodeStyle"
                    @change="updateForm('nodeStyle')"
                  >
                    <el-radio
                      :disabled="!showNodeStyle"
                      label="normal"
                      class="node-style"
                    >
                      <svg-icon :icon-class="`topo-node-normal-${$$theme}`" />
                    </el-radio>
                    <el-radio
                      :disabled="!showNodeStyle"
                      label="card"
                      class="node-style"
                    >
                      <svg-icon :icon-class="`topo-node-card-${$$theme}`" />
                    </el-radio>
                  </el-radio-group>
                </hite-form-item>
              </hite-col>
              <hite-col :span="12" class="mt10">
                <hite-form-item label="文本大小" prop="label">
                  <el-input-number
                    controls-position="right"
                    v-model="form.nodeFontSize"
                    @change="updateForm('nodeFontSize')"
                    :min="12"
                    :max="20"
                  />
                </hite-form-item>
              </hite-col>
              <hite-col :span="12" class="mt10">
                <hite-form-item label="文本颜色" prop="label">
                  <hite-color-picker
                    v-model="form.labelColor"
                    @change="updateForm('labelColor')"
                    class="text-edit-picker"
                  ></hite-color-picker>
                </hite-form-item>
              </hite-col>
              <hite-col :span="12" class="mt10">
                <hite-form-item label="图元下标" prop="label">
                  <hite-checkbox-group v-model="form.nodeLabelType">
                    <span
                      class="checkbox-item"
                      v-for="item in nodeLabelOptions"
                    >
                      <hite-checkbox
                        @change="updateForm('nodeLabelType')"
                        class="topo-tool-check"
                        :label="item.value"
                        >{{ item.label }}</hite-checkbox
                      >
                    </span>
                  </hite-checkbox-group>
                </hite-form-item>
              </hite-col>
            </hite-row>
          </hite-collapse-item>
          <hite-collapse-item title="链路" name="2">
            <hite-row class="content">
              <hite-col :span="12">
                <hite-form-item
                  label="线条形状"
                  prop="label"
                  class="edge-edit-line-shape"
                >
                  <hite-select
                    v-model="form.lineShape"
                    @change="updateForm('lineShape')"
                    placeholder="请选择"
                  >
                    <el-option
                      v-for="item in shapeOptions"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    >
                      <span>
                        <img
                          :src="`/static/images/topo/arrow/${item.value}.svg`"
                        />
                        {{ item.label }}
                      </span>
                    </el-option>
                  </hite-select>
                  <div class="line-shape-selected">
                    <img
                      :src="`/static/images/topo/arrow/${form.lineShape}.svg`"
                    />
                  </div>
                </hite-form-item>
              </hite-col>
              <hite-col :span="12">
                <hite-form-item
                  label="实\虚线"
                  prop="label"
                  class="edge-edit-line-shape"
                >
                  <hite-select
                    v-model="form.lineDash"
                    @change="updateForm('lineDash')"
                    placeholder="请选择"
                  >
                    <el-option
                      v-for="item in typeOptions"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    >
                      <span>
                        <img
                          :src="`/static/images/topo/arrow/${item.img}.svg`"
                        />
                        {{ item.label }}
                      </span>
                    </el-option>
                  </hite-select>
                  <div class="line-shape-selected">
                    <img
                      :src="`/static/images/topo/arrow/${
                        form.lineDash === 1 ? 'topo-line' : 'dash'
                      }.svg`"
                    />
                  </div>
                </hite-form-item>
              </hite-col>
              <hite-col :span="12" class="mt10">
                <hite-form-item
                  label="箭头"
                  prop="label"
                  class="edge-edit-line-shape"
                >
                  <hite-select
                    v-model="form.lineArrow"
                    placeholder="请选择"
                    @change="updateForm('lineArrow')"
                  >
                    <el-option
                      v-for="item in arrowOptions"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    >
                      <span>
                        <img
                          :src="`/static/images/topo/arrow/${item.img}.svg`"
                        />
                        {{ item.label }}
                      </span>
                    </el-option>
                  </hite-select>
                  <div class="line-shape-selected">
                    <img
                      :src="`/static/images/topo/arrow/${form.lineArrow}.svg`"
                    />
                  </div>
                </hite-form-item>
              </hite-col>
              <hite-col :span="12" class="mt10">
                <hite-form-item label="粗细" prop="label">
                  <el-input-number
                    controls-position="right"
                    v-model="form.lineWidth"
                    @change="updateForm('lineWidth')"
                    :step="0.1"
                    :min="1"
                    :max="10"
                  ></el-input-number>
                </hite-form-item>
              </hite-col>
              <hite-col :span="12" class="mt10">
                <hite-form-item label="文本大小" prop="label">
                  <el-input-number
                    controls-position="right"
                    @change="updateForm('lineFontSize')"
                    v-model="form.lineFontSize"
                    :min="12"
                    :max="20"
                  />
                </hite-form-item>
              </hite-col>
              <hite-col :span="12" class="mt10">
                <hite-form-item label="文本颜色" prop="label">
                  <hite-color-picker
                    v-model="form.lineTextColor"
                    @change="updateForm('lineTextColor')"
                    class="text-edit-picker"
                  ></hite-color-picker>
                </hite-form-item>
              </hite-col>
              <hite-col :span="12" class="mt10">
                <hite-form-item label="链路下标" prop="label">
                  <hite-checkbox-group v-model="form.linkLabelType">
                    <span
                      class="checkbox-item"
                      v-for="item in linkLabelOptions"
                    >
                      <hite-checkbox
                        @change="updateForm('linkLabelType')"
                        class="topo-tool-check"
                        :label="item.value"
                        >{{ item.label }}</hite-checkbox
                      >
                    </span>
                  </hite-checkbox-group>
                </hite-form-item>
              </hite-col>
            </hite-row>
          </hite-collapse-item>
        </hite-form>
      </hite-collapse>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeDialog">取消</hite-button>
        <hite-button @click="confirmDialog">确认</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script>
import { nodeLabelOptions, linkLabelOptions } from "../constant";
import { edgesToG6 } from "../g6Assets/utils";

const initForm = {
  nodeSize: 50,
  nodeFontSize: 12,
  nodeLabelType: [],
  labelColor: "#000",
  lineShape: "topo-line",
  lineDash: 1,
  lineArrow: "topo-line",
  lineWidth: 1,
  lineFontSize: 12,
  lineTextColor: "#000",
  linkLabelType: [],
  nodeStyle: "normal",
};

export default {
  name: "HportalGlobalConfig",
  props: {
    config: {},
    graph: {},
    topoRef: {},
  },
  data() {
    return {
      shapeOptions: [
        { value: "topo-line", label: "直线" },
        { value: "topo-quadratic", label: "弧线" },
        { value: "topo-polyline", label: "折线" },

        // { value: "topo-arc", label: "圆弧" }, // label 为空无法进入编辑态，弃用
        { value: "topo-cubic", label: "三次贝塞尔曲线" },
      ],
      typeOptions: [
        { value: 1, label: "实线", img: "topo-line" },
        { value: 4, label: "虚线", img: "dash" },
      ],
      arrowOptions: [
        { value: "topo-line", label: "无", img: "topo-line" },
        { value: "left-right", label: "双向箭头", img: "left-right" },
        { value: "left", label: "单向箭头-左", img: "left" },
        { value: "right", label: "单向箭头-右", img: "right" },
      ],
      visible: false,
      nodeLabelOptions,
      linkLabelOptions,
      showNodeStyle: true,
      form: { ...initForm },
      needUpdate: [],
    };
  },

  watch: {
    visible(newVal) {
      if (newVal) {
        this.form = {
          ...initForm,
          ...this.config,
        };
        if (this.graph) {
          if (this.graph.getNodes().length > 300) {
            this.showNodeStyle = false;
          }
        }
      }
    },
    config(newVal) {
      this.form = {
        ...this.form,
        ...newVal,
      };
    },
  },

  mounted() {},

  methods: {
    updateForm(type) {
      if (!this.needUpdate.includes(type)) {
        this.needUpdate.push(type);
      }
    },

    confirmDialog() {
      // 数据回填
      this.$emit("updateTopoConfig", null, this.form);

      // 拓扑更新
      const {
        nodeSize,
        nodeFontSize,
        nodeLabelType,
        labelColor,
        lineShape,
        lineDash,
        lineArrow,
        lineWidth,
        lineFontSize,
        lineTextColor,
        linkLabelType,
      } = this.form;

      this.graph.getNodes().forEach((item) => {
        let model = item.getModel();
        const configNew = {};
        if (this.needUpdate.includes("nodeFontSize")) {
          configNew.fontSize = nodeFontSize;
        }
        if (this.needUpdate.includes("nodeLabelType")) {
          configNew.nodeLabelType = nodeLabelType;
        }
        model.config = {
          ...model.config,
          ...configNew,
        };

        const styleNew = {};
        if (this.needUpdate.includes("labelColor")) {
          styleNew.text = {
            color: labelColor,
          };
        }
        model.style = {
          ...model.style,
          ...styleNew,
        };

        let modelNew = {};
        if (this.needUpdate.includes("nodeSize")) {
          modelNew = {
            width: nodeSize,
            height: nodeSize,
          };
        }

        if (this.needUpdate.includes("nodeStyle")) {
          model.type =
            this.form.nodeStyle === "normal" ? "topo-node" : "topo-node-card";
        }
        model = {
          ...model,
          ...modelNew,
        };

        this.graph.updateItem(item, model);
      });

      this.graph.getEdges().forEach((item) => {
        let model = item.getModel();
        const { config } = model;

        const styleNew = {};
        if (this.needUpdate.includes("lineDash")) {
          styleNew.lineDash = lineDash;
        }
        if (this.needUpdate.includes("lineWidth")) {
          styleNew.lineWidth = lineWidth;
        }
        if (this.needUpdate.includes("lineTextColor")) {
          styleNew.text = {
            color: lineTextColor,
          };
        }

        model.style = {
          ...model.style,
          ...styleNew,
        };

        const configNew = {};
        if (this.needUpdate.includes("lineArrow")) {
          configNew.arrow = lineArrow;
        }

        if (this.needUpdate.includes("lineFontSize")) {
          configNew.fontSize = lineFontSize;
        }
        if (this.needUpdate.includes("linkLabelType")) {
          configNew.linkLabelType = linkLabelType;
        }
        model.config = {
          ...model.config,
          ...configNew,
        };

        const modelNew = {};
        if (this.needUpdate.includes("lineShape")) {
          modelNew.shape = lineShape;
        }
        if (!config.disableLineShape) {
          // 平行线不允许修改线形
          model = {
            ...model,
            ...modelNew,
          };
        }

        const result = edgesToG6([model], this.form, this.graph, {
          AlarmLevel: this.__getTopoAlarmLevel(),
        })[0];

        console.log("🚀 ~ this.graph.getEdges ~ result:", result)
        this.graph.updateItem(item, result);
      });

      if (this.needUpdate.includes("nodeStyle")) {
        this.graph.changeData();
        this.topoRef.sortLayerOrder();
      }

      if (this.needUpdate.includes("nodeLabelType")) {
        this.topoRef.$refs?.topoTool.getTopoSearchResult();
      }

      this.closeDialog();
    },

    closeDialog() {
      this.visible = false;
      this.needUpdate = [];
    },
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
.text-edit-picker {
  width: 100%;
  ::v-deep .font-color-outer-wrapper {
    width: 100%;
    height: 32px;
  }
  ::v-deep .color-eye {
    width: 98%;
  }
}
.mt10 {
  margin-top: 10px;
}
.edge-edit-line-shape {
  position: relative;
  ::v-deep .el-input__inner {
    padding-left: 60px;
  }
  .line-shape-selected {
    position: absolute;
    top: 4px;
    left: 18px;
  }
}
.node-style {
  &:first-child {
    ::v-deep .el-radio__label {
      margin-left: 5px;
      padding-left: 30px;
      margin-right: 30px;
      svg {
        scale: 5;
      }
    }
  }
  &:last-child {
    ::v-deep .el-radio__label {
      margin-left: 20px;
      padding-left: 20px;
      svg {
        scale: 3.5;
      }
    }
  }
}
</style>
