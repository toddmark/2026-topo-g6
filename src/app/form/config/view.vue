<template>
  <div class="container formBody-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button @click="goback">返回</hite-button>
        <hite-button @click="goEdit">编辑</hite-button>
        <hite-button @click="goAdd">新增</hite-button>
      </div>
      <section class="main-content">
        <hite-form
          :model="form"
          label-position="right"
          label-width="120px"
          ref="form"
        >
          <el-tabs>
            <el-tab-pane>
              <span slot="label"><i class="el-icon-date"></i> 概况</span>
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="表单标识" prop="name">
                      <hite-input
                        v-model="form.name"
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
                        readonly="readonly"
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
                        type="textarea"
                        :rows="3"
                        readonly="readonly"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </el-tab-pane>
            <el-tab-pane label="预览">预览</el-tab-pane>
          </el-tabs>
        </hite-form>
      </section>
    </section>
  </div>
</template>

    <script src="./view.js">
</script>
