<template>
  <div class="container credential-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table
          ref="table"
          v-model="tableConfig"
          :page="page"
          @load="loadPage"
        >
          <template #headers>
            <hite-permission-button type="primary" permission="monitor:credential:add" @click="goAdd">新增</hite-permission-button>
            <hite-permission-button type="primary" permission="monitor:credential:del" @click="batchDelVisitKey">删除</hite-permission-button>
            <hite-permission-button type="primary" permission="monitor:credential:add" @click="openImport">导入</hite-permission-button>
          </template>
        </hite-main-table>
      </div>
    </div>
    <hite-dialog title="导入" :visible.sync="importConfig.visible">
      <el-form v-if="importConfig.visible">
        <el-row>
          <el-col :span="21">
            <el-form-item label="文件" label-width="100px">
              <el-upload ref="upload" :limit="1" :auto-upload="false" list-type="text" :accept="'.crdt'"
                :on-change="importFileChanged">
                <el-button slot="trigger" size="small" type="primary">选取文件</el-button>
              </el-upload>
            </el-form-item>
          </el-col>
          <!-- <el-col :span="21" v-show="importConfig.text != ''">
            <el-form-item label="内容" label-width="100px">
              <span>{{ importConfig.text }}</span>
            </el-form-item>
          </el-col> -->
        </el-row>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="closeImport">关闭</hite-button>
        <hite-button :disabled="importConfig.name == ''" @click="confirmImport(true)">导入(删除已有)</hite-button>
        <hite-button :disabled="importConfig.name == ''" @click="confirmImport(false)">导 入</hite-button>
      </div>
    </hite-dialog>
    <tools-dialog :config="act"></tools-dialog>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss" scoped>
::v-deep {
  .el-button.is-disabled, .el-button.is-disabled:hover, .el-button.is-disabled:focus {
    color: #409EFF;
  }
}
</style>