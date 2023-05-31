<template>
  <el-collapse v-model="activeNames" class="form-table">
    <el-collapse-item title="预览" name="overview">
      <hite-static-table
          ref="table"
          :config="tableConfig"
          :value="page"
          v-if="showTable"
        >
      </hite-static-table>
    </el-collapse-item>
    <el-collapse-item title="设置" name="setting">
      <div class="setting-wrapper">
        <div class="column-main">
          <el-row>
            <el-form label-width="70px" :model="form" :rules="rules">
              <draggable v-model="form.columns">
                <transition-group type="transition" :name="'flip-list'" tag="div">
                  <el-col :xs="12" :sm="8" :md="6" :lg="5" :xl="4" v-for="(column, index) in form.columns" :key="index" style="margin: 5px 5px;">
                    <div class="table-col">
                      <el-form-item label="标识" :prop="'columns.'+index+'.name'">
                        <el-input v-model="column.name"></el-input>
                      </el-form-item>
                      <el-form-item label="名称" :prop="'columns.'+index+'.label'">
                        <el-input v-model="column.label"></el-input>
                      </el-form-item>
                      <el-row>
                        <el-col :span="16">
                          <el-form-item label="宽度" :prop="'columns.'+index+'.width'">
                            <el-slider v-model="column.width" :step="10" :min="10" :max="300"></el-slider>
                          </el-form-item>
                        </el-col>
                        <el-col :span="8">
                          <el-form-item label="固定" :prop="'columns.'+index+'.widthFixed'">
                            <el-checkbox v-model="column.widthFixed"></el-checkbox>
                          </el-form-item>
                        </el-col>
                      </el-row>
                      <el-row>
                        <el-col :span="12">
                          <el-form-item label="可排序" :prop="'columns.'+index+'.sortable'">
                            <el-switch v-model="column.sortable"></el-switch>
                          </el-form-item>
                        </el-col>
                        <el-col :span="12">
                          <el-form-item label="可搜索" :prop="'columns.'+index+'.search'">
                            <el-switch v-model="column.search"></el-switch>
                          </el-form-item>
                        </el-col>
                      </el-row>
                      <el-form-item label="类型" :prop="'columns.'+index+'.type'">
                        <div class="column-type">
                          <hite-select v-model="column.type" :options="allTypes" @change="v => typeChange(v, column)">
                          </hite-select>
                          <div class="column-type-edit" @click="openTypeDialog(column, column.parameters)" v-if="column.type === 'eval' || column.type === 'html' || column.type === 'vue'">
                            <svg-icon
                              icon-class="account-edit"
                              style="width: 16px; height: 16px"
                              class-name="edit"
                            />
                          </div>
                        </div>
                      </el-form-item>
                      <el-form-item label="字典标识" :prop="'columns.'+index+'.parameters'" v-if="column.type === 'enum'">
                        <el-input v-model="column.parameters.enum"></el-input>
                      </el-form-item>
                      <el-form-item label="路由标识" :prop="'columns.'+index+'.parameters.router.name'" v-if="column.type === 'router'">
                        <el-input v-model="column.parameters.router.name"></el-input>
                      </el-form-item>
                      <el-form-item label="路由参数" :prop="'columns.'+index+'.parameters.router.params'" v-if="column.type === 'router'">
                        <el-input v-model="column.parameters.router.params"></el-input>
                      </el-form-item>
                      <el-form-item label="eval" :prop="'columns.'+index+'.parameters'" v-if="column.type === 'eval'">
                        <el-input type="textarea" :rows="3" :value="column.parameters.eval" readonly resize="none"></el-input>
                      </el-form-item>
                      <el-form-item label="html" :prop="'columns.'+index+'.parameters'" v-if="column.type === 'html'">
                        <el-input type="textarea" :rows="3" v-model="column.parameters.html" readonly resize="none"></el-input>
                      </el-form-item>
                      <el-form-item label="vue" :prop="'columns.'+index+'.parameters'" v-if="column.type === 'vue'">
                        <el-input type="textarea" :rows="3" v-model="column.parameters.vue" readonly resize="none"></el-input>
                      </el-form-item>
                    </div>
                  </el-col>
                </transition-group>
              </draggable>
            </el-form>
          </el-row>
        </div>
        <div class="column-btn" >
          <div class="add-div" @click="addColumn">
            <i class="row-icon el-icon-plus"></i>
          </div>
        </div>
      </div>
      <hite-dialog :title="currColumn.type === 'eval'? 'eval': currColumn.type === 'html'? 'html': 'vue'" :visible.sync="dialogTextVisible" width="1275px" height="80%" append-to-body destroy-on-close @close="closeText">
        <editor v-model="currText" @init="editorInit" lang="currColumn.type === 'eval'? 'javascript': currColumn.type === 'html'? 'html': 'xml'" theme="chrome" min-width="500" height="300"
          :options="{ enableBasicAutocompletion: true, enableSnippets: true, enableLiveAutocompletion: true, tabSize: 2 }">
        </editor>
        <div slot="footer" class="dialog-footer">
          <hite-button @click="closeText">取消</hite-button>
          <hite-button type="primary" @click="confirmText">确定</hite-button>
        </div>
      </hite-dialog>
    </el-collapse-item>
  </el-collapse>
</template>

<script src="./columnConfig.js"></script>
<style lang="scss" scoped>
.form-table {
  .setting-wrapper {
    padding: 5px 8px;
    display: flex;
    align-items: auto;
    .column-main {
      flex: 1;
      .table-col {
        border: 1px solid #ccc;
        padding: 8px;
      }
      .column-type {
        display: flex;
        justify-content:flex-start;
        align-items: center;
        .column-type-edit {
          padding: 5px;
          margin-left: 5px;
        }
      }
    }
    .column-btn {
      width: 40px;
      .add-div {
        height: 100%;
        border: 1px solid #aaa;
        display: flex;
        justify-content: center;
        align-items: center;
        cursor: pointer;
        .row-icon {
          font-size: 20px;
        }
      }
    }
    .a-wrapper {
      line-height: 36px;
    }
  }
}
</style>
