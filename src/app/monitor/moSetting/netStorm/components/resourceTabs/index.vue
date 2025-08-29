<template>
  <el-tabs
    class="resource-tabs"
    v-model="activeTab"
    type="card"
    @tab-click="handleTabClick"
  >
    <el-tab-pane label="资源列表" name="resourceList" key="resourceList">
      <ResourceList
        :list="resourceList"
        @add-resource="addResource"
        @delete-resource="deleteResource"
        @add-link="addLink"
        @add-port="addPort"
        @delete-port="deletePort"
        @sortChange="sortChange"
        :readonly="readonly"
      />
    </el-tab-pane>
    <el-tab-pane
      v-if="resourceList.length > 0"
      label="拓扑图"
      name="resourceTopo"
      key="resourceTopo"
    >
      <ResourceTopo
        v-if="ifResourceTopoShown || activeTab === 'resourceTopo'"
        ref="resourceTopo"
        :uuid="uuid"
        :topology="topology"
        :readonly="readonly"
        :resourceList="resourceList"
        :resourceLinks="resourceLinks"
        @change-unsave-true="changeUnsaveTrue"
      />
    </el-tab-pane>
  </el-tabs>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.resource-tabs {
  user-select: none;
  ::v-deep {
    .el-tabs__header {
      margin-bottom: 0;
      border-bottom: none;
      .el-tabs__item {
        height: 36px;
        line-height: 36px;
        min-width: unset !important;
        padding: 0 16px !important;
        border-bottom: none;
      }
    }
  }
}
</style>
