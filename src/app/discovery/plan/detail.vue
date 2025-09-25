<template>
  <div class="container">
    <div class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button key="back" @click="goBack">返回</hite-button>
        <hite-button
          v-if="ifViewMode"
          permission="resource:discoveryPlan:edit"
          key="edit"
          @click="goEdit"
        >
          编辑
        </hite-button>
        <hite-button
          v-if="ifAddMode || ifEditMode"
          key="save"
          @click="save"
          :disabled="ifEditMode && !unsave"
        >
          保存
        </hite-button>
        <hite-button
          v-if="ifEditMode || ifViewMode"
          key="startDiscovery"
          permission="resource:discoveryPlan:start"
          @click="openAutoDiscoverDialog"
        >
          开始发现
        </hite-button>
        <hite-button
          v-if="ifEditMode || ifViewMode"
          key="add"
          permission="resource:discoveryPlan:add"
          @click="goAdd"
        >
          新增
        </hite-button>
      </div>
      <div class="main-content">
        <discover-form
          ref="discoverForm"
          :plan="plan"
          :disabled="ifViewMode"
          :hideMap="hideMap"
          :props="formProps"
          @init-query-sampling="initQuerySampling"
        />
      </div>
    </div>
    <auto-discover-dialog
      v-if="sampling.visible"
      :visible="sampling.visible"
      :id="this.id"
      :useDialog="false"
      @close="closeAutoDiscoverDialog"
    />
  </div>
</template>

<script src="./detail.js"></script>

<style lang="scss" scoped>
.main-content {
  padding-bottom: 100px;
}
</style>
