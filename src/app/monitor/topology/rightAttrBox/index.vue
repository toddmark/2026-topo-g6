<template>
  <transition name="panel-right">
    <div
      v-if="drawer"
      class="right-attr-box"
      :class="!leftMenuSwitch && 'no-breadcrum'"
      ref="rightDrawerBox"
    >
      <NodeEditVue
        v-if="editType === 'node'"
        ref="nodeEdit"
        @updateNodeInfo="updateNodeInfo"
        v-bind="$attrs"
      />
      <EdgeEditVue
        v-if="editType === 'edge'"
        ref="edgeEdit"
        @updateNodeInfo="updateNodeInfo"
        v-bind="$attrs"
      />
      <FloatImgVue
        v-if="editType === 'floatImg'"
        ref="floatImgNode"
        @updateFloatImg="updateFloatImg"
        :scale="scale"
      />
      <ComboEditVue
        v-if="editType === 'combo'"
        ref="comboEdit"
        @updateNodeInfo="updateNodeInfo"
        :scale="scale"
      />
    </div>
  </transition>
</template>

<script>
import { mapState, mapGetters } from "vuex";
import resourcePicker from "@/app/components/resource/picker/index.vue";
import NodeEditVue from "./nodeEdit.vue";
import EdgeEditVue from "./edgeEdit.vue";
import FloatImgVue from "./floatImg.vue";
import ComboEditVue from "./comboEdit.vue";
import { isFloatImgById } from "../g6Assets/utils";

export default {
  name: "RightAttrBoxIndex",
  props: ["parent"],
  components: {
    resourcePicker,
    NodeEditVue,
    EdgeEditVue,
    FloatImgVue,
    ComboEditVue,
  },

  computed: {
    ...mapGetters(["leftMenuSwitch"]),
  },

  data() {
    return {
      drawer: false,
      editType: "node",
      scale: 1,
    };
  },

  mounted() {},

  methods: {
    toggleVisible(item, topoConfig) {
      if (typeof item === "boolean") {
        this.drawer = item;
      } else {
        // 节点和链路的判断
        this.editType = item.type.includes("topo-node") ? "node" : "edge";
        // 浮动背景（地图）判断
        if (isFloatImgById(item.id.toString())) {
          this.editType = "floatImg";
          this.scale = item.width / item.height;
        }

        if (item.type === "topo-combo") {
          this.editType = "combo";
        }

        this.drawer = true;
        // 确保父组件渲染之后，存在ref再继续调用
        this.$nextTick(() => {
          switch (this.editType) {
            case "floatImg":
              this.$refs["floatImgNode"].updateForm(item);
              break;
            case "node":
              this.$refs["nodeEdit"].updateForm(item);
              break;
            case "edge":
              this.$refs["edgeEdit"].updateForm(item, topoConfig);
              break;
            case "combo":
              this.$refs["comboEdit"].updateForm(item);
              break;
          }
          if (this.parent.config.topoAlarm) {
            const bottomHeight =
              this.parent.$refs["topoAlarm"].$el.clientHeight || 310;
            const rightDrawerBoxDom = this.$refs["rightDrawerBox"];
            if (rightDrawerBoxDom.clientHeight > 800) {
              rightDrawerBoxDom.style.height = `${
                rightDrawerBoxDom.clientHeight - bottomHeight
              }px`;
            }
          }
        });
      }
    },
    updateNodeInfo(nodeInfo) {
      this.$emit("updateNodeInfo", nodeInfo);
    },
    updateFloatImg(nodeInfo) {
      this.$emit("updateFloatImg", nodeInfo);
    },
  },
};
</script>

