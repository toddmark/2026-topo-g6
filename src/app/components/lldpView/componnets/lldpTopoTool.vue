<template>
  <div class="header-tools">
    <div
      id="lldp-topo-header-tools-panel"
      class="tools-panel"
      :class="showAddList && 'active'"
    >
      <!-- 自动发现 -->
      <el-tooltip
        v-if="
          isWholeNetTopo(toolConfig.name) &&
          $store.getters.roles.includes('administrator')
        "
        content="自动发现"
        placement="bottom"
      >
        <span @click="clickToolItem('find')" class="tools-item">
          <hite-svg-theme icon="#icon-faxian-tuoputu" />
        </span>
      </el-tooltip>
      <!-- 导出LLDP数据 -->
      <el-tooltip key="exportLldpData" content="导出LLDP数据" placement="bottom">
        <span @click="clickToolItem('exportLldpData')" class="tools-item">
          <hite-svg-theme icon="#icon-a-excel1" />
        </span>
      </el-tooltip>
      <!-- 整图放大 -->
      <el-tooltip key="zoomOut" content="放大" placement="bottom">
        <span @click="clickToolItem('zoomOut')" class="tools-item">
          <hite-svg-theme icon="#icon-zhengtufangda" />
        </span>
      </el-tooltip>
      <!-- 整图缩小 -->
      <el-tooltip key="zoomIn" content="缩小" placement="bottom">
        <span @click="clickToolItem('zoomIn')" class="tools-item">
          <hite-svg-theme icon="#icon-zhengtusuoxiao" />
        </span>
      </el-tooltip>
      <!-- 自适应 -->
      <el-tooltip key="adjust" content="自适应" placement="bottom">
        <span @click="clickToolItem('adjust')" class="tools-item">
          <hite-svg-theme icon="#icon-zishiying" />
        </span>
      </el-tooltip>
      <!-- 还原 -->
      <el-tooltip key="restore" content="实际大小" placement="bottom">
        <span @click="clickToolItem('restore')" class="tools-item">
          <hite-svg-theme icon="#icon-huanyuan" />
        </span>
      </el-tooltip>
      <!-- 全屏 -->
      <el-tooltip key="fullscreen" content="全屏" placement="bottom">
        <span @click="clickToolItem('fullscreen')" class="tools-item">
          <hite-svg-theme :icon="'#icon-quanping-1'" />
        </span>
      </el-tooltip>

      <!-- 鹰眼 -->
      <el-tooltip key="eagleEye" content="鹰眼" placement="bottom">
        <span
          v-if="toolConfig.eagleEye"
          @click="clickToolItem('eagleEye')"
          class="tools-item"
        >
          <hite-svg-theme icon="#icon-yingyan-kai" />
        </span>
        <span v-else @click="clickToolItem('eagleEye')" class="tools-item">
          <hite-svg-theme icon="#icon-yingyan-guan" />
        </span>
      </el-tooltip>

      <!-- 快照 -->
      <el-tooltip key="snapshot" content="快照" placement="bottom">
        <span @click="clickToolItem('snapshot')" class="tools-item">
          <hite-svg-theme :icon="'#icon-kuaizhao'" />
        </span>
      </el-tooltip>

      <!-- 对齐方式 -->
      <el-tooltip key="alignType" content="布局方式" placement="bottom">
        <span class="tools-item">
          <el-popover placement="bottom-start" trigger="click">
            <div class="topo-tools-align-type-style float-left">
              <p @click="changeAlignType(item)" v-for="item in alignOptions">
                <span class="icon">
                  <hite-svg-theme :icon="item.icon || '#icon-yingyan'" />
                </span>
                <span class="label"> {{ item.label }} </span>
              </p>
            </div>
            <hite-svg-theme slot="reference" :icon="'#icon-duiqifangshi1'" />

            <div class="topo-tools-align-type-style float-left">
              <p @click="changeLayoutType(item)" v-for="item in layoutOptions">
                <span class="icon">
                  <hite-svg-theme :icon="item.icon || '#icon-yingyan'" />
                </span>
                <span class="label"> {{ item.label }} </span>
              </p>
            </div>
          </el-popover>
        </span>
      </el-tooltip>

      <!-- 快捷帮助 -->
      <el-tooltip key="help-topo" content="快捷帮助" placement="bottom">
        <span class="tools-item">
          <el-popover placement="bottom-start" v-model="helpVisible">
            <div class="help-topo">
              <div class="two-columns">
                <div class="card-panel">
                  <div class="title">图元风格</div>
                  <div class="item">
                    <img src="/static/images/topo/help/normal.svg" alt="" />
                    <span>无边框</span>
                  </div>
                  <div class="item">
                    <img src="/static/images/topo/help/card.svg" alt="" />
                    <span>有边框</span>
                  </div>
                </div>

                <div class="card-panel">
                  <div class="title">告警效果</div>
                  <div class="item">
                    <img src="/static/images/topo/help/bubble.svg" alt="" />
                    <span>气泡效果</span>
                  </div>
                  <div class="item">
                    <img src="/static/images/topo/help/animation.svg" alt="" />
                    <span>动画闪烁</span>
                  </div>
                </div>

                <div class="card-panel">
                  <div class="title">特殊标识</div>
                  <div class="item">
                    <img src="/static/images/topo/help/offline.svg" alt="" />
                    <span>资源离线状态</span>
                  </div>
                  <div class="item">
                    <img src="/static/images/topo/help/hasDeleted.svg" alt="" />
                    <span>资源已被删除</span>
                  </div>
                </div>

                <div class="card-panel">
                  <div class="title">性能光圈</div>
                  <div class="item">
                    <img
                      src="/static/images/topo/help/performance.svg"
                      alt=""
                    />
                    <span>性能光圈</span>
                  </div>
                </div>

                <div class="card-panel">
                  <div class="title">链路状态</div>
                  <div class="item">
                    <img src="/static/images/topo/help/normalLink.svg" alt="" />
                    <span>正常链路</span>
                  </div>
                  <div class="item">
                    <img src="/static/images/topo/help/errorLink.svg" alt="" />
                    <span>故障链路</span>
                  </div>
                </div>

                <div class="card-panel">
                  <div class="title">环网标识</div>
                  <div class="item">
                    <img src="/static/images/topo/help/rm.svg" alt="" />
                    <span>环网管理设备</span>
                  </div>
                  <div class="item">
                    <img src="/static/images/topo/help/rBlockLink.svg" alt="" />
                    <span>环网阻塞链路</span>
                  </div>
                  <div class="item">
                    <img src="/static/images/topo/help/rBlockPort.svg" alt="" />
                    <span>环网阻塞端口</span>
                  </div>
                </div>
              </div>
              <div class="full-columns">
                <div class="card-panel">
                  <div class="title">告警等级颜色</div>
                  <div class="item">
                    <span v-for="item in alarmLevelOptions">
                      <span class="dot" :style="`background: ${item.color};`"
                        >3</span
                      >
                      {{ item.text }}
                    </span>
                  </div>
                </div>

                <div class="card-panel">
                  <div class="title">告警角标说明</div>
                  <img
                    class="special-num"
                    src="/static/images/topo/help/alarmLevel5.svg"
                    alt=""
                  />
                  <div class="offset-left item">数字：资源实时告警数量</div>
                  <div class="offset-left item">
                    颜色：资源实时告警的最高异常等级颜色
                  </div>
                </div>
              </div>
            </div>
            <hite-svg-theme slot="reference" icon="#icon-a-ziyuan1" />
          </el-popover>
        </span>
      </el-tooltip>

      <DiscoveryDialog
        :plan="discovery.plan"
        :mode="discovery.mode"
        v-if="discovery.visible"
        @done="closeDiscovery"
      ></DiscoveryDialog>
    </div>
  </div>
