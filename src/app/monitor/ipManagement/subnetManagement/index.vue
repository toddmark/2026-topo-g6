<template>
  <div class="container ipManagement-container">
    <left-right-template :leftWidth="260" height="100%">
      <div class="leftsideBody" slot="leftside" v-loading="treeLoading">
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
          <div class="hidden-switch-container">
            <HiddenSwitch
              v-model="hiddenSwitchVal"
              :isDisplayName.sync="isDisplayName"
              @change="handleHiddenChange"
            />
          </div>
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

          <span class="right-concer-ip-total">
            <i
              class="iconfont el-icon-setting"
              style="font-size: 20px; color: #39adff"
              @click="toggleSubnetSum"
              title="网段配置"
            >
            </i>
          </span>
        </div>
      </div>
      <div v-if="selectedData" slot="rightside" style="height: 100%">
        <SubnetCTabs v-if="ifSubnetC" ref="subnetCTabs" :node="selectedData" />
        <SubnetTable
          v-if="!ifSubnetC && showSubnetSum"
          ref="subnetTable"
          :node="selectedData"
          :subnetResourceMap="subnetResourceMap"
          @clickSubnetTitle="clickSubnetTitle"
          @refresh="refresh"
        />
        <AllSubnetPage
          ref="allSubnetPage"
          v-if="!ifSubnetC && !showSubnetSum"
        />
      </div>
    </left-right-template>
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
}

.search-wrapper {
  margin-bottom: 1px;
  display: flex;
  padding-right: 8px;
  .hidden-switch-container {
    margin-left: 8px;
    display: flex;
    align-items: center;
  }
}

.tree-wrapper {
  margin-top: 11px;
  flex: 1;
  overflow: auto;
  position: relative;
  .right-concer-ip-total {
    position: absolute;
    cursor: pointer;
    z-index: 1;
    right: 6px;
    top: 6px;
  }
}

::v-deep {
  .el-tree-node__content {
    width: 100%;
  }
  .custom-tree-node {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 14px;
    overflow: hidden;

    .label-icon {
      flex: 1;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }

    .node-btns {
      display: flex;
      align-items: center;
      margin-right: 10px;
    }

    .count-wrapper {
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 10px;
      .online-count {
        width: 12px;
        height: 12px;
        margin-right: 4px;
      }
      .number {
        width: 25px;
      }
    }
  }

  .leftsideBody {
    padding-right: 0;
  }
}
</style>
