<template>
  <div class="container">
    <left-right-template :leftWidth="160" height="100%">
      <div class="leftsideBody" slot="leftside">
        <div class="left-flexible-wrapper">
          <ul class="hite-ul">
            <template v-for="(item, index) in types">
              <li :key="index" :class="type == item.value ? 'usual-li active' : 'usual-li'" @click="() => typeClick(item.value)">{{item.label}}</li>
            </template>
          </ul>
        </div>
      </div>
      <div class="rightsideBody" slot="rightside">
        <section class="right-flexible-wrapper">
          <div class="form-wrapper">
        <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="loadPage">
          <template #headers>
            <hite-button type="primary" @click="openAdd">新增</hite-button>
          </template>
          <template v-slot:row="scope">
            <a @click="openView(scope.row.id)" style="color:#18AFFF" v-if="scope.column.name == 'name'">{{ scope.row.name }}</a>
            <a @click="openView(scope.row.id)" style="color:#18AFFF" v-if="scope.column.name == 'label'">{{ scope.row.label }}</a>
          </template>
        </hite-main-table>
          </div>
        </section>
      </div>
    </left-right-template>
    <hite-dialog title="新增" :visible.sync="add.visible" width="900px" height="80%" :close-on-press-escape="false"
      :close-on-click-modal="false" destroy-on-close :show-close="false">
      <div class="dialog-content">
        <hite-form label-width="120px" style="padding-top:20px">
          <hite-row :span="24" style="padding-right: 50px">
            <hite-col :span="12">
              <hite-form-item label="标识">
                <hite-input v-model="add.data.name"></hite-input>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item label="名称">
                <hite-input v-model="add.data.label"></hite-input>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item label="资源类型">
                <resource-meta v-model="add.data.metaClass"></resource-meta>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item label="类型">
                <hite-radio-group v-model="add.data.type" :options="types" :disabled="true"></hite-radio-group>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12" v-if="add.data.type == 1">
              <hite-form-item label="最小值">
                <el-input-number v-model="add.data.rangeMin" controls-position="right"></el-input-number>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12" v-if="add.data.type == 1">
              <hite-form-item label="最大值">
                <el-input-number v-model="add.data.rangeMax" controls-position="right"></el-input-number>
              </hite-form-item>
            </hite-col>
          </hite-row>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="closeAdd">取消</hite-button>
        <hite-button type="primary" @click="confirmAdd">确认</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="查看" :visible.sync="view.visible" width="900px" height="80%" :close-on-press-escape="false"
      :close-on-click-modal="false" destroy-on-close :show-close="false">
      <div class="dialog-content">
        <hite-form label-width="120px" style="padding-top:20px">
          <hite-row :span="24" style="padding-right: 50px">
            <hite-col :span="12">
              <hite-form-item label="标识">
                <hite-input v-model="view.data.name" :disabled="true"></hite-input>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item label="名称">
                <hite-input v-model="view.data.label" :disabled="true"></hite-input>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item label="资源类型">
                <resource-meta v-model="view.data.metaClass" :disabled="true"></resource-meta>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item label="类型">
                <hite-radio-group v-model="view.data.type" :options="types" :disabled="true"></hite-radio-group>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12" v-if="view.data.type == 1">
              <hite-form-item label="最小值">
                <el-input-number v-model="view.data.rangeMin" controls-position="right" :disabled="true"></el-input-number>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12" v-if="view.data.type == 1">
              <hite-form-item label="最大值">
                <el-input-number v-model="view.data.rangeMax" controls-position="right" :disabled="true"></el-input-number>
              </hite-form-item>
            </hite-col>
          </hite-row>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="primary" @click="closeView">关闭</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./indicator.js">
</script>
