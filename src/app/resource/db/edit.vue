<template>
  <div class="container resource-edit" v-if="object != null">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper" v-if="$attrs.id == null && propId == null">
        <hite-button @click="goback">返回</hite-button>
        <hite-button @click="save" :disabled="!unsave">保存</hite-button>
        <hite-button v-permission="$ifLikeAdministrator() || [`cmdb:resource:${meta}:add`]" @click="toAdd">新增</hite-button>
      </div>
      <section class="main-content">
        <form-body
          v-if="isShowFormBody"
          v-model="object"
          :form="form"
          :mode="mode"
          ref="form"
          @finishInitData="finishInitData"
          @dirty="onDirty"
        ></form-body>
      </section>
    </section>
  </div>
</template>

<script src="./edit.js">
</script>

<style lang="scss" scoped>
.resource-edit {
  overflow: auto;
  background: var(--dashboard-bg);
  .main-content {
    height: 100%;
    ::v-deep .header-center {
      height: 100%;
    }
    &.hide-meta {
      ::v-deep .header-center >.el-tabs__header.is-top {
        .el-tabs__nav.is-top {
          .el-tabs__item.is-top:last-of-type {
            display: none;
          }
        }
      }
    }
  }
}
</style>
