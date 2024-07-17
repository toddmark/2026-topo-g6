<template>
  <div class="container form-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="loadPage">
          <template #headers>
            <hite-button @click="goAdd">新增</hite-button>
            <hite-button @click="batchDel">删除</hite-button>
            <hite-button @click="openImport">导入</hite-button>
          </template>
          <template v-slot:row="data">
            <a
              v-if="data.column.name == 'label'"
              style="color:#18AFFF"
              @click="openPreview(data.row)"
            >
              {{ data.row.label }}
            </a>
          </template>
        </hite-main-table>
      </div>
    </div>
    <hite-dialog title="导入" :visible.sync="importConfig.visible" @close="closeImport">
      <el-form style="padding: 16px 0 11px;" v-if="importConfig.visible">
        <el-row>
          <el-col :span="21">
            <el-form-item label="文件" label-width="100px">
              <el-upload ref="upload" :limit="1" :auto-upload="false" list-type="text" :accept="'.form'"
                :on-change="importFileChanged">
                <hite-button slot="trigger" size="small" type="primary">选取文件</hite-button>
              </el-upload>
            </el-form-item>
          </el-col>
          <el-col :span="21">
            <el-form-item label="标识" label-width="100px" v-show="importConfig.text != ''">
              <el-input v-model="importConfig.name" disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="21" v-show="importConfig.text != ''">
            <el-form-item label="内容" label-width="100px">
              <el-input v-model="importConfig.text" type="textarea" :rows="24"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="closeImport">关闭</hite-button>
        <hite-button :disabled="importConfig.name == ''" @click="confirmImport(true)">导入(删除已有)</hite-button>
        <hite-button :disabled="importConfig.name == ''" @click="confirmImport(false)">导 入</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="预览" :visible.sync="dialogPreviewVisible" width="80%" @close="closePreview">
      <hite-form :model="form" label-position="right" label-width="100px" ref="previewForm"
        class="dialog-form container">
        <section class="main-collapse-wrapper">
          <section class="main-content">
            <overview
              :form="form"
            ></overview>
          </section>

        </section>
      </hite-form>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closePreview">关闭</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss">
.form-container {}
</style>