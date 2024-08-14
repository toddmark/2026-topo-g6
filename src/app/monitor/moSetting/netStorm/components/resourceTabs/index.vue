<template>
  <el-tabs v-model="activeTab" type="card">
    <el-tab-pane label="资源列表" name="resourceList" key="resourceList">
      <ResourceList />
    </el-tab-pane>
    <el-tab-pane
      v-if="resourceList.length > 0"
      label="拓扑图"
      name="resourceTopo"
      key="resourceTopo"
    >
      <ResourceTopo v-if="activeTab === 'resourceTopo'" />
    </el-tab-pane>
  </el-tabs>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped></style>
