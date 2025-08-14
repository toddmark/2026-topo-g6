<template>
  <div class="container faultAnalyzerDetail-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button key="back" @click="goback">返回</hite-button>
        <hite-button
          key="edit"
          @click="faultAnalyzerEdit"
          permission="monitor:faPkg:edit"
          >编辑</hite-button
        >
        <hite-button
          key="add"
          @click="faultAnalyzerAdd"
          permission="monitor:faPkg:add"
          >新增</hite-button
        >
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
          <hite-collapse>
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="名称" prop="label">
                      <hite-input
                        v-model="form.label"
                        maxlength="20"
                        readonly
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="类型" prop="type">
                      <hite-select
                        v-model="form.type"
                        :options="faultAnalyzerOptions"
                        disabled
                      ></hite-select>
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
                        readonly
                        maxlength="255"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="分析项" name="2">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="资源类型" prop="resourceClass">
                      <resource-meta
                        v-model="form.resourceClass"
                        :root="root"
                        disabled
                      ></resource-meta>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row v-if="form.resourceClass != null && form.resourceClass !== ''">
                  <hite-form-item label="分析项" prop="analyzers">
                    <div>
                      <hite-static-table
                        v-if="tableLoaded"
                        ref="table"
                        :value="tempAnalyzerItems"
                        :config="tableConfig"
                      >
                        <template slot-scope="scope" slot="row">

                        </template>
                      </hite-static-table>
                    </div>
                  </hite-form-item>
                </hite-row>
              </main>
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section>
  </div>
</template>

<script src="./faultAnalyzerDetail.js">
</script>

<style lang="scss" scoped>
.faultAnalyzerDetail-container {
}
</style>
