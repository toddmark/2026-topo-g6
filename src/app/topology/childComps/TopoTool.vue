<template>
  <div class="header-tools">
    <div class="tools-panel" :class="showAddList && 'active'">
      <fragment v-if="isEdit">
        <el-tooltip content="退出编辑" placement="bottom">
          <span @click="clickToolItem('preview')" class="tools-item">
            <hite-svg-theme icon="#icon-tuichubianji" />
          </span>
        </el-tooltip>
        <el-tooltip content="保存" placement="bottom">
          <span @click="clickToolItem('save')" class="tools-item">
            <hite-svg-theme icon="#icon-baocun" />
          </span>
        </el-tooltip>
      </fragment>
      <el-tooltip v-if="!isEdit" content="编辑" placement="bottom">
        <span @click="clickToolItem('edit')" class="tools-item">
          <hite-svg-theme icon="#icon-bianji" />
        </span>
      </el-tooltip>

      <el-divider class="tools-divider" direction="vertical"></el-divider>

      <!-- 整图放大 -->
      <el-tooltip content="放大" placement="bottom">
        <span @click="clickToolItem('zoomOut')" class="tools-item">
          <hite-svg-theme icon="#icon-zhengtufangda" />
        </span>
      </el-tooltip>
      <!-- 整图缩小 -->
      <el-tooltip content="缩小" placement="bottom">
        <span @click="clickToolItem('zoomIn')" class="tools-item">
          <hite-svg-theme icon="#icon-zhengtusuoxiao" />
        </span>
      </el-tooltip>
      <!-- 还原 -->
      <el-tooltip content="还原" placement="bottom">
        <span class="tools-item">
          <hite-svg-theme icon="#icon-huanyuan" />
        </span>
      </el-tooltip>
      <!-- 自适应 -->
      <el-tooltip content="自适应" placement="bottom">
        <span class="tools-item">
          <hite-svg-theme icon="#icon-zishiying" />
        </span>
      </el-tooltip>
      <!-- 鹰眼 -->
      <el-tooltip content="鹰眼" placement="bottom">
        <span class="tools-item">
          <hite-svg-theme icon="#icon-yingyan" />
        </span>
      </el-tooltip>
      <!-- 快照 -->
      <el-tooltip content="快照" placement="bottom">
        <span class="tools-item">
          <hite-svg-theme
            :icon="{ dark: '#icon-kuaizhao1', light: '#icon-kuaizhao' }"
          />
        </span>
      </el-tooltip>

      <el-divider class="tools-divider" direction="vertical"></el-divider>

      <!-- 添加节点 -->
      <fragment v-if="isEdit">
        <el-tooltip content="添加节点" placement="bottom">
          <span @click="clickToolItem('addNode')" class="tools-item">
            <hite-svg-theme icon="#icon-tianjiajiedian" />
          </span>
        </el-tooltip>
        <!-- 画线 -->
        <el-tooltip content="添加链路" placement="bottom">
          <span
            @click="clickToolItem('addEdge')"
            class="tools-item"
            :class="activeType === 'addEdge' && 'active'"
          >
            <hite-svg-theme icon="#icon-huaxian" />
          </span>
        </el-tooltip>
        <!-- 删除 -->
        <el-tooltip content="删除" placement="bottom">
          <span class="tools-item">
            <hite-svg-theme
              :icon="{ dark: '#icon-shanchu2', light: '#icon-shanchu' }"
            />
          </span>
        </el-tooltip>
      </fragment>
      <!-- 排列方式 -->
      <span class="tools-item">
        <el-popover placement="bottom-start" trigger="click">
          <div class="topo-tools-align-type-style">
            <p v-for="item in alignOptions">{{ item.label }}</p>
          </div>
          <hite-svg-theme slot="reference" icon="#icon-yingyan" />
        </el-popover>
      </span>

      <!-- 对齐方式 -->
      <span class="tools-item">
        <el-popover placement="bottom-start" trigger="click">
          <div class="topo-tools-align-type-style">
            <p v-for="item in layoutOptions">{{ item.label }}</p>
          </div>
          <hite-svg-theme slot="reference" icon="#icon-yingyan" />
        </el-popover>
      </span>

      <!-- 背景设置 -->
      <el-tooltip content="背景设置" placement="bottom">
        <span class="tools-item">
          <hite-svg-theme icon="#icon-yingyan" />
        </span>
      </el-tooltip>

      <!-- 下标（文字）颜色 -->
      <el-tooltip content="下标颜色" placement="bottom">
        <el-color-picker
          v-model="pickerColor"
          @active-change="activeChangeColor"
        ></el-color-picker>
      </el-tooltip>

      <el-divider class="tools-divider" direction="vertical"></el-divider>
      <el-input class="tools-search" placeholder="关键词搜索" />
    </div>

    <!-- left -->
    <transition name="panel-left">
      <div class="add-list" v-show="showAddList">
        <el-tooltip content="图元" placement="right">
          <span
            @dragstart="dragStartElement('node')"
            @dragend="dragEndElement"
            class="add-item"
            draggable="true"
          >
            <svg class="hite-iconfont">
              <use xlink:href="#icon-tuyuan"></use>
            </svg>
          </span>
        </el-tooltip>

        <el-divider class="add-item-divider"></el-divider>

        <el-tooltip content="集群" placement="right">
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
        </el-tooltip>

        <el-divider class="add-item-divider"></el-divider>

        <el-tooltip content="组" placement="right">
          <span
            @dragstart="dragStartElement('edge')"
            @dragend="dragEndElement"
            class="add-item"
            draggable="true"
          >
            <svg class="hite-iconfont">
              <use xlink:href="#icon-zu"></use>
            </svg>
          </span>
        </el-tooltip>

        <el-divider class="add-item-divider"></el-divider>
      </div>
    </transition>
  </div>