<style lang="scss" scope>
.panel-right-enter-active,
.panel-right-leave-active {
  transition: all 0.3s;
}
.panel-right-enter,
.panel-right-leave-to {
  translate: 300px;
}
.panel-right-enter-to,
.panel-right-leave {
  translate: 0;
}
.right-attr-box {
  position: absolute;
  top: 0;
  right: 0;
  height: calc(100vh - 125px);
  background: var(--basic-bg-color);
  border-left: 1px solid var(--leftside-body-border-color);
  overflow-y: auto;
  user-select: none;
  z-index: 999;
  .el-drawer__header {
    display: none;
  }
  .collapse {
    width: 300px;
    border-top: 1px solid var(--leftside-body-border-color);
    border-bottom: 1px solid var(--leftside-body-border-color);
    .el-collapse-item__header,
    .el-collapse-item__content {
      padding: 10px 20px;
    }
    .el-collapse-item__header,
    .el-collapse-item__wrap {
      background: var(--basic-bg-color);
      color: var(--text-color);
    }

    .el-collapse-item__header {
      position: relative;
      height: 40px;
      font-size: 14px;
      font-weight: bold;
      border-bottom: 1px solid var(--leftside-body-border-color);
    }
    .el-collapse-item__wrap {
      border-bottom: 1px solid var(--leftside-body-border-color);
    }
    .el-form-item--mini.el-form-item {
      margin-bottom: 10px;
    }
  }
}
.pos-input {
  display: inline-block;
  position: relative;
  .label {
    position: absolute;
    top: 2px;
    left: 10px;
    color: var(--text-color);
    z-index: 1;
  }
  .el-input-number--mini {
    width: 85px;
    .el-input--mini {
      input {
        padding-left: 30px;
      }
    }
  }

  // .el-input-number.is-without-controls .el-input__inner {
  //   padding-left: 5px;
  //   padding-right: 5px;
  // }
}
</style>
<style lang="scss">
.imgUrl-group {
  img {
    width: 50px;
  }
  .el-radio {
    position: relative;
    width: 80px;
    height: 80px;
    margin: 8px;
  }
  .el-radio__input {
    position: absolute;
    bottom: 0;
    left: 20px;
  }
  .el-radio__label {
    position: absolute;
    text-align: center;
    padding-left: 0;
    span {
      position: absolute;
      bottom: -10px;
      width: 100%;
      text-align: center;
    }
    img {
    }
  }
}
.topo-edit-slider {
  margin-top: -6px;
}

.right-attr-box {
  .node-edit-form,
  .edge-edit,
  .combo-edit {
    .img-cover {
      display: flex;
      transform: translate(0, 6px);
    }
    .img-noImg {
      width: 100%;
      height: 100%;
    }
    .el-form-item__label {
      text-align: right;
      font-weight: normal;
      padding-right: 22px;
    }
    .el-collapse-item__arrow {
      margin-left: 10px;
    }
    .label-reset {
      display: inline-block;
      width: 30px;
      height: 30px;
      position: absolute;
      right: 1px;
      top: 1px;
      background-color: var(--basic-bg-color);
      padding: 5px;
      border-left: 1px solid var(--basic-border-color);
      border-top-right-radius: 4px;
      border-bottom-right-radius: 4px;
      cursor: pointer;
    }

    .short-width-for-reset {
      .el-input__inner {
        // padding-right: 38px;
      }
    }

    .multi-label {
      &-container {
        margin: 10px -8px;
        padding: 10px 8px;
        background: var(--scrollbar-track-bg);
      }
      &-icon {
        margin-left: 15px;
        color: #39adff;
      }
      &-tip {
        color: #39adff;
      }
      &-input {
        margin-right: 8px;
        width: 85%;
      }
      &-checkbox {
        transform: scale(1.2);
      }
    }

    .collapse-title-reset {
      position: absolute;
      right: 16px;
      top: -8px;
      width: 30px;
      height: 30px;
      padding: 5px;
      cursor: pointer;
    }

    .collapse-title-edit {
      position: absolute;
      right: 12px;
      top: -2px;
      width: 40px;
      height: 40px;
      padding: 5px;
      cursor: pointer;
    }

    &-text-size {
      width: 180px;
      line-height: 1;
    }
  }

  .el-tree-node {
    position: relative;
  }
  .clear-input .tag-item .tag-item-text {
    // color: var(--basic-font-color);
  }
  &.no-breadcrum {
    height: calc(100vh - 130px);
  }
}
</style>
