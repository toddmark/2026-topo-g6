<template>
  <div class="header-tools">
    <div
      id="lldp-topo-header-tools-panel"
      class="lldp-tools-panel"
    >
      <!-- 自动发现 -->
      <el-tooltip
        v-if="$store.getters.roles.includes('administrator') && !disabledDiscovery"
        content="自动发现"
        placement="bottom"
      >
        <span @click="clickToolItem('find')" class="tools-item">
          <hite-svg-theme icon="#icon-faxian-tuoputu" />
        </span>
      </el-tooltip>
      <!-- 导出LLDP数据 -->
      <el-tooltip key="exportLldpData" content="导出未监控设备" placement="bottom">
        <span @click="clickToolItem('exportLldpData')" class="tools-item">
          <hite-svg-theme icon="#icon-a-excel1" style="padding-left: 2px; padding-right: 2px;" />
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
      <el-tooltip key="help-lldp" content="快捷帮助" placement="bottom">
        <span class="tools-item">
          <el-popover placement="bottom-start" v-model="helpVisible">
            <div class="help-lldp">
              <div class="help-item">
                <div class="help-item-img">
                  <!-- <img src="/static/images/topo/lldp-quick-help/add-link.png"> -->
                  <svg-icon icon-class="lldp-add-link" style="width: 60px; height: 20px;" />
                </div>
                <div class="help-item-text">
                  待添加链路
                </div>
              </div>

              <div class="help-item">
                <div class="help-item-img">
                  <!-- <img src="/static/images/topo/lldp-quick-help/question-link.png"> -->
                  <svg-icon icon-class="lldp-question-link" style="width: 60px; height: 14px;" />
                </div>
                <div class="help-item-text">
                  待变更链路
                </div>
              </div>

              <div class="help-item">
                <div class="help-item-img">
                  <!-- <img src="/static/images/topo/lldp-quick-help/loop-block-link.png"> -->
                  <svg-icon icon-class="lldp-loop-block-link" style="width: 60px; height: 20px;" />
                </div>
                <div class="help-item-text">
                  环网阻塞链路
                </div>
              </div>

              <div class="help-item">
                <div class="help-item-img">
                  <!-- <img src="/static/images/topo/lldp-quick-help/loop-block-port.png"> -->
                  <svg-icon icon-class="lldp-loop-block-port" style="width: 60px; height: 20px;" />
                </div>
                <div class="help-item-text">
                  环网阻塞端口
                </div>
              </div>

              <div class="help-item">
                <div class="help-item-img" style="height: 40px;">
                  <!-- <img src="/static/images/topo/lldp-quick-help/unknown-equipment.png"> -->
                  <svg-icon icon-class="lldp-unknown-equipment" style="width: 40px; height: 40px;" />
                </div>
                <div class="help-item-text">
                  未监控设备
                </div>
              </div>

              <div class="help-item">
                <div class="help-item-img">
                  <!-- <img src="/static/images/topo/lldp-quick-help/lldp-num.png"> -->
                  <svg-icon icon-class="lldp-lldp-num" style="width: 31px; height: 20px;" />
                </div>
                <div class="help-item-text">
                  LLDP条目数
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
        :key="discoveryKey"
        :topoName="toolConfig.name"
        :topoLabel="toolConfig.topoLabel"
        :topoId="topologyId"
        @refreshTopo="refreshTopo"
        v-if="discovery.visible"
      ></DiscoveryDialog>
    </div>
  </div>
</template>

<script lang="ts">
import DiscoveryDialog from "@/app/components/lldpView/componnets/discovery/quick/dialog.vue";
import metaResource from "@/app/components/meta/resource/index.vue";

import {
  alignOptions,
  layoutOptions,
  nodeLabelOptions,
  linkLabelOptions,
} from "../config/constant";
import { isWholeNetTopo } from "@/app/components/lldpView/asserts/utils.js";