</template>

<script lang="ts">
import DiscoveryDialog from "@/app/discovery/quick/dialog.vue";
import metaResource from "@/app/components/meta/resource/index.vue";

import {
  alignOptions,
  layoutOptions,
  nodeLabelOptions,
  linkLabelOptions,
} from "../config/constant";
import { executeAnimation, isWholeNetTopo } from "@/app/components/lldpView/asserts/utils.js";

const SPECIAL = "~special~";
export default {
  name: "TopoTool",
  props: {
    topoConfig: {},
    currentTopoId: {},
    alarmLevel: {},
    loadTopo: false,
  },
  data() {
    const alarmOptions = this.__getTopoAlarmLevel();
    let alarmOpsTemp = [];
    Object.keys(alarmOptions).forEach((item) => {
      const alarmObj = alarmOptions[item];
      alarmOpsTemp.push({
        color: alarmObj.color,
        class: alarmObj.name,
        text: alarmObj.label,
        level: Number(item),
      });
    });

    return {
      activeType: false,
      showAddList: false,
      toolConfig: this.topoConfig,
      alignType: "",
      alignOptions,
      layoutOptions,
      layoutType: "",
      searchLabel: "",
      diffs: 0,
      alarmLevelOptions: alarmOpsTemp,
      alarmTypes: [
        {
          class: "bubble",
          text: "气泡",
          level: 0,
        },
        ...alarmOpsTemp,
      ],
      nodeLabelOptions,
      linkLabelOptions,
      alarmLevelRadio: 0,
      alarmLevelSlider: 1,
      discovery: {
        visible: false,
        plan: {
          label: "拓扑发现",
          ipRanges: [],
          metaClasses: [],
          method: "direct",
          meta: "all",
          mode: "",
        },
      },
      nodeLabelType: [],
      linkLabelType: [],
      searchResult: [],
      lastSearchItem: null,
      showNodeStyle: true,
      addResource: null,
      showAlarmSliderTip: true,
      helpVisible: false,
    };
  },

  components: {
    metaResource,
    DiscoveryDialog,
  },

  watch: {
    topoConfig(newVal) {
      this.toolConfig = newVal;
      this.searchLabel = "";
      if (newVal.nodeLabelType) {
        this.nodeLabelType = newVal.nodeLabelType;
      }
      if (newVal.linkLabelType) {
        this.linkLabelType = newVal.linkLabelType;
      }
      if (Number(newVal.alarmLevel) === 0) {
        this.alarmLevelRadio = 0;
        this.alarmLevelSlider = 1;
      } else {
        this.alarmLevelRadio = 1;
        this.alarmLevelSlider = newVal.alarmLevel;
      }
    },
  },

  mounted() {},

  methods: {
    clickToolItem(type, value) {
      this.activeType = this.activeType === type ? "" : type;
      this.$emit("lldpToolsClick", this, ...arguments);
    },
    changeLayoutType(item) {
      this.layoutType = item.value;
      this.clickToolItem("layoutType");
    },
    changeAlignType(item) {
      this.alignType = item.value;
      this.clickToolItem("alignType");
    },

    formatTooltip(val) {
      const filterVal = this.alarmTypes.find(
        (item) => item.level === Number(val)
      );

      return filterVal ? filterVal.text : "-";
    },

    alarmLevelChange(val) {
      const alarmLength = Object.keys(this.__getTopoAlarmLevel()).length;

      if (this.alarmLevelRadio === 0) {
        this.toolConfig.alarmLevel = 0;
      } else {
        this.toolConfig.alarmLevel = val;
      }
      if (val === 1) {
        this.alarmLevelSlider = 1;
      }
      if (val === alarmLength + 1) {
        this.toolConfig.alarmLevel = alarmLength;
        this.alarmLevelSlider = alarmLength;
        this.showAlarmSliderTip = false;
      } else {
        this.showAlarmSliderTip = true;
      }

      const rangeMasker = document.getElementsByClassName(
        "custom-slider-masker"
      )[0];
      const SilderLength = alarmLength || 5;
      const singleSpanWidth = (100 / SilderLength).toFixed(2);
      if (rangeMasker) {
        const max =
          this.toolConfig.alarmLevel - 1 < SilderLength
            ? this.toolConfig.alarmLevel - 1
            : this.toolConfig.alarmLevel;
        rangeMasker.style.width = (val - 1) * singleSpanWidth + "%";
      }
    },

    rePaintSlider() {
      if (!this.$refs.alarmLevelSlider) {
        return;
      }
      const sliderContainer = this.$refs.alarmLevelSlider.$el;
      const sliderBar =
        sliderContainer.getElementsByClassName("el-slider__runway")[0];

      const isExist = sliderContainer.getElementsByClassName("custom-range")[0];
      const SilderLength = Object.keys(this.__getTopoAlarmLevel()).length || 5;
      const singleSpanWidth = (100 / SilderLength).toFixed(2);

      if (!isExist) {
        const customRange = document.createElement("div");
        customRange.className = "custom-range";
        const fragment = document.createDocumentFragment();
        this.alarmTypes.forEach((item, index) => {
          if (index > 0) {
            const span = document.createElement("span");
            span.className = item.class;
            span.style.background = item.color;
            span.style.width = `${singleSpanWidth}%`;
            fragment.appendChild(span);
          }
        });

        const rangeMasker = document.createElement("div");
        rangeMasker.className = "custom-slider-masker";
        var temp = (this.toolConfig.alarmLevel - 1) * singleSpanWidth + "%";
        rangeMasker.style.width = temp;

        fragment.appendChild(rangeMasker);

        customRange.appendChild(fragment);
        sliderBar.appendChild(customRange);
      }
    },

    closeDiscovery(id) {
      this.discovery.visible = false;
      if (id != null) {
        this.$toPage({ name: "discoveryRecordDetail", params: { id: id } });
      }
    },

    changeNodeLabelType(val) {
      this.toolConfig.nodeLabelType = val;
      this.clickToolItem("nodeLabel");
    },

    changeLinkLabelType(val) {
      this.toolConfig.linkLabelType = val;
      this.clickToolItem("edgeLabel");
    },

    specialId(prefix, id) {
      return prefix + id + SPECIAL;
    },

    handlePermission() {
      const isTrueRole =
        this.$store.getters.roles.includes("subnetTopology") ||
        this.$store.getters.roles.includes("administrator");
      return isTrueRole || [`topology:id:${this.currentTopoId}:edit`];
    },
    isWholeNetTopo(name) {
      return isWholeNetTopo(name);
    },
    // 导出LLDP数据
    exportLldpData() {
      this.$emit("exportLLDPView");
    }
  },
};
</script>

