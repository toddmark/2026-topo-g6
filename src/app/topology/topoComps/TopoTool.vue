<template>
  <div class="header-tools">
    <div class="tools-panel">
      <el-tooltip content="保存" placement="bottom">
        <span class="tools-item">
          <i class="el-icon-edit"></i>
        </span>
      </el-tooltip>

      <el-divider class="tools-divider" direction="vertical"></el-divider>

      <!-- 添加节点 -->
      <el-tooltip content="添加节点" placement="bottom">
        <span @click="clickToolItem('addNode')" class="tools-item" title="">
          <svg class="hite-iconfont" aria-hidden="true">
            <use xlink:href="#icon-tianjiajiedian"></use>
          </svg>
        </span>
      </el-tooltip>
      <!-- 画线 -->
      <span class="tools-item">
        <svg class="hite-iconfont" aria-hidden="true">
          <use xlink:href="#icon-huaxian"></use>
        </svg>
      </span>
      <!-- 删除 -->
      <span class="tools-item">
        <svg class="hite-iconfont" aria-hidden="true">
          <use xlink:href="#icon-shanchu"></use>
        </svg>
      </span>
      <el-divider class="tools-divider" direction="vertical"></el-divider>

      <!-- 添加节点 -->
      <span class="tools-item">
        <svg class="hite-iconfont" aria-hidden="true">
          <use xlink:href="#icon-tianjiajiedian"></use>
        </svg>
      </span>
      <!-- 整图放大 -->
      <span class="tools-item">
        <svg class="hite-iconfont" aria-hidden="true">
          <use xlink:href="#icon-zhengtufangda"></use>
        </svg>
      </span>
      <!-- 整图缩小 -->
      <span class="tools-item">
        <svg class="hite-iconfont" aria-hidden="true">
          <use xlink:href="#icon-zhengtusuoxiao"></use>
        </svg>
      </span>
      <!-- 还原 -->
      <span class="tools-item">
        <svg class="hite-iconfont" aria-hidden="true">
          <use xlink:href="#icon-huanyuan"></use>
        </svg>
      </span>
      <!-- 自适应 -->
      <span class="tools-item">
        <svg class="hite-iconfont" aria-hidden="true">
          <use xlink:href="#icon-zishiying"></use>
        </svg>
      </span>
      <!-- 鹰眼 -->
      <span class="tools-item">
        <svg class="hite-iconfont" aria-hidden="true">
          <use xlink:href="#icon-yingyan"></use>
        </svg>
      </span>
      <!-- 快照 -->
      <span class="tools-item">
        <svg class="hite-iconfont" aria-hidden="true">
          <use xlink:href="#icon-kuaizhao"></use>
        </svg>
      </span>
      <el-divider class="tools-divider" direction="vertical"></el-divider>
      <el-input class="tools-search" placeholder="关键词搜索" />
    </div>

    <!-- left -->
    <div class="add-list" v-show="showAddList">
      <el-tooltip content="图元" placement="right">
        <span
          @dragstart="dragStartElement('node')"
          @dragend="dragEndElement"
          class="add-item"
          draggable="true"
        >
          <img src="/static/images/topo/topo-editor/集群.svg" />
        </span>
      </el-tooltip>

      <el-divider class="add-item-divider"></el-divider>

      <span
        @dragstart="dragStartElement('edge')"
        @dragend="dragEndElement"
        class="add-item"
        draggable="true"
      >
        <svg class="hite-iconfont" aria-hidden="true">
          <use xlink:href="#icon-huaxian"></use>
        </svg>
      </span>

      <el-divider class="add-item-divider"></el-divider>

      <span
        @dragstart="dragStartElement('cluster')"
        @dragend="dragEndElement"
        class="add-item"
        draggable="true"
      >
        <svg class="hite-iconfont" aria-hidden="true">
          <use xlink:href="#icon-huaxian"></use>
        </svg>
      </span>

      <el-divider class="add-item-divider"></el-divider>
    </div>
  </div>
</template>

<script lang="ts">

export default {
  name: "HportalTopoTool",

  data() {
    return {
      isActive: false,
      showAddList: true,
      dragElementType: "",
    };
  },

  mounted() {},

  methods: {
    clickToolItem(type) {
      this.isActive = type;
      switch (type) {
        case "addNode":
          this.showAddList = !this.showAddList;
          this.addNode();
          break;
      }
    },
    dragStartElement(type) {
      this.dragElementType = type;
    },
    dragEndElement() {
      this.dragElementType = "";
    },
    addNode() {},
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
      padding-left: 60px;
      padding-top: 4px;
      padding-bottom: 2px;
      width: 100%;
      // background: var(--main-content-bg-color);
      background: #fafafa;
      border-bottom: 1px solid #d9d9d9;
      height: 40px;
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
    }
    &-divider {
      height: 32px;
    }
    &-search {
      width: 300px;
    }
  }
  .add-list {
    position: absolute;
    top: 0;
    left: 0;
    width: 50px;
    height: 100vh;
    border-right: 1px solid #d9d9d9;
    // background: var(--main-content-bg-color);
    background: #fafafa;
    display: flex;
    flex-direction: column;
    align-items: center;
    .add-item {
      display: inline-block;
      margin-top: 5px;
      margin-bottom: 5px;
      width: 32px;
      height: 32px;
      cursor: move;
      img {
        width: 100%;
      }
    }
    .add-item-divider {
      margin: 0;
      width: 60%;
    }
  }
}
</style>
