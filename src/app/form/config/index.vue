<template>
  <div class="container form-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="loadPage">
          <template #headers>
            <hite-button type="primary" @click="goAdd">新增</hite-button>
            <hite-button type="primary" @click="batchDel">删除</hite-button>
            <hite-button type="primary" @click="openImport">导入</hite-button>
          </template>
        </hite-main-table>
      </div>
    </div>    
    <el-dialog title="导入" append-to-body :visible.sync="importConfig.visible" 
      :show-close="false" :close-on-press-escape="false" :close-on-click-modal="false">
        <el-form v-if="importConfig.visible">
            <el-row>
                <el-col :span="21">
                    <el-form-item  label="文件" label-width="100px">
                        <el-upload ref="upload" :limit="1" :auto-upload="false" list-type="text" :accept = "'.form'" :on-change="importFileChanged">
                            <el-button slot="trigger" size="small" type="primary">选取文件</el-button>
                        </el-upload>
                    </el-form-item>
                </el-col>
                <!-- <el-col :span="21">
                    <el-form-item label="标识" label-width="100px">
                      <span>{{ importConfig.name }}</span>
                    </el-form-item>
                </el-col> -->
                <el-col :span="21" v-show="importConfig.text != ''">
                    <el-form-item label="内容"  label-width="100px">
                      <span>{{ importConfig.text }}</span>
                    </el-form-item>
                </el-col>
            </el-row>
        </el-form>
        <div slot="footer" class="dialog-footer">
            <hite-button :disabled="importConfig.name == ''" @click="confirmImport(true)">导入(删除已有)</hite-button>
            <hite-button :disabled="importConfig.name == ''" @click="confirmImport(false)">导 入</hite-button>
            <hite-button @click="closeImport">关 闭</hite-button>
        </div>
    </el-dialog>
  </div>
</template>
  
<script src="./index.js"></script>
  
<style lang="scss">
.form-container {}
</style>