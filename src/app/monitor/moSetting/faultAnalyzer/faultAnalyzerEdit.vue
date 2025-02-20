<template>
  <div class="container faultAnalyzerEdit-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button @click="goback">返回</hite-button>
        <hite-button @click="save" permission="monitor:faPkg:edit" :disabled="!unsave">保存</hite-button>
        <hite-button @click="faultAnalyzerAdd" permission="monitor:faPkg:add">新增</hite-button>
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
                        placeholder="请输入"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="类型" prop="type">
                      <hite-select
                        v-model="form.type"
                        :options="faultAnalyzerOptions"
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
                        placeholder="请输入
                        "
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
                      <div class="a-wrapper">
                        <a @click="openAddAnalysisItemDialog" style="margin-left: 12px; color: #39adff">
                          <span style="margin-left: 4px">新增</span>
                        </a>
                        <a @click="openAnalysisItemTableDialog" style="margin-left: 12px; color: #39adff">
                          <span style="margin-left: 4px">选择</span>
                        </a>
                        <a @click="analysisItemBatchDel" style="margin-left: 6px; color: #39adff">
                          <span style="margin-left: 4px">删除</span>
                        </a>
                      </div>
  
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
    <hite-dialog
      destroy-on-close
      title="分析项"
      :visible.sync="analysisItemTableVisible"
      height="80%"
      @close="closeAnalysisItemTableDialog"
    >
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-static-table
            v-if="analysisItemTableVisible"
            ref="analysisItemTable"
            :value="analysisItemTablePage"
            :config="analysisItemTableConfig"
          >
          </hite-static-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeAnalysisItemTableDialog">取消</hite-button>
        <hite-button @click="chooseAddAnalysisItems">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="新增分析项" :visible.sync="addAnalysisItemDialogVisible" width="1200px" @close="closeAddAnalysisItemDialog">
      <div class="dialog-wrapper">
        <analysis-item-add :meta="form.resourceClass" ref="addAnalysisItemForm"/>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeAddAnalysisItemDialog">取消</hite-button>
        <hite-button @click="confirmAddAnalysisItem" :loading="addAnalysisItemLoading">确定</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./faultAnalyzerEdit.js">
</script>

<style lang="scss" scoped>
.faultAnalyzerEdit-container {
}
</style>
