<template>
  <hite-form
    label-position="left"
    ref="form"
    :model="form"
    label-width="80px"
    class="edge-edit"
  >
    <el-collapse class="collapse" @change="handleChange" v-model="name">
      <el-collapse-item title="基本信息" name="1">
        <div v-if="!form.resourceId" class="multi-label-container">
          <span class="iconfont icon-cuowutishi multi-label-icon"></span>
          <span class="multi-label-tip">勾选链路下标显示内容</span>
          <hite-form-item :label="linkLabelOptions[0].label" iStyle=".">
            <hite-input
              :maxlength="50"
              @blur="updateNodeInfo"
              v-model="form.config.labelName"
              class="multi-label-input"
            ></hite-input>
            <hite-checkbox
              class="multi-label-checkbox"
              :value="form.showLabel"
              @change="virtualEdgeLabel"
            />
          </hite-form-item>
        </div>

        <!-- 物理链路 -->
        <div v-if="form.resourceId" class="multi-label-container">
          <span class="iconfont icon-cuowutishi multi-label-icon"></span>
          <span class="multi-label-tip">勾选链路下标显示内容</span>
          <hite-form-item :label="linkLabelOptions[0].label" iStyle=".">
            <hite-input
              :maxlength="50"
              @blur="updateNodeInfo"
              v-model="form.config.labelName"
              :class="form.resourceId && 'multi-label-input'"
            ></hite-input>
            <hite-checkbox
              class="multi-label-checkbox"
              :value="labelNameChecked"
              @change="changeMultiLabel(linkLabelOptions[0].value)"
            />
          </hite-form-item>

          <hite-form-item :label="linkLabelOptions[1].label" iStyle=".">
            <span
              @click="toResourcePickerClick"
            >
              <hite-input
                :maxlength="50"
                @blur="updateNodeInfo"
                :value="form.config.resourceInfo.label"
                :class="form.resourceId && 'multi-label-input blue-link'"
                readonly
              ></hite-input>
            </span>
            <hite-checkbox
              class="multi-label-checkbox"
              :value="labelChecked"
              @change="changeMultiLabel(linkLabelOptions[1].value)"
            />
          </hite-form-item>

          <hite-form-item :label="linkLabelOptions[2].label" iStyle=".">
            <hite-input
              :maxlength="50"
              @blur="updateNodeInfo"
              :value="`${
                form.config.resourceInfo.fromPortAbbr ||
                form.config.resourceInfo.fromPortName
              }-${
                form.config.resourceInfo.toPortAbbr ||
                form.config.resourceInfo.toPortName
              }`"
              :class="form.resourceId && 'multi-label-input'"
              readonly
            ></hite-input>
            <hite-checkbox
              class="multi-label-checkbox"
              :value="portChecked"
              @change="changeMultiLabel(linkLabelOptions[2].value)"
            />
          </hite-form-item>
        </div>

        <!-- <hite-form-item v-else label="链路下标" iStyle=".">
          <hite-select
            v-model="form.config.linkLabelType"
            collapse-tags
            multiple
            @change="updateNodeInfo"
          >
            <el-option
              v-for="item in linkLabelOptions"
              :key="item.value"
              :value="item.value"
              :label="item.label"
            ></el-option>
          </hite-select>
        </hite-form-item> -->

        <hite-form-item
          label="线条形状"
          iStyle="."
          class="edge-edit-line-shape"
        >
          <!-- <hite-select
            v-model="form.shape"
            @change="lineShapeChange"
            placeholder="请选择"
            :disabled="form.config.disableLineShape"
          > -->
          <hite-select
            v-model="form.shape"
            @change="lineShapeChange"
            placeholder="请选择"
            :disabled="form.config.disableLineShape"
          >
            <el-option
              v-for="item in shapeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
              :disabled="item.disabled"
            >
              <span>
                <img :src="getTopoArrowImg(item.value)" />
                {{item.label}}
              </span>
            </el-option>
          </hite-select>
          <div class="line-shape-selected">
            <img :src="getTopoArrowImg(form.shape)" />
          </div>
        </hite-form-item>
        <hite-form-item
          v-if="form.shape === 'topo-quadratic' || form.shape === 'topo-arc' || form.shape === 'topo-cubic'"
          label="弧度"
          iStyle="."
          class="edge-edit-line-shape"
        >
          <el-slider
            :disabled="form.config.disableLineShape"
            v-model="form.config.curveOffset"
            @change="updateNodeInfo('radian')"
            :min="-120"
            :max="120"
          />
        </hite-form-item>
        <!-- <hite-form-item v-if="!form.config.disableLineDash" label="实\虚线" iStyle="." class="edge-edit-line-shape">
          <hite-select
            v-model="form.style.lineDash"
            @change="updateNodeInfo"
            placeholder="请选择"
          >
            <el-option
              v-for="item in typeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            >
              <span>
                <img :src="getTopoArrowImg(item.img)" />
                {{ item.label }}
              </span>
            </el-option>
          </hite-select>
          <div class="line-shape-selected">
            <img
              :src="getTopoArrowImg(
                form.style.lineDash === 1 ? 'topo-line' : 'dash'
              )"
            />
          </div>
        </hite-form-item> -->
        <el-form-item
          v-if="form.shape !== 'topo-polyline'"
          label="箭头"
          class="edge-edit-line-shape"
        >
          <hite-select
            v-model="form.config.arrow"
            placeholder="请选择"
            @change="updateNodeInfo"
          >
            <el-option
              v-for="item in arrowOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            >
              <span>
                <img :src="getTopoArrowImg(item.img)" />
                {{ item.label }}
              </span>
            </el-option>
          </hite-select>
          <div class="line-shape-selected">
            <img :src="getTopoArrowImg(form.config.arrow)" />
          </div>
        </el-form-item>

        <hite-form-item label="粗细" iStyle=".">
          <el-input-number
            controls-position="right"
            v-model="form.style.lineWidth"
            @change="updateNodeInfo"
            :step="0.1"
            :min="1"
            :max="10"
          ></el-input-number>
        </hite-form-item>

        <hite-form-item label="文本颜色" iStyle=".">
          <hite-color-picker
            v-model="form.style.text.color"
            @change="updateNodeInfo"
            class="edge-edit-picker"
          ></hite-color-picker>
        </hite-form-item>

        <hite-form-item label="文本大小" iStyle=".">
          <el-input-number
            controls-position="right"
            @change="updateNodeInfo"
            v-model="form.config.fontSize"
            :min="12"
            :max="50"
            class="edge-edit-form-text-size"
          />
        </hite-form-item>
      </el-collapse-item>
      <el-collapse-item v-show="false" v-if="form.resourceId" title="资源信息" name="2">
        <hite-form-item label="关联资源" iStyle=".">
          <resource-picker
            ref="resourcePicker"
            v-model="form.resourceId"
            @change="resourceChange"
            meta="Link"
            :readonly="true"
          ></resource-picker>
        </hite-form-item>
      </el-collapse-item>
      <el-collapse-item
        v-if="$$hiteConfig.topo.config.edge.tooltip && form.resourceId"
        name="3"
      >
        <template slot="title">
          TIP信息
          <span
            v-if="tipInfoBtnEdit"
            class="collapse-title-reset"
            @click.stop="tipInfoReset"
          >
            <el-tooltip key="reset-tip-info" content="重置" placement="bottom">
              <hite-svg-theme class="icon" :icon="'#icon-zhongzhi'" />
            </el-tooltip>
          </span>
          <span v-else class="collapse-title-edit" @click.stop="tipInfoEdit">
            <el-tooltip key="edit-tipInfo" content="编辑" placement="bottom">
              <hite-svg-theme class="icon" icon="#icon-bianji" />
            </el-tooltip>
          </span>
        </template>
        <DragCheckListVue
          :listData="tipInfoTreeData"
          ref="tipInfoList"
          @check="tipInfoCheck"
          :disabled="!tipInfoBtnEdit"
        />
      </el-collapse-item>
      <el-collapse-item
        v-if="form.resourceId && !$$hiteConfig.topo.config.edge.overContextMenu"
        name="4"
      >
        <template slot="title">
          右键菜单信息
          <span
            v-if="contextMenuBtnEdit"
            class="collapse-title-reset"
            @click.stop="contextMenuReset"
          >
            <el-tooltip key="reset-menu-info" content="重置" placement="bottom">
              <hite-svg-theme class="icon" :icon="'#icon-zhongzhi'" />
            </el-tooltip>
          </span>
          <span
            v-else
            class="collapse-title-edit"
            @click.stop="contextMenuEdit"
          >
            <el-tooltip key="edit-tipInfo" content="编辑" placement="bottom">
              <hite-svg-theme class="icon" icon="#icon-bianji" />
            </el-tooltip>
          </span>
        </template>
        <DragCheckListVue
          :listData="contextMenuTreeData"
          ref="contextMenuList"
          @check="contextMenuCheck"
          :disabled="!contextMenuBtnEdit"
        />
      </el-collapse-item>
    </el-collapse>
  </hite-form>
</template>

<script>
import resourcePicker from "@/app/components/resource/picker/index.vue";
import { edgesToG6, formatEdgeLabel  } from "../g6Assets/utils";
import service from "@/api/display/indicator.js";
import DragCheckListVue from "../childComps/DragCheckList.vue";
import IndicatorConfig from "@/app/monitor/topology/childComps/indicatorConfig.vue";
import { linkLabelOptions } from "../constant";
import form from "@/app/components/discover/form";
import { EDGE_RIGHT_MENU } from "../mainTopo/utils/config";


const FormInit = {
  config: {
    arrow: "topo-line",
    tipInfo: [],
    tipInfoBtnEdit: true,
    contextMenuInfo: [],
    contextMenuBtnEdit: true,
    performance: {},
    resourceInfo: {},
    labelName: "",
    curveOffset: 0,
    linkLabelType: [],
    fontSize: 12,
    disableLineShape: false,
    disableLineDash: false,
  },

  style: {
    lineWidth: 1,
    lineDash: 1,
    text: {
      color: "",
    },
  },
};

export default {
  name: "TopoEdgeEdit",
  components: {
    resourcePicker,
    IndicatorConfig,
    DragCheckListVue,
  },

  data() {
    return {
      name: ["1", "2", "3", "4"],
      shapeOptions: [
        { value: "topo-line", label: "直线" },
        { value: "topo-quadratic", label: "弧线" },
        { value: "topo-polyline", label: "折线" },

        // { value: "topo-arc", label: "圆弧" }, // label 为空无法进入编辑态，弃用
        { value: "topo-cubic", label: "曲线" },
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
      form: {
        label: "",
        shape: "topo-line",
        showHalo: false,
        resourceId: null,
        resourceClass: "topology.default",
        config: {
          ...JSON.parse(JSON.stringify(FormInit.config)),
        },
        style: {
          ...JSON.parse(JSON.stringify(FormInit.style)),
        },
      },
      tipInfoBtnEdit: false,
      contextMenuBtnEdit: false,
      origin: {
        label: "",
        showHalo: false,
        performance: {},
        tipInfo: [],
        contextMenuTreeData: [],
      },
      topoConfig: {},
      contextMenuTreeData: structuredClone(EDGE_RIGHT_MENU),
      tipInfoTreeData: [],
      linkLabelOptions,
      EDGE_RIGHT_MENU: EDGE_RIGHT_MENU.filter(item => item.id !== 4),
    };
  },

  watch: {
    // "form.resourceClass": {
    //   handler(val) {
    //     if (val) {
    //       this.updateTipInfo(val);
    //     }
    //   },
    // },
  },

  computed: {
    labelNameChecked() {
      return this.form.config.linkLabelType.includes(linkLabelOptions[0].value);
    },

    labelChecked() {
      return this.form.config.linkLabelType.includes(linkLabelOptions[1].value);
    },

    portChecked() {
      return this.form.config.linkLabelType.includes(linkLabelOptions[2].value);
    },
  },

  mounted() {},

  methods: {
    updateForm(item, topoConfig) {
      this.topoConfig = topoConfig;
      if (item) {
        const { config } = item;
        // *1.先组合config
        const tempConfig = {
          ...JSON.parse(JSON.stringify(FormInit.config)),
          ...item.config,
        };

        const tempStyle = {
          ...JSON.parse(JSON.stringify(FormInit.style)),
          ...item.style,
        };

        this.form = {
          ...this.form,
          ...item,
          config: tempConfig,
          style: tempStyle,
        };

        if (this.form.type !== "topo-quadratic") {
          this.form.config.disableLineShape = false;
        }
        if (!config) {
          this.form.config = {
            ...this.form.config,
            tipInfo: [],
            contextMenuInfo: [],
            performance: {},
            ...item.config,
          };
        } else {
          this.form.config = {
            ...this.form.config,
            ...item.config,
          };
        }
        if (!this.form.config.performance) {
          this.form.config.performance = {};
        }
        if (this.form.config.contextMenuInfo?.length > 0) {
          this.$nextTick(() => {
            if (this.$refs.contextMenuList) {
              this.$refs.contextMenuList.setCheckedKeys(config.contextMenuInfo);
            }
          });
        }

        if (config.tipInfoBtnEdit === undefined) {
          config.tipInfoBtnEdit = true;
        }
        this.tipInfoBtnEdit = config.tipInfoBtnEdit;

        if (config.contextMenuBtnEdit === undefined) {
          config.contextMenuBtnEdit = true;
        }
        this.contextMenuBtnEdit = config.contextMenuBtnEdit;

        if (this.form.label) {
          this.origin.label = this.form.label;
        }

        if (!this.form.config.isVirtualEdge) {
          this.updateTipInfo(this.form.resourceClass);
          this.getContextMenuInfo(this.form.resourceClass);
        }

      } else {
        console.error(new Error("检测到 updateForm 方法 item 类型错误"));
      }
    },

    getTopoArrowImg(val) {
      return require(`@static/images/topo/arrow/${val}.svg`);
    },

    handleChange(val) {},
    lineShapeChange(value) {
      if(value === 'topo-quadratic' || value === 'topo-arc' || value === 'topo-cubic') {

        if(Array.isArray(this.form.config.curveOffset)) {
          this.form.config.curveOffset = 0
        }
      }
      // NMS2-9802 链路编辑页面，选择折线后，设置一个折点，然后切换为弧线，弧线的弧度会被折点影响
      if (value === 'topo-quadratic') {
        this.form.curvePosition = 0.5;
      }
      this.updateNodeInfo()
    },
    updateNodeInfo(type) {
      const result = edgesToG6(
        [this.form],
        this.topoConfig,
        this.$attrs.graph,
        {
          AlarmLevel: this.__getTopoAlarmLevel(),
        }
      )[0];
      console.log('this.',this.form, result);

      // if (type === "radian") {
      //   // 弧度被调整过了！
      //   result.config.hasParallelEdges = true;
      // }
      this.$emit("updateNodeInfo", result);
    },

    resourceChange(id, val) {
      const { metaClass } = val;
      this.form.resourceClass = metaClass;
      this.updateTipInfo(metaClass);
      this.getContextMenuInfo(metaClass);
      this.updateNodeInfo();
    },

    performanceSet(val, config) {
      if (val) {
        this.form.config.performance.reverse = val.reverse;
        this.form.config.performance.type = config.type;
        this.updateNodeInfo();
      }
    },

    updateTipInfo(resourceClass) {
      const val = resourceClass;
      service.getIndicatorConfig(val, "0").then((res) => {
        if (res.data) {
          const { config } = this.form;
          const serverData = res.data.map((item) => ({
            id: item.id,
            label: item.label,
            name: item.name,
            checked: item.selected,
            element: item.element,
            dict: item.dict,
          }));
          if (config.tipInfo?.length > 0) {
            this.tipInfoTreeData = config.tipInfo;
            const existedIds = config.tipInfo.map((item) => item.id);
            serverData.forEach((item) => {
              if (!existedIds.includes(item.id)) {
                this.tipInfoTreeData.push({
                  id: item.id,
                  label: item.label,
                  name: item.name,
                  checked: item.selected,
                  element: item.element,
                  dict: item.dict,
                });
              }
            });
          } else {
            this.tipInfoTreeData = serverData;
          }
          this.origin.tipInfo = JSON.parse(JSON.stringify(serverData));
          this.$refs.tipInfoList.setCheckedKeys(this.tipInfoTreeData);
        }
      });
    },

    labelReset() {
      this.form.label = formatEdgeLabel(this.form);
      this.emitUpdateNodeInfo();
    },

    tipInfoCheck(data) {
      this.form.config.tipInfo = data;
      this.emitUpdateNodeInfo();
    },

    tipInfoEdit() {
      this.tipInfoBtnEdit = true;
      this.form.config.tipInfoBtnEdit = true;
      this.emitUpdateNodeInfo();
    },

    tipInfoReset() {
      this.tipInfoBtnEdit = false;
      this.form.config.tipInfoBtnEdit = false;

      this.form.config.tipInfo = [];
      this.tipInfoTreeData = JSON.parse(JSON.stringify(this.origin.tipInfo));
      this.$refs.tipInfoList?.setCheckedKeys(this.origin.tipInfo);

      this.emitUpdateNodeInfo();
    },

    contextMenuCheck(data) {
      this.form.config.contextMenuInfo = data;
      this.emitUpdateNodeInfo();
    },

    contextMenuEdit() {
      this.contextMenuBtnEdit = true;
      this.form.config.contextMenuBtnEdit = true;
      this.emitUpdateNodeInfo();
    },

    contextMenuReset() {
      this.contextMenuBtnEdit = false;
      this.form.config.contextMenuBtnEdit = false;
      this.form.config.contextMenuInfo = [];
      this.contextMenuTreeData = structuredClone(this.EDGE_RIGHT_MENU);
      this.$refs.contextMenuList?.setCheckedKeys(
        this.origin.contextMenuTreeData
      );
      this.emitUpdateNodeInfo();
    },

    getContextMenuInfo(metaClass) {
      this.origin.contextMenuTreeData = structuredClone(this.EDGE_RIGHT_MENU);
      const { config } = this.form;

      if (config.contextMenuInfo && config.contextMenuInfo.length > 0) {
        this.contextMenuTreeData = config.contextMenuInfo;
      } else {
        this.contextMenuTreeData = structuredClone(this.EDGE_RIGHT_MENU);
      }
      this.contextMenuTreeData = this.contextMenuTreeData.filter(item => item.id !== 4);
      this.$nextTick(() => {
        this.$refs.contextMenuList?.setCheckedKeys(this.contextMenuTreeData);
      });
    },

    changeMultiLabel(type) {
      if (this.form.config.linkLabelType.includes(type)) {
        this.form.config.linkLabelType.splice(
          this.form.config.linkLabelType.indexOf(type),
          1
        );
      } else {
        this.form.config.linkLabelType.push(type);
      }
      this.updateNodeInfo();
    },

    emitUpdateNodeInfo() {
      const result = edgesToG6(
        [this.form],
        this.topoConfig,
        this.$attrs.graph,
        {
          AlarmLevel: this.__getTopoAlarmLevel(),
        }
      )[0];
      this.$emit("updateNodeInfo", result);
    },

    virtualEdgeLabel() {
      this.form.showLabel = !this.form.showLabel;
      this.emitUpdateNodeInfo();
    },

    toResourcePickerClick() {
      const fnToDetail = this.$refs.resourcePicker.toDetail;
      if (typeof fnToDetail === 'function') {
        fnToDetail(this.form.config.resourceInfo);
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.edge-edit {
  ::v-deep .el-input-number__increase,
  ::v-deep .el-input-number__decrease {
    // border: none;
    line-height: 30px;
  }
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

.edge-edit-picker {
  ::v-deep .font-color-outer-wrapper {
    width: 200px;
    height: 32px;
  }
  ::v-deep .color-eye {
    width: 170px;
  }
}
</style>
