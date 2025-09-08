<template>
  <div class="container visitKeyAdd-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button @click="goback">返回</hite-button>
        <hite-button
          v-if="ifDetailMode"
          key="edit"
          permission="resource:credential:edit"
          @click="goEdit"
          >编辑</hite-button
        >
        <hite-button
          v-if="ifAddMode || ifEditMode"
          :disabled="ifEditMode && !unsave"
          key="save"
          @click="save"
          >保存</hite-button
        >
        <hite-button
          v-if="ifDetailMode"
          key="adapter"
          permission="resource:credential:adapter"
          @click="showAdaptList"
          >适配</hite-button
        >
        <hite-button
          v-if="ifShowTestBtn"
          key="test"
          permission="resource:credential:test"
          @click="openTest"
          >测试</hite-button
        >
        <hite-button
          v-if="ifDetailMode || ifEditMode"
          key="add"
          permission="resource:credential:add"
          @click="goAdd"
          >新增</hite-button
        >
      </div>
      <section class="main-content">
        <template v-if="protocol">
          <component
            :is="protocol"
            :form="form"
            :credRoles="credRoles"
            :ifAddMode="ifAddMode"
            :ifEditMode="ifEditMode"
            :ifDetailMode="ifDetailMode"
            :resourceMetaRoot="resourceMetaRoot"
            :key="protocol"
            ref="protocol"
            @protocol-change="handleProtocolChange"
          ></component>
        </template>
        <template v-else>
          <placeholder
            :form="form"
            :ifAddMode="ifAddMode"
            :ifEditMode="ifEditMode"
            :ifDetailMode="ifDetailMode"
            :resourceMetaRoot="resourceMetaRoot"
            @protocol-change="handleProtocolChange"
            key="placeholder"
            ref="protocol"
          ></placeholder>
        </template>
      </section>
    </section>
    <tools-dialog :config="act"></tools-dialog>
    <adapt-list ref="adaptListRef" :form="form" />
  </div>
</template>

<script src="./visitKeyInfo.js"></script>

<style lang="scss" scoped>
::v-deep {
  .el-collapse-item__content .content {
    padding-top: 15px;
    overflow: hidden;
  }
}
</style>