const SPECIAL = "~special~";
export default {
  name: "TopoTool",
  props: {
    topoConfig: {},
    topologyId: {},
    alarmLevel: {},
    graph: {},
    lldpTopoData: {}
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
          label: "LLDP发现",
          ipRanges: [],
          metaClasses: [],
          method: "direct",
          meta: "all",
          mode: "res_comp",
          source: 'lldp',
          discoverLink: 1,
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
      discoveryKey: this.randomName(12),
      disabledDiscovery: false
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

  mounted() {
    this.checkHasLLDPNodes()
  },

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
      return isTrueRole || [`topology:id:${this.topologyId}:edit`];
    },
    isWholeNetTopo(name) {
      return isWholeNetTopo(name);
    },
    // 导出LLDP数据
    exportLldpData() {
      this.$emit("exportLLDPView");
    },
    refreshTopo() {
      this.$emit('refreshTopo')
    },
    checkHasLLDPNodes() {
      if(!this.graph) {
        this.disabledDiscovery = false
        return
      }
      const allNodes = this.graph.findAll('node', node => {
            const model = node.getModel();
            return model.ip != null && model.ip !== ''
          })
          let llIps = []
          if(allNodes && allNodes.length > 1) {
            allNodes.forEach(lnode => {
              const lModel = lnode.getModel()
              if(lModel.isLLDPNode) {
                llIps.push(lModel.ip)
                for(const topoNode of Object.values(lModel.topoNodeInfo)) {
                  llIps.push(topoNode.ip)
                }
              } else {
                const linkTopoNodeResourceId = lModel.resourceId
                const siblingNodes = this.lldpTopoData.nodes.filter(node => node.isLLDPNode && node.linkTopoNodeResourceId.includes(linkTopoNodeResourceId+""))
                const siblingIps = siblingNodes.filter(sibling => sibling.ip != null && sibling.ip !== '').map(sibling => sibling.ip)
                if(siblingIps && siblingIps.length > 0) {
                  llIps.push(lModel.ip)
                  llIps.push(...siblingIps)
                }
              }
            })
          }
          if(!llIps || llIps.length === 0) {
            this.disabledDiscovery = true
          } else {
            this.disabledDiscovery = false
          }
    }
  },
};
</script>

<style lang="scss" scoped>
.header-tools {
  position: relative;

  .lldp-tools-panel {
    width: 100%;
    height: 40px;
    background: var(--left-menu-bg);
    border-bottom: 1px solid var(--leftside-body-border-color);
    text-align: center;
    line-height: 40px;
    user-select: none;
  }

  .tools {

    &-item {
      display: inline-block;
      margin-left: 2px;
      margin-right: 2px;
      width: 26px;
      height: 100%;
      transition: all 0.2s;
      text-align: center;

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

// .alarmLevelStyle {
//   margin-top: -4px;
//   margin-left: 10px;
//   padding-right: 40px;
//   float: right;
//   width: 200px;
//   .el-slider__bar {
//     background-color: transparent;
//   }

//   .custom-range {
//     position: absolute;
//     width: 100%;
//     height: 6px;
//     top: -8px;
//     span:last-child {
//       width: 50px;
//       height: 50px;
//       display: block;
//     }
//     span {
//       position: relative;
//       display: inline-block;
//       width: 25%;
//       height: 8px;
//       &:after {
//         content: "";
//         display: block;
//         width: 8px;
//         height: 8px;
//         background-color: #eee;
//         position: absolute;
//         top: 0px;
//         right: -3px;
//         border-radius: 50%;
//         z-index: 1;
//       }
//     }
//     // .hint {
//     //   border-top-left-radius: 4px;
//     //   border-bottom-left-radius: 4px;
//     //   background-color: #44b2ff;
//     // }
//     // .general {
//     //   background-color: #f2eb40;
//     // }
//     // .lurgency {
//     //   background-color: #f88240;
//     // }
//     // .senior {
//     //   background-color: #ac2de9;
//     // }
//     // .urgency {
//     //   background-color: #f84040;
//     // }

//     .custom-slider-masker {
//       position: absolute;
//       left: 0;
//       top: 7px;
//       width: 25%;
//       background: #e5e7ec;
//       height: 8px;
//       border-radius: 4px;
//     }
//   }
// }
.topo-color-picker {
  margin-left: 4px;
  margin-right: 4px;
  position: relative;
  top: 2px;
}
.topo-tool-check {
  width: 100%;
}
.help-lldp {
  padding: 12px 16px 12px 12px;
  .help-item {
    display: flex;
    justify-content: flex-start;
    align-items: center;
    &:nth-child(n + 2) {
      margin-top: 16px;
    }
  }
  .help-item-img {
    width: 60px;
    height: 20px;
    text-align: center;
    margin-right: 8px;
  }
  .help-item-text {
    font-weight: 400;
    font-size: 14px;
    color: var(--basic-font-color);
    line-height: 22px;
    text-align: left;
  }
}
</style>
