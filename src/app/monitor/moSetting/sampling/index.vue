<template>
  <div class="container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="loadPage">
          <template #headers>
            <hite-button type="primary" @click="addClick">新增</hite-button>
          </template>
        </hite-main-table>
      </div>
    </div>
    <hite-dialog :visible.sync="add.visible" title="新增采集器" width="65%" top="9vh">
      <main class="content">
        <hite-form v-if="add.visible" ref="add" label-width="150px" :model="add.data" :rules="add.rules" style="padding-top: 18px;padding-right: 40px;">
          <el-row>
            <el-col :span="11">
              <hite-form-item label="名称" prop="ipRange">
                <hite-input v-model="add.data.label" :max="20"></hite-input>
              </hite-form-item>
            </el-col>
            <el-col :span="11">
              <hite-form-item label="IP地址">
                <hite-ip v-model="add.data.ip"></hite-ip>
              </hite-form-item>
            </el-col>
            <el-col :span="11">
              <hite-form-item label="类型">
                <hite-input :value="'采集器'" :disabled="true"></hite-input>
              </hite-form-item>
            </el-col>
            <el-col :span="22">
              <hite-form-item label="管理网段" label-width="150px" prop="ipRange">
                <hite-ip-range v-model="add.data.ipRange" :multiple="true"></hite-ip-range>
              </hite-form-item>
              <hite-form-item label="描述" label-width="150px">
                <hite-input v-model="add.data.description" maxlength="255" type="textarea" :rows="3"
                  placeholder="请输入"></hite-input>
              </hite-form-item>
            </el-col>
          </el-row>
        </hite-form>
      </main>
      <span slot="footer" class="dialog-footer">
        <el-button @click="closeAdd">取消</el-button>
        <el-button type="primary" @click="confirmAdd">确定</el-button>
      </span>
    </hite-dialog>
    <hite-dialog :visible.sync="edit.visible" title="修改采集器" width="65%" top="9vh">
      <main class="content">
        <hite-form v-if="edit.visible" ref="edit" :model="edit.data" :rules="edit.rules" label-width="150px" style="padding-top: 18px;padding-right: 40px;">
          <el-row>
            <el-col :span="11">
              <hite-form-item label="名称" >
                <hite-input v-model="add.data.label"></hite-input>
              </hite-form-item>
            </el-col>
            <el-col :span="11">
              <hite-form-item label="IP地址">
                <hite-ip v-model="edit.data.ip"></hite-ip>
              </hite-form-item>
            </el-col>
            <el-col :span="22">
              <hite-form-item label="管理网段" label-width="150px" v-if="edit.data.appId != 'default-sampling' && edit.data.appId != 'default-trap'">
                <hite-ip-range v-model="edit.data.ipRange" :multiple="true"></hite-ip-range>
              </hite-form-item>
              <hite-form-item label="描述" label-width="150px">
                <hite-input v-model="edit.data.description" maxlength="255" type="textarea" :rows="3"
                  placeholder="请输入"></hite-input>
              </hite-form-item>
            </el-col>
          </el-row>
        </hite-form>
      </main>
      <span slot="footer" class="dialog-footer">
        <el-button @click="closeEdit">取消</el-button>
        <el-button type="primary" @click="confirmEdit">确定</el-button>
      </span>
    </hite-dialog>
  </div>
</template>

<script src="./index.js">
</script>
