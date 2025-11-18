<template>
  <div>
    <!-- -->
    <hite-dialog title="全局配置" :visible.sync="visible" width="60%" top="10vh" @close="closeDialog">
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
              <!-- <hite-col :span="12">
                <hite-form-item label="图元风格" prop="label">
                  <el-radio-group :disabled="!showNodeStyle" v-model="form.nodeStyle" @change="updateForm('nodeStyle')">
                    <el-radio label="normal" class="node-style">
                      <svg-icon :icon-class="`topo-node-normal-${$$theme}`" />
                    </el-radio>
                    <el-radio label="card" class="node-style">
                      <svg-icon :icon-class="`topo-node-card-${$$theme}`" />
                    </el-radio>
                  </el-radio-group>
                  <el-popover placement="top-start" width="200" trigger="hover" content="修改图元风格会对当前拓扑图所有图元生效。">
                    <hite-svg-theme class="node-style-tip-icon" slot="reference" icon="#icon-a-ziyuan1" />
                  </el-popover>
                </hite-form-item>
              </hite-col> -->
              <hite-col :span="12" class="">
                <hite-form-item label="文本大小" prop="label">
                  <el-input-number
                    controls-position="right"
                    v-model="form.nodeFontSize"
                    @change="updateForm('nodeFontSize')"
                    :min="12"
                    :max="50"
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
                        <img :src="getLineShapeImg(item.value)" />
                        {{ item.label }}
                      </span>
                    </el-option>
                  </hite-select>
                  <div class="line-shape-selected">
                    <img :src="getLineShapeImg(form.lineShape)" />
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
                        <img :src="getLineShapeImg(item.img)" />
                        {{ item.label }}
                      </span>
                    </el-option>
                  </hite-select>
                  <div class="line-shape-selected">
                    <img :src="getLineShapeImg(form.lineDash === 1 ? 'topo-line' : 'dash')" />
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
                    :disabled="form.lineShape === 'topo-polyline'"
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
                        <img :src="getLineShapeImg(item.img)" />
                        {{ item.label }}
                      </span>
                    </el-option>
                  </hite-select>
                  <div class="line-shape-selected">
                    <img :src="getLineShapeImg(form.lineArrow)" />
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
                    :max="50"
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
              <hite-col :span="12" class="mt10">
                <hite-form-item label="下标背景" prop="label">
                  <hite-color-picker
                    v-model="form.linkSubTitleBgColor"
                    @change="updateForm('linkSubTitleBgColor')"
                    class="text-edit-picker"
                  ></hite-color-picker>
                </hite-form-item>
              </hite-col>
            </hite-row>
          </hite-collapse-item>
        </hite-form>
      </hite-collapse>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="resetForm">恢复至默认</hite-button>
        <hite-button type="default" @click="closeDialog">取消</hite-button>
        <hite-button @click="confirmDialog">确认</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script>
import { nodeLabelOptions, linkLabelOptions, arrowOptions } from "../constant";
import {
  edgesToG6,
  getDefaultColor,
  getLinkSubTitleColor,
  isFloatImgById,
  isTerminalNode,
} from "../g6Assets/utils";
import { getLinkTableConfig } from "../mainTopo/utils/config";