<style lang="scss" scoped>
.header-tools {
  position: relative;

  .tools {
    &-panel {
      display: flex;
      align-items: center;
      padding: 2px;
      padding-left: 10px;
      padding-top: 4px;
      padding-bottom: 2px;
      width: 100%;
      background: var(--left-menu-bg);
      // background: #fafafa;
      border-bottom: 1px solid var(--leftside-body-border-color);
      height: 40px;
      transition: all 0.3s;

      &.active {
        padding-left: 60px;
      }
    }

    &-item {
      display: inline-block;
      margin-top: 3px;
      margin-left: 2px;
      margin-right: 2px;
      width: 26px;
      height: 26px;
      transition: all 0.2s;
      text-align: center;
      line-height: 26px;

      &:hover {
        cursor: pointer;
        transform: scale(1.5);
      }

      &.is-active {
        transform: scale(1.5);
      }

      i {
        font-size: 20px;
      }

      &.active {
        background: #000;
      }

      &.border {
        .hite-iconfont {
          border: 1px solid var(--text-color);
          scale: 0.9;
        }
      }
    }

    &-divider {
      height: 32px;
      background-color: var(--leftside-body-border-color);
    }

    &-search {
      width: 300px;
      user-select: none;
      ::v-deep .el-icon-arrow-up {
        transform: rotate(0);
        &:before {
          content: "\e778";
        }
      }
      ::v-deep .el-input-group__append {
        text-align: center;
      }
    }
  }

  .panel-left-enter-active,
  .panel-left-leave-active {
    transition: all 0.3s;
  }

  .panel-left-enter,
  .panel-left-leave-to {
    left: -50px;
  }

  .panel-left-enter-to,
  .panel-left-leave {
    left: 0px;
  }

  .add-list {
    transition: all 0.3s;
    position: absolute;
    top: 0;
    width: 50px;
    height: 100vh;
    // border-right: 1px solid #d9d9d9;
    border-right: 1px solid var(--leftside-body-border-color);
    // background: var(--basic-bg-color);
    background: var(--basic-bg-color);
    display: flex;
    flex-direction: column;
    align-items: center;
    overflow: hidden;

    .add-item {
      display: inline-block;
      margin-top: 5px;
      margin-bottom: 5px;
      width: 30px;
      height: 30px;
      cursor: move;

      img {
        width: 100%;
      }
    }

    .add-item-divider {
      margin: 0;
      width: 60%;
      background-color: var(--leftside-body-border-color);
    }
  }
}
</style>
<style lang="scss">
.topo-tools-align-type-style {
  margin: 2px;
  &.float-left {
    float: left;
  }

  p {
    padding-left: 12px;
    width: 140px;
    height: 34px;
    line-height: 34px;
    color: var(--basic-font-color);
    font-size: 14px;
    cursor: pointer;

    &.active,
    &:hover {
      color: var(--text-color-hover);
      background: var(--text-color-hover20);
    }

    .icon {
      display: inline-block;
      width: 24px;
      height: 24px;
    }

    .label {
      vertical-align: super;
    }
  }

  .node-style {
    padding-top: 5px;
    width: 200px;
    height: 60px;

    .icon {
      width: 70px;
      height: 50px;

      svg {
        width: 100%;
        height: 100%;
      }
    }
    .label {
      position: relative;
      top: -10px;
    }
  }

  .el-cascader-panel {
    .el-cascader-menu {
      .el-cascader-node {
        background-color: var(--basic-bg-color);
      }
    }
  }
}

