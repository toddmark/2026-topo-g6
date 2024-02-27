<template>
  <div class="container performance-detail" v-if="object != null">
    <section class="main-content">
      <form-body v-model="object" :form="form" :mode="mode" ref="form"></form-body>
    </section>
  </div>
</template>

<script src="./detail.js"></script>

<style lang="scss" scoped>
  .performance-detail {
    overflow: auto;
    background: var(--dashboard-bg);
    ::v-deep .el-tabs.header-center {
      .el-tabs__header.is-top {
        margin-bottom: 0;
      }
      .el-tabs__content {
        .el-form {
          .el-form-item {
            margin-bottom: 0;
            .el-form-item__content {
              margin-left: 0 !important;
            }
          }
        }
      }

    }
  }
</style>
