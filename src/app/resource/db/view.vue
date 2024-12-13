<template>
  <div class="container resource-detail">
    <hite-no-data v-if="status == 404" info="资源已删除!"></hite-no-data>
    <section v-else-if="object != null" class="main-collapse-wrapper">
      <div class="btns-wrapper" v-if="$attrs.id == null && propId == null">
        <hite-button @click="goback">返回</hite-button>
        <hite-button :permission="`cmdb:resource:${meta}:edit`" @click="toEdit">编辑</hite-button>
        <hite-button v-permission="$ifLikeAdministrator() || [`cmdb:resource:${meta}:add`]" @click="toAdd">新增</hite-button>
        <!-- <hite-button v-if="object.monitorState === '1'" @click="openCredential">访问凭据</hite-button> -->
      </div>
      <section class="main-content">
        <form-body v-model="object" :form="form" :mode="mode" ref="form" :readonly="true"></form-body>
      </section>
    </section>
    <hite-dialog title="访问凭据" :visible.sync="credentialConfig.visible" width="40%" height="80%" @close="closeCredential">
      <div class="dialog-wrapper">
        <div class="dialog-table" v-if="credentialConfig.visible">
          <credential :id="object.id"></credential>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="closeCredential">关闭</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./view.js"></script>

<style lang="scss" scoped>
.resource-detail {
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