</template>

<script lang="ts">
export default {
  name: "TopoTool",
  data() {
    return {
      activeType: false,
      showAddList: false,
      dragElementType: "",
      isEdit: false,
      pickerColor: "",
      alignType: "",
      alignOptions: [
        {
          value: "left",
          label: "左对齐",
        },
        {
          value: "right",
          label: "右对齐",
        },
        {
          value: "centerHorizontal",
          label: "水平居中",
        },
        {
          value: "top",
          label: "顶部对齐",
        },
        {
          value: "verticalCenter",
          label: "垂直居中",
        },
        {
          value: "bottom",
          label: "底部对齐",
        },
        {
          value: "horizontalAvg",
          label: "水平平均分布",
        },
        {
          value: "verticalAvg",
          label: "垂直平均分布",
        },
      ],
      layoutOptions: [
        {
          value: "tree",
          label: "树形",
        },
        {
          value: "radiation",
          label: "辐射",
        },
        {
          value: "netgrid",
          label: "网格",
        },
        {
          value: "circle",
          label: "环形",
        },
        {
          value: "concentricCircle",
          label: "同心圆",
        },
      ],
    };
  },

  watch: {
    isEdit(newVal) {
      this.$attrs.changeEdit(newVal);
    },
  },

  mounted() {},

  methods: {
    clickToolItem(type, val) {
      this.activeType = this.activeType === type ? "" : type;
      switch (type) {
        case "preview":
          this.isEdit = false;
          this.$emit("emitToolsClick", "preview", false);
          break;
        case "addNode":
          this.showAddList = !this.showAddList;
          // this.$emit("emitToolsClick", "addNode");
          break;
        case "addEdge":
          this.$emit(
            "emitToolsClick",
            "addEdge",
            this.activeType === "addEdge"
          );
          break;
        case "save":
          this.$emit("emitToolsClick", "save");
          break;
        case "edit":
          this.isEdit = true;
          this.$emit("emitToolsClick", "edit", true);
          break;
        case "zoomOut":
          this.$emit("emitToolsClick", "zoomOut");
          break;
        case "zoomIn":
          this.$emit("emitToolsClick", "zoomIn");
          break;
        case "labelColor":
          this.$emit("emitToolsClick", "labelColor", val);
          break;
      }
    },
    activeChangeColor(val) {
      this.pickerColor = val;
      this.clickToolItem("labelColor", val);
    },
    dragStartElement(type) {
      this.dragElementType = type;
    },
    dragEndElement() {
      this.dragElementType = "";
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
      background: var(--main-content-bg-color);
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
    // background: var(--main-content-bg-color);
    background: var(--main-content-bg-color);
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
    height: 34px;
    line-height: 34px;
    color: var(--basic-font-color);
    font-size: 14px;
    cursor: pointer;
    &:hover {
      color: var(--text-color-hover);
      background: var(--text-color-hover20);
    }
  }
}
</style>
