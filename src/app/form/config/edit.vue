<template>
  <div class="container formEdit-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button @click="goback">返回</hite-button>
        <hite-button :disabled="!unsave" @click="save">保存</hite-button>
        <hite-button @click="goAdd">新增</hite-button>
      </div>
      <section class="main-content">
        <hite-form
          :model="form"
          :rules="rules"
          label-position="right"
          label-width="120px"
          ref="form"
          class="content-form"
        >
          <el-tabs type="border-card" v-model="currentTab">
            <el-tab-pane name="basic">
              <span slot="label"><i class="el-icon-date"></i> 概况</span>
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="表单标识" prop="name">
                      <hite-input
                        v-model="form.name"
                        placeholder="请输入"
                        maxlength="20"
                        :disabled="true"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="标记">
                      <hite-select
                        v-model="form.flag"
                        enum="system_flag"
                        disabled
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="表单名称" prop="label">
                      <hite-input
                        v-model="form.label"
                        maxlength="50"
                        placeholder="请输入"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item
                      v-if="form.category == 'resource'"
                      label="资源类型"
                    >
                      <meta-resource
                        v-model="form.dataSource.name"
                        disabled
                      ></meta-resource>
                    </hite-form-item>
                    <hite-form-item
                      v-else-if="form.category == 'component'"
                      label="部件类型"
                    >
                      <meta-select
                        v-model="form.dataSource.name"
                        :template="form.dataSource.template"
                        readonly
                      ></meta-select>
                    </hite-form-item>
                    <hite-form-item
                      v-else-if="form.category == 'asset'"
                      label="资产类型"
                    >
                      <meta-select
                        v-model="form.dataSource.name"
                        :template="form.dataSource.template"
                        readonly
                      ></meta-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col>
                    <hite-form-item label="描述" prop="description">
                      <hite-input
                        v-model="form.description"
                        maxlength="255"
                        type="textarea"
                        :rows="3"
                        placeholder="请输入
                          "
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </el-tab-pane>
            <el-tab-pane label="表单设计器" name="designer">
              <designer v-if="form.id != null" v-model="form"></designer>
            </el-tab-pane>
            <el-tab-pane label="列表设计器" name="table">
              <table-config
                v-if="form.id != null"
                v-model="form.tableConfig"
                ref="columnConfig"
              ></table-config>
            </el-tab-pane>
            <el-tab-pane label="预览" name="overview">
              <overview
                v-if="form.id != null && currentTab == 'overview'"
                :form="form"
              ></overview>
            </el-tab-pane>
          </el-tabs>
        </hite-form>
      </section>
    </section>
  </div>
</template>

<script src="./edit.js">
</script>

<style lang="scss" scoped>
.formEdit-container {
  .main-content {
    margin-left: -8px;
    margin-right: -8px;
  }
  .el-form.content-form.el-form--label-right {
    //   // margin-top: 20px;

    .el-tabs.el-tabs--top.el-tabs--border-card {
      //     background: transparent;
      //     border: 0 none;
      background: #2c303b;
      ::v-deep .el-tabs__header {
        background: var(--basic-bg-color);
      }
      //     border-radius: 0 0 4px 4px;

      //     ::v-deep .el-tabs__header {
      //       &.is-top {
      //         background-color: transparent;
      //         border-bottom: 1px solid #3d4355;
      //       }
      //       .el-tabs__nav-scroll {
      //         padding-left: 8px;
      //         padding-right: 8px;
      //       }

      //       .el-tabs__item {
      //         background: #21242C;
      //         padding: 0 16px;
      //         border: 1px solid #3d4355;
      //         margin-top: 0;
      //         &:first-child {
      //           border-top-left-radius: 4px;
      //         }
      //         &:last-child {
      //           border-top-right-radius: 4px;
      //         }
      //         &.is-active {
      //           background: #2C303B;
      //           border-bottom: 1px solid #2C303B;
      //         }
      //       }
      //     }
      //     ::v-deep .el-tabs__content {
      //       padding: 0;
      //     }
    }
  }
}
</style>
