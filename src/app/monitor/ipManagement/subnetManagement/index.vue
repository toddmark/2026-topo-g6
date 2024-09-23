<template>
  <div class="container ipManagement-container">
    <left-right-template :leftWidth="260" height="100%">
      <div class="leftsideBody" slot="leftside">
        <div class="search-wrapper">
          <hite-input
            placeholder="关键词搜索"
            v-model="filterText"
            class="search-input"
          >
            <div class="search-suffix" slot="suffix">
              <i
                class="iconfont"
                style="
                  width: 14px;
                  height: 14px;
                  opacity: 0.6;
                  filter: alpha(opacity=60);
                "
                :style="$$theme == 'dark' ? 'color: #FFFFFF' : 'color: #8C8C8C'"
                >&#xe683;</i
              >
            </div>
          </hite-input>
        </div>
        <div class="tree-wrapper">
          <hite-tree
            class="filter-tree"
            :data="tree"
            :highlight-current="true"
            :expand-on-click-node="false"
            node-key="id"
            default-expand-all
            :filter-node-method="
              (value, data, node) =>
                this.$filterNode(value, data, node, 'subnet')
            "
            :render-content="renderContent"
            @current-change="nodeClick"
            ref="tree"
          >
          </hite-tree>
        </div>
      </div>
      <div v-if="selectedData" slot="rightside" style="height: 100%">
        <SubnetCTabs v-if="ifSubnetC" ref="subnetCTabs" :node="selectedData" />
        <SubnetTable
          v-else
          ref="subnetTable"
          :node="selectedData"
          @clickSubnetTitle="clickSubnetTitle"
        />
      </div>
    </left-right-template>
    <div class="loading" v-show="ifShowManualScanDialog">
      <div class="loading-container">
        <div class="loading-icon">
          <hite-lottie :options="lottieOptions" />
        </div>
        <div class="loading-text">IP信息手动扫描中...</div>
      </div>
    </div>
    <hite-beeper
      type="websocket"
      :topics="['ip_scan_subnet', 'ip_scan']"
      @beep="refresh"
    ></hite-beeper>
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.ipManagement-container {
  font-size: 14px;
  position: relative;

  .loading {
    position: absolute;
    z-index: 999;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    background: rgba(#e5e5e5, 0.5);
    &-container {
      position: absolute;
      left: 50%;
      top: 50%;
      margin-left: -150px;
      margin-top: -70px;
      width: 300px;
      height: 140px;
      background: #fff;
      border-radius: 8px;
    }
    &-icon {
      width: 100%;
      height: 90px;
    }
    &-text {
      text-align: center;
    }
  }
}

.search-wrapper {
  margin-bottom: 1px;
}

.tree-wrapper {
  flex: 1;
  overflow: auto;
}
</style>