const initForm = {
  // 图元尺寸
  nodeSize: 50,
  // 文本大小
  nodeFontSize: 12,
  // 图元下标
  nodeLabelType: [nodeLabelOptions[1].value],
  // 文本颜色
  labelColor: getDefaultColor(),
  // 线条形状
  lineShape: "topo-line",
  // 实\虚线
  lineDash: 1,
  // 箭头
  lineArrow: "topo-line",
  // 粗细
  lineWidth: 2,
  // 文本大小
  lineFontSize: 12,
  // 文本颜色
  lineTextColor: getDefaultColor(),
  // 链路下标
  linkLabelType: [],
  // 下标背景
  linkSubTitleBgColor: getLinkSubTitleColor(),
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
      arrowOptions,
      visible: false,
      nodeLabelOptions,
      linkLabelOptions,
      showNodeStyle: true,
      form: { ...initForm },
    };
  },

  watch: {
    visible(newVal) {
      if (newVal) {
        this.form = {
          ...initForm,
          ...this.config,
        };

        this.checkDefaultColor();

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
    "form.lineShape": {
      handler(val) {
        // 选择折线，那么line-arrow不允许设置
        if (val === "topo-polyline") {
          this.form.lineArrow = "topo-line";
        }
      },
      immediate: true,
    },
  },

  mounted() {},

  methods: {
    updateForm(type) {},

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
        linkSubTitleBgColor,
      } = this.form;

      const nodes = this.graph.findAllByState("node", "selected");
      const edges = this.graph.findAllByState("edge", "selected");

      let isAll = true;
      if (nodes.length + edges.length > 0) {
        isAll = false;
      }

      const allNodes = this.graph
        .getNodes()
        .filter(
          (item) =>
            !isFloatImgById(item.getModel().id) &&
            !isTerminalNode(item.getModel())
        );

      allNodes.forEach((item) => {
        const model = item.getModel();
        model.type =
          this.form.nodeStyle === "normal" ? "topo-node" : "topo-node-card";
        this.graph.updateItem(item, model);
      });

      allNodes.forEach((item) => {
        let model = item.getModel();
        let isSelect = item.hasState("selected");
        const modelNew = {
          width: nodeSize,
          height: nodeSize,
        };
        const configNew = {};
        configNew.fontSize = nodeFontSize;
        configNew.nodeLabelType = nodeLabelType;

        modelNew.config = {
          ...model.config,
          ...configNew,
        };

        const styleNew = {};
        styleNew.text = {
          color: labelColor,
        };
        modelNew.style = {
          ...model.style,
          ...styleNew,
        };

        if (isAll || isSelect) {
          model = {
            ...model,
            ...modelNew,
          };
          if (isAll) {
            this.graph.updateItem(item, model);
          } else if (isSelect) {
            this.graph.updateItem(item, model);
          }
        }
      });

      this.graph.getEdges().forEach((item) => {
        let isSelect = item.hasState("selected");
        let model = item.getModel();
        if (model.config?.notSave) {
        // if (model.config?.disableLineDash || model.config?.notSave) {
          // 数据库中间件连线不处理 createHostToSoftwareLink
          return;
        }
        const modelNew = {};
        const { config } = model;

        const styleNew = {};
        // 需求变更全局配置只更新示意线路，物理链路不做处理
        if (model.config.isVirtualEdge) {
          styleNew.lineDash = lineDash;
        }
        styleNew.lineWidth = lineWidth;
        styleNew.text = {
          color: lineTextColor,
        };

        modelNew.style = {
          ...model.style,
          ...styleNew,
        };

        const configNew = {};
        configNew.arrow = lineArrow;

        configNew.fontSize = lineFontSize;
        configNew.linkLabelType = linkLabelType;
        configNew.linkSubTitleBgColor = linkSubTitleBgColor;

        if (
          lineShape === "topo-quadratic" &&
          config.disableLineShape === undefined
        ) {
          configNew.curveOffset = 60;
        }

        modelNew.config = {
          ...model.config,
          ...configNew,
        };

        if (isAll || isSelect) {
          if (!config.disableLineShape) {
            // 平行线不允许修改线形
            modelNew.shape = lineShape;
          }
          model = {
            ...model,
            ...modelNew,
          };

          const result = edgesToG6([model], this.form, this.graph, {
            AlarmLevel: this.__getTopoAlarmLevel(),
          })[0];

          if (isAll) {
            this.graph.updateItem(item, result);
          } else if (isSelect) {
            this.graph.updateItem(item, result);
          }
        }
      });

      this.topoRef.sortLayerOrder();

      this.topoRef.$refs?.topoTool.getTopoSearchResult();

      this.closeDialog();
    },

    closeDialog() {
      this.visible = false;
    },

    resetForm() {
      this.form = {
        ...initForm,
      };
      this.form.labelColor = getDefaultColor();
      this.form.lineTextColor = getDefaultColor();
      this.form.linkSubTitleBgColor = getLinkSubTitleColor();
    },

    getLineShapeImg(value) {
      return require(`@static/images/topo/arrow/${value}.svg`);
    },
    checkDefaultColor() {
      const DefaultColor = ["#000000", "#ffffff"];
      if (DefaultColor.includes(this.form.labelColor)) {
        this.form.labelColor = getDefaultColor();
      }
      if (DefaultColor.includes(this.form.lineTextColor)) {
        this.form.lineTextColor = getDefaultColor();
      }
      if (DefaultColor.includes(this.form.linkSubTitleBgColor)) {
        this.form.linkSubTitleBgColor = getLinkSubTitleColor();
      }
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

.node-style-tip-icon {
  position: relative;
  left: 14px;
  width: 20px;
  height: 20px;
  cursor: pointer;
}
</style>