.color-picker {
  position: relative;
  top: 2px;
  transform: scale(0.7);
}

.topo-search-suggestion {
  .type-labelName,
  .type-resourceName,
  .type-manageIP,
  .type-MACaddress {
    margin-top: 28px;
    position: relative;
    overflow: visible;
    &::before {
      pointer-events: none;
      display: block;
      position: absolute;
      top: -25px;
      font-size: 14px;
      color: var(--basic-font-color);
      border-top: 1px solid #e0e3ea;
      opacity: 0.7;
      width: 80%;
      line-height: 30px;
    }
  }
  .type-labelName {
    &::before {
      content: "图元名称";
    }
  }
  .type-resourceName {
    &::before {
      content: "资源名称";
    }
  }
  .type-manageIP {
    &::before {
      content: "管理IP";
    }
  }
  .type-MACaddress {
    &::before {
      content: "MAC地址";
    }
  }
  &.el-autocomplete-suggestion {
    border: 1px solid var(--topo-search-suggestion-border);
    background: var(--topo-search-suggestion-bg);
    li {
      color: var(--basic-font-color);
      &:hover {
        background-color: var(--topo-search-hover-bg);
      }
    }
  }
}

.custom-badge {
  .el-badge__content.is-fixed {
    display: flex;
    border: 0 none;
    top: 8px;
    font-size: 10px;
    right: 13px;
    height: 16px;
    padding-right: 4px;
    padding-left: 4px;
    align-items: center;
  }
}

