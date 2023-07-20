<template>
  <div class="container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="loadPage">
          <template #headers>
            <hite-button type="primary" @click="addClick">新增</hite-button>
            <hite-button type="primary" @click="batchDelete">删除</hite-button>
          </template>
        </hite-main-table>
      </div>
    </div>
    <el-dialog append-to-body :visible.sync="add.show" title="新增采集器" width="65%" top="9vh" :close-on-click-modal="false"
      :close-on-press-escape="false">
      <el-form>
      <el-row>
          <el-col :span="21">
            <el-form-item label="描述" label-width="150px">
              <hite-input v-model="add.data.description" maxlength="255" type="textarea" :rows="3" placeholder="请输入"></hite-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click="confirmAdd">确 定</el-button>
        <el-button type="primary" @click="closeAdd">取 消</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script src="./index.js">
</script>
