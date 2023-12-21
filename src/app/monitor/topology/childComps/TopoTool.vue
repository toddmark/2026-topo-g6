<template>
  <div class="header-tools">
    <div
      id="topo-header-tools-panel"
      class="tools-panel"
      :class="showAddList && 'active'"
      :data-isedit="isEdit.toString()"
    >
      <hite-tooltip v-if="isEdit" content="退出编辑" placement="bottom">
        <span @click="clickToolItem('preview')" class="tools-item">
          <hite-svg-theme icon="#icon-tuichubianji" />
        </span>
      </hite-tooltip>
      <hite-tooltip v-if="isEdit" content="保存" placement="bottom">
        <span @click="clickToolItem('save')" class="tools-item">
          <hite-svg-theme icon="#icon-baocun" />
        </span>
      </hite-tooltip>
      <hite-tooltip v-if="!isEdit" content="编辑" placement="bottom">
        <span @click="clickToolItem('edit')" class="tools-item">
          <hite-svg-theme icon="#icon-bianji" />
        </span>
      </hite-tooltip>
      <!-- 同步设置 -->
      <hite-tooltip
        v-if="!isEdit && toolConfig.name !== 'whole_network_topology'"
        content="同步设置"
        placement="bottom"
      >
        <el-popover placement="bottom-start" trigger="click">
          <div class="topo-tools-align-type-style">
            <el-cascader
              :options="[] || options"
              :props="{ multiple: true, checkStrictly: true }"
              clearable
            ></el-cascader>
          </div>
          <span
            slot="reference"
            @click="clickToolItem('syncSet')"
            class="tools-item"
          >
            <hite-svg-theme
              :icon="{
                dark: '#icon-tongbushezhi',
                light: '#icon-tongbushezhi',
              }"
            />
          </span>
        </el-popover>
      </hite-tooltip>

      <el-divider class="tools-divider" direction="vertical"></el-divider>

      <!-- 整图放大 -->
      <hite-tooltip content="放大" placement="bottom">
        <span @click="clickToolItem('zoomOut')" class="tools-item">
          <hite-svg-theme icon="#icon-zhengtufangda" />
        </span>
      </hite-tooltip>
      <!-- 整图缩小 -->
      <hite-tooltip content="缩小" placement="bottom">
        <span @click="clickToolItem('zoomIn')" class="tools-item">
          <hite-svg-theme icon="#icon-zhengtusuoxiao" />
        </span>
      </hite-tooltip>
      <!-- 还原 -->
      <hite-tooltip content="实际大小" placement="bottom">
        <span @click="clickToolItem('restore')" class="tools-item">
          <hite-svg-theme icon="#icon-huanyuan" />
        </span>
      </hite-tooltip>
      <!-- 自适应 -->
      <hite-tooltip content="自适应" placement="bottom">
        <span @click="clickToolItem('adjust')" class="tools-item">
          <hite-svg-theme icon="#icon-zishiying" />
        </span>
      </hite-tooltip>
      <!-- 全屏 -->
      <hite-tooltip content="全屏" placement="bottom">
        <span @click="clickToolItem('fullscreen')" class="tools-item">
          <hite-svg-theme :icon="'#icon-quanping-1'" />
        </span>
      </hite-tooltip>

      <!-- 鹰眼 -->
      <hite-tooltip content="鹰眼" placement="bottom">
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
      </hite-tooltip>
      <!-- 快照 -->
      <hite-tooltip content="快照" placement="bottom">
        <span @click="clickToolItem('snapshot')" class="tools-item">
          <hite-svg-theme :icon="'#icon-kuaizhao'" />
        </span>
      </hite-tooltip>

      <fragment v-if="isEdit">
        <!-- 背景设置 -->
        <hite-tooltip content="背景设置" placement="bottom">
          <span @click="clickToolItem('bgSet')" class="tools-item">
            <hite-svg-theme :icon="'#icon-beijingshezhi'" />
          </span>
        </hite-tooltip>

        <!-- 告警设置 -->
        <hite-tooltip content="告警设置" placement="bottom">
          <span class="tools-item">
            <el-popover placement="bottom-start" trigger="click">
              <div class="topo-tools-align-type-style">
                <hite-select
                  popper-class="alarmtypes"
                  v-model="toolConfig.alarmLevel"
                >
                  <el-option
                    v-for="(item, index) in alarmTypes"
                    :key="item.class"
                    :class="item.class"
                    :value="item.level"
                    :label="item.text"
                  >
                  </el-option>
                </hite-select>
              </div>
              <hite-svg-theme slot="reference" :icon="'#icon-gaojingxiaoguo'" />
            </el-popover>
          </span>
        </hite-tooltip>

        <!-- 卡片风格 -->
        <hite-tooltip content="图元风格" placement="bottom">
          <span class="tools-item">
            <el-popover
              placement="bottom-start"
              trigger="click"
              :visible-arrow="false"
            >
              <div class="topo-tools-align-type-style">
                <p class="node-style" @click="clickToolItem('nodeStyleNormal')">
                  <hite-svg-theme
                    class="icon"
                    :icon="'#icon-tuyuanfengge-jingdian'"
                  />
                  <span class="label">经典风格</span>
                </p>
                <p class="node-style" @click="clickToolItem('nodeStyleCard')">
                  <hite-svg-theme
                    class="icon"
                    :icon="'#icon-tuyuanfengge-kapian'"
                  />
                  <span class="label">卡片风格</span>
                </p>
              </div>
              <hite-svg-theme
                slot="reference"
                :icon="'#icon-tuyuanfengge-kapian'"
              />
            </el-popover>
          </span>
        </hite-tooltip>

        <!-- 下标（文字）颜色 -->
        <hite-tooltip content="下标颜色" placement="bottom">
          <el-color-picker
            class="color-picker"
            v-model="toolConfig.labelColor"
            @change="activeChangeColor"
            show-alpha
          ></el-color-picker>
        </hite-tooltip>
      </fragment>

      <!-- 排列方式 -->
      <el-divider class="tools-divider" direction="vertical"></el-divider>
      <hite-tooltip content="排列方式" placement="bottom">
        <span class="tools-item">
          <el-popover placement="bottom-start" trigger="click">
            <div class="topo-tools-align-type-style">
              <p @click="changeLayoutType(item)" v-for="item in layoutOptions">
                <span class="icon">
                  <hite-svg-theme :icon="item.icon || '#icon-yingyan'" />
                </span>
                <span class="label"> {{ item.label }} </span>
              </p>
            </div>
            <hite-svg-theme slot="reference" :icon="'#icon-a-ziyuan2'" />
          </el-popover>
        </span>
      </hite-tooltip>

      <!-- 对齐方式 -->
      <hite-tooltip content="对齐方式" placement="bottom">
        <span class="tools-item">
          <el-popover placement="bottom-start" trigger="click">
            <div class="topo-tools-align-type-style">
              <p @click="changeAlignType(item)" v-for="item in alignOptions">
                <span class="icon">
                  <hite-svg-theme :icon="item.icon || '#icon-yingyan'" />
                </span>
                <span class="label"> {{ item.label }} </span>
              </p>
            </div>
            <hite-svg-theme slot="reference" :icon="'#icon-duiqifangshi1'" />
          </el-popover>
        </span>
      </hite-tooltip>

      <!-- 添加物理图元 -->
      <fragment v-if="isEdit">
        <hite-tooltip
          content="点击添加物理图元"
          placement="bottom"
          v-if="toolConfig.name !== 'whole_network_topology'"
        >
          <span @click="clickToolItem('addPhyNode')" class="tools-item">
            <hite-svg-theme icon="#icon-tianjiajiedian" />
          </span>
        </hite-tooltip>
        <hite-tooltip content="拖拽添加示意图元" placement="bottom">
          <span
            class="tools-item"
            @dragstart="dragStartElement('virtualNode')"
            @dragend="dragEndElement"
            draggable="true"
          >
            <hite-svg-theme icon="#icon-tianjiashiyituyuan" />
          </span>
        </hite-tooltip>

        <hite-tooltip content="拖拽添加组" placement="bottom">
          <span
            @dragstart="dragStartElement('combo')"
            @dragend="dragEndElement"
            class="tools-item"
            draggable="true"
          >
            <hite-svg-theme :icon="'#icon-zu'" />
          </span>
        </hite-tooltip>
        <!-- 画线 -->
        <hite-tooltip content="添加链路" placement="bottom">
          <span
            @click="clickToolItem('addEdge')"
            class="tools-item"
            :class="activeType === 'addEdge' && 'active'"
          >
            <hite-svg-theme icon="#icon-huaxian" />
          </span>
        </hite-tooltip>

        <!-- 删除 -->
        <hite-tooltip content="删除" placement="bottom">
          <span @click="clickToolItem('delete')" class="tools-item">
            <hite-svg-theme :icon="'#icon-shanchu'" />
          </span>
        </hite-tooltip>
        <!-- 图元下标 -->
        <hite-tooltip content="图元下标" placement="bottom">
          <span class="tools-item">
            <el-popover placement="bottom-start" trigger="click">
              <div class="topo-tools-align-type-style">
                <p
                  v-for="item in nodeLabelTypes"
                  @click="clickToolItem('nodeLabel', item.value)"
                  :class="
                    toolConfig.nodeLabelType === item.value ? 'active' : ''
                  "
                >
                  <span class="label">{{ item.label }}</span>
                </p>
              </div>
              <hite-svg-theme slot="reference" :icon="'#icon-tuyuanxiabiao'" />
            </el-popover>
          </span>
        </hite-tooltip>

        <!-- 链路下标 -->
        <hite-tooltip content="链路下标" placement="bottom">
          <span class="tools-item">
            <el-popover placement="bottom-start" trigger="click">
              <div class="topo-tools-align-type-style">
                <p
                  v-for="item in linkLabelTypes"
                  @click="clickToolItem('edgeLabel', item.value)"
                  :class="
                    toolConfig.linkLabelType === item.value ? 'active' : ''
                  "
                >
                  <span class="label">{{ item.label }}</span>
                </p>
              </div>
              <hite-svg-theme slot="reference" :icon="'#icon-lianluxiabiao'" />
            </el-popover>
          </span>
        </hite-tooltip>

        <!-- <hite-tooltip content="同步" placement="bottom" v-show="diffs > 0">
          <el-badge
            :value="diffs"
            :max="99"
            class="custom-badge"
            style="margin-right: 12px"
          >
            <span @click="clickToolItem('sync')" class="tools-item">
              <hite-svg-theme
                :icon="{
                  dark: '#icon-tongbu-1',
                  light: '#icon-tongbu-2',
                }"
              />
            </span>
          </el-badge>
        </hite-tooltip> -->

        <el-divider class="tools-divider" direction="vertical"></el-divider>
      </fragment>
      <el-autocomplete
        class="tools-search"
        popper-class="topo-search-suggestion"
        v-model="searchLabel"
        :fetch-suggestions="querySearch"
        placeholder="请输入内容"
        @select="handleSelect"
      >
        <template slot-scope="{ item }">
          <span :title="`${item.label}`" class="label">{{ item.label }}</span>
        </template>
        <el-button
          @click="clickToolItem('search')"
          slot="append"
          icon="el-icon-search"
        ></el-button>
      </el-autocomplete>
    </div>

    <!-- left -->
    <!-- <transition name="panel-left">
      <div class="add-list" v-show="showAddList">
        <hite-tooltip content="图元" placement="right">
          <span
            @dragstart="dragStartElement('node')"
            @dragend="dragEndElement"
            class="add-item"
            draggable="true"
          >
            <hite-svg-theme :icon="'#icon-tianjiashiyituyuan'" />
          </span>
        </hite-tooltip>

        <el-divider class="add-item-divider"></el-divider>

        <hite-tooltip content="集群" placement="right">
          <span
            @dragstart="dragStartElement('cluster')"
            @dragend="dragEndElement"
            class="add-item"
            draggable="true"
          >
            <svg class="hite-iconfont">
              <use xlink:href="#icon-jiqun"></use>
            </svg>
          </span>
        </hite-tooltip>

        <el-divider class="add-item-divider"></el-divider>

        <hite-tooltip content="组" placement="right">
          <span
            @dragstart="dragStartElement('combo')"
            @dragend="dragEndElement"
            class="add-item"
            draggable="true"
          >
            <hite-svg-theme :icon="'#icon-zu'" />
          </span>
        </hite-tooltip>

        <el-divider class="add-item-divider"></el-divider>
        <hite-tooltip content="子图" placement="right">
          <span
            @dragstart="dragStartElement('virtualNode')"
            @dragend="dragEndElement"
            class="add-item"
            draggable="true"
          >
            <hite-svg-theme :icon="'#icon-jiqun1'" />
          </span>
        </hite-tooltip>
      </div>
    </transition> -->
  </div>
</template>

<script lang="ts">
import { alignOptions, layoutOptions } from "../constant";
import { executeAnimation } from "../g6Assets/utils";
export default {
  name: "TopoTool",
  props: {
    topoConfig: {},
    graph: {},
  },
  data() {
    return {
      activeType: false,
      showAddList: false,
      dragElementType: "",
      isEdit: false,
      toolConfig: this.topoConfig,
      alignType: "",
      alignOptions,
      layoutType: "",
      layoutOptions,
      searchLabel: "",
      diffs: 0,
      alarmTypes: [
        {
          class: "bubble",
          text: "气泡",
          level: 0,
        },
        {
          class: "urgency",
          text: "紧急",
          level: 5,
        },
        {
          class: "senior",
          text: "高级",
          level: 4,
        },
        {
          class: "lurgency",
          text: "普通",
          level: 3,
        },
        {
          class: "general",
          text: "警告",
          level: 2,
        },
        {
          class: "hint",
          text: "提示",
          level: 1,
        },
      ],
      nodeLabelTypes: [
        { value: "none", label: "不显示" },
        { value: "label", label: "节点名称" },
        { value: "meta", label: "资源名称" },
        { value: "ip", label: "IP地址" },
      ],
      linkLabelTypes: [
        { value: "none", label: "不显示" },
        { value: "label", label: "链路名称" },
        { value: "meta", label: "资源名称" },
        { value: "port", label: "端口" },
      ],
    };
  },

  watch: {
    topoConfig(newVal) {
      this.toolConfig = newVal;
    },
  },

  mounted() {},

  methods: {
    clickToolItem(type, value) {
      this.activeType = this.activeType === type ? "" : type;
      this.$emit("emitToolsClick", this, ...arguments);
    },
    activeChangeColor(val) {
      this.toolConfig.labelColor = val;
      this.clickToolItem("labelColor");
    },
    changeLayoutType(item) {
      this.layoutType = item.value;
      this.clickToolItem("layoutType");
    },
    changeAlignType(item) {
      this.alignType = item.value;
      this.clickToolItem("alignType");
    },
    dragStartElement(type) {
      this.dragElementType = type;
    },
    dragEndElement() {
      this.dragElementType = "";
    },

    querySearch(queryString, cb) {
      const suggestList = this.graph.getNodes().map((item) => {
        const model = item.getModel();
        return { label: model.label, id: model.id, type: item.getType() };
      });
      const suggestListEdges = this.graph.getEdges().map((item) => {
        const model = item.getModel();
        return { label: model.label, id: model.id, type: item.getType() };
      });
      suggestList.push(...suggestListEdges);
      const results = queryString
        ? suggestList.filter(this.createFilter(queryString))
        : suggestList;
      // 调用 callback 返回建议列表的数据
      cb(results);
    },

    createFilter(queryString) {
      return (item) => {
        return item.label.toLowerCase().indexOf(queryString.toLowerCase()) >= 0;
      };
    },
    handleSelect(e) {
      const nodeId = e.id;
      this.searchLabel = e.label;
      let item = this.graph.find("node", (node) => {
        return node.get("model").id === nodeId && node.getModel().showLabel;
      });

      if (!item) {
        item = this.graph.find("edge", (edge) => {
          return edge.get("model").label === this.searchLabel;
        });
      }

      if (!item) {
        this.$message.error("没有找到");
        return;
      }

      const nodes = this.graph.getNodes();
      if (nodes.length > 0) {
        nodes.forEach((item) => {
          item.setState("selected", false);
        });
      }

      const edges = this.graph.getEdges();
      if (edges.length > 0) {
        edges.forEach((item) => {
          item.setState("selected", false);
        });
      }

      item.setState("selected", true);
      executeAnimation(item, this.graph);
    },
  },
};
</script>

<style lang="scss" scoped>
.header-tools {
  position: relative;

  .tools {
    &-panel {
      display: flex;
      padding: 2px;
      padding-left: 10px;
      padding-top: 4px;
      padding-bottom: 2px;
      width: 100%;
      background: var(--basic-bg-color);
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
      margin-left: 4px;
      margin-right: 4px;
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
      vertical-align: text-bottom;
    }
  }

  .node-style {
    width: 120px;
    height: 32px;

    .icon {
      width: 32px;
      height: 32px;

      svg {
        width: 100%;
        height: 100%;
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
  border: 1px solid var(--topo-search-suggestion-border);
  background: var(--topo-search-suggestion-bg);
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
.alarmtypes.hite-select-popper.el-popper .el-scrollbar {
  .bubble {
  }
  .urgency {
    color: #f84040;
  }
  .senior {
    color: #ac2de9;
  }
  .lurgency {
    color: #f88240;
  }
  .general {
    color: #f2eb40;
  }
  .hint {
    color: #44b2ff;
  }
}
</style>
