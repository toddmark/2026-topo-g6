<template>
  <div class="container formAdd-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button @click="goback">返回</hite-button>
        <hite-button @click="save">保存</hite-button>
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
          <el-tabs type="border-card">
            <el-tab-pane>
              <span slot="label"><i class="el-icon-date"></i> 概况</span>
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="表单标识" prop="name">
                      <hite-input
                        v-model="form.name"
                        placeholder="请输入"
                        maxlength="20"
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
                        placeholder="请输入"
                        maxlength="50"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item
                      v-if="form.category == 'resource'"
                      label="资源类型"
                      prop="dataSource.name"
                    >
                      <meta-resource
                        v-model="form.dataSource.name"
                      ></meta-resource>
                    </hite-form-item>
                    <hite-form-item
                      v-else-if="form.category == 'component'"
                      label="部件类型"
                    >
                      <meta-select
                        v-model="form.dataSource.name"
                        :template="form.dataSource.template"
                      ></meta-select>
                    </hite-form-item>
                    <hite-form-item
                      v-else-if="form.category == 'asset'"
                      label="资产类型"
                    >
                      <meta-select
                        v-model="form.dataSource.name"
                        :template="form.dataSource.template"
                      ></meta-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col>
                    <hite-form-item label="描述" prop="description">
                      <hite-input
                        v-model="form.description"
                        type="textarea"
                        :rows="3"
                        maxlength="255"
                        placeholder="请输入
                          "
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </el-tab-pane>
          </el-tabs>
        </hite-form>
      </section>
    </section>
  </div>
</template>

  <script src="./add.js">
</script>

  <style lang="scss" scoped>
.formAdd-container {
  .el-form.content-form.el-form--label-right {
    margin-top: 20px;
    .el-tabs.el-tabs--top.el-tabs--border-card {
      //   background: transparent;
      //   border: 1px solid transparent;
      background: #2c303b;
      ::v-deep .el-tabs__header {
        background: var(--basic-bg-color);
      }
      //   border-radius: 0 0 8px 8px;
      //   ::v-deep .el-tabs__header {
      //     border-radius: 0 0 8px 8px;
      //     &.is-top {
      //       background-color: transparent;
      //       border-radius: 0 0 8px 8px;
      //       border-bottom: 1px solid #3d4355;
      //     }
      //     .el-tabs__item  {
      //       &.is-active {
      //         background: linear-gradient(90deg, rgba(40,117,207,0.3) 0%, rgba(40,117,207,0.5) 100%);
      //         border: none;
      //       }
      //     }
      //   }
    }
  }
}
</style>