.alarmLevelStyle {
  margin-top: -4px;
  margin-left: 10px;
  padding-right: 40px;
  float: right;
  width: 200px;
  .el-slider__bar {
    background-color: transparent;
  }

  .custom-range {
    position: absolute;
    width: 100%;
    height: 6px;
    top: -8px;
    span:last-child {
      width: 50px;
      height: 50px;
      display: block;
    }
    span {
      position: relative;
      display: inline-block;
      width: 25%;
      height: 8px;
      &:after {
        content: "";
        display: block;
        width: 8px;
        height: 8px;
        background-color: #eee;
        position: absolute;
        top: 0px;
        right: -3px;
        border-radius: 50%;
        z-index: 1;
      }
    }
    // .hint {
    //   border-top-left-radius: 4px;
    //   border-bottom-left-radius: 4px;
    //   background-color: #44b2ff;
    // }
    // .general {
    //   background-color: #f2eb40;
    // }
    // .lurgency {
    //   background-color: #f88240;
    // }
    // .senior {
    //   background-color: #ac2de9;
    // }
    // .urgency {
    //   background-color: #f84040;
    // }

    .custom-slider-masker {
      position: absolute;
      left: 0;
      top: 7px;
      width: 25%;
      background: #e5e7ec;
      height: 8px;
      border-radius: 4px;
    }
  }
}
.topo-color-picker {
  margin-left: 4px;
  margin-right: 4px;
  position: relative;
  top: 2px;
}
.topo-tool-check {
  width: 100%;
}
.help-topo {
  padding: 4px 8px;
  display: flex;
  flex-direction: column;
  .card-panel {
    position: relative;
    padding: 4px 12px;
    background: var(--dashboard-bg);
    border-radius: 4px;
    margin-bottom: 4px;
    .title {
      color: #8c8c8c;
    }
    img {
      width: 60px;
      height: 40px;
    }
    span {
      vertical-align: 15px;
      color: var(--basic-font-color);
    }
    .special-num {
      position: absolute;
      bottom: 15px;
    }
    .offset-left {
      margin-left: 16px;
    }
    .dot {
      display: inline-block;
      width: 14px;
      height: 14px;
      border-radius: 50%;
      color: #fff;
      line-height: 1;
      text-align: center;
      font-size: 12px;
    }
  }
  .two-columns {
    display: flex;
    flex-direction: column;
    flex-wrap: wrap;
    height: 372px;
    gap: 4px;
  }
  .full-columns {
    .card-panel {
      img {
        width: 14px;
        height: 14px;
      }
      span {
        vertical-align: 2px;
      }
    }
  }
}
</style>
