<template>
  <hite-collapse :value="['overview', 'setting']" class="form-table">
    <hite-collapse-item title="预览" name="overview">
      <hite-static-table ref="table" :config="tableConfig" :value="page" v-if="showTable">
      </hite-static-table>
    </hite-collapse-item>
    <hite-collapse-item title="设置" name="setting">
      <div class="setting-wrapper">
        <div class="column-main">
          <el-form label-width="60px" :model="form" :rules="rules" style="display: flex; justify-content: left;">
            <draggable v-model="form.tableConfig.columns" filter=".column-btn" class="col-draggable">
              <template v-if="form.tableConfig.columns && form.tableConfig.columns.length > 0">
                <div class="table-col" v-for="(column, index) in form.tableConfig.columns" :class="{active: clickIndex===index}" :key="index" @click="clickIndex=index">
                  <div class="del-icon" @click="delColumn(index)">
                    <svg-icon
                      icon-class="delete"
                      class-name="delete"
                      style="width: 16px; height: 16px;"
                    />
                  </div>
                  <el-row>
                    <el-form-item label="标识" :prop="'tableConfig.columns.'+index+'.name'">
                      <el-input v-model="column.name"></el-input>
                    </el-form-item>
                  </el-row>
                  <el-row>
                    <el-form-item label="名称" :prop="'tableConfig.columns.'+index+'.label'">
                      <el-input v-model="column.label"></el-input>
                    </el-form-item>
                  </el-row>
                  <el-row>
                    <el-col :span="16">
                      <el-form-item label="宽度" :prop="'tableConfig.columns.'+index+'.width'">
                        <el-slider v-model="column.width" :step="10" :min="10" :max="300"></el-slider>
                      </el-form-item>
                    </el-col>
                    <el-col :span="8">
                      <el-form-item label="固定" :prop="'tableConfig.columns.'+index+'.widthFixed'">
                        <el-checkbox v-model="column.widthFixed"></el-checkbox>
                      </el-form-item>
                    </el-col>
                  </el-row>
                  <el-row>
                    <el-col :span="12">
                      <el-form-item label="可排序" :prop="'tableConfig.columns.'+index+'.sortable'">
                        <hite-switch v-model="column.sortable"></hite-switch>
                      </el-form-item>
                    </el-col>
                    <el-col :span="12">
                      <el-form-item label="可搜索" :prop="'tableConfig.columns.'+index+'.search'">
                        <hite-switch v-model="column.search"></hite-switch>
                      </el-form-item>
                    </el-col>
                  </el-row>
                  <el-row>
                    <el-form-item label="类型" :prop="'tableConfig.columns.'+index+'.type'">
                      <div class="column-type">
                        <hite-select v-model="column.type" :options="allTypes" @change="v => typeChange(v, column)">
                        </hite-select>
                        <div class="column-type-edit" @click="openTypeDialog(column, column.parameters)" v-if="column.type === 'eval' || column.type === 'html' || column.type === 'vue'">
                          <svg-icon
                            icon-class="edit"
                            style="width: 16px; height: 16px"
                            class-name="edit"
                          />
                        </div>
                      </div>
                    </el-form-item>
                  </el-row>
                  <el-row>
                    <el-form-item label="字典" :prop="'tableConfig.columns.'+index+'.parameters'" v-if="column.type === 'enum'">
                      <enum-select v-model="column.parameters.enum" placeholder="请选择"></enum-select>
                    </el-form-item>
                  </el-row>
                  <el-row>
                    <el-form-item label="路由标识" :prop="'tableConfig.columns.'+index+'.parameters.router.name'" v-if="column.type === 'router'">
                      <el-input v-model="column.parameters.router.name"></el-input>
                    </el-form-item>
                  </el-row>
                  <el-row>
                    <el-form-item label="路由参数" :prop="'tableConfig.columns.'+index+'.parameters.router.params'" v-if="column.type === 'router'">
                      <el-input v-model="column.parameters.router.params"></el-input>
                    </el-form-item>
                  </el-row>
                  <el-row>
                    <el-form-item label="eval" :prop="'tableConfig.columns.'+index+'.parameters.eval'" v-if="column.type === 'eval'">
                      <el-input type="textarea" :rows="3" :value="column.parameters.eval" readonly resize="none" class="params-text"></el-input>
                    </el-form-item>
                  </el-row>
                  <el-row>
                    <el-form-item label="html" :prop="'tableConfig.columns.'+index+'.parameters.html'" v-if="column.type === 'html'">
                      <el-input type="textarea" :rows="3" v-model="column.parameters.html" readonly resize="none" class="params-text"></el-input>
                    </el-form-item>
                  </el-row>
                  <el-row>
                    <el-form-item label="vue" :prop="'tableConfig.columns.'+index+'.parameters.vue'" v-if="column.type === 'vue'">
                      <el-input type="textarea" :rows="3" v-model="column.parameters.vue" readonly resize="none" class="params-text"></el-input>
                    </el-form-item>
                  </el-row>
                  <el-row>
                    <el-form-item label="单位" v-if="column.type === 'perf' || column.type === 'text'">
                      <el-input v-model="column.parameters.unit"></el-input>
                    </el-form-item>
                  </el-row>
                  <el-row>
                    <el-form-item label="进度条" v-if="column.type === 'perf'">
                      <hite-switch v-model="column.parameters.progress"></hite-switch>
                    </el-form-item>
                  </el-row>
                </div>
              </template>
              <div class="empty-col" v-else>
                <p>点击右侧 添加列配置</p>
              </div>
              <div class="column-btn" >
                <div class="add-div" @click="addColumn">
                  <i class="row-icon el-icon-plus"></i>
                </div>
              </div>
            </draggable>
          </el-form>
        </div>
      </div>
      <hite-dialog :title="currColumn.type === 'eval'? 'eval': currColumn.type === 'html'? 'html': 'vue'" :visible.sync="dialogTextVisible" width="1275px" height="80%" @close="closeText">
        <editor v-model="currText" @init="editorInit" lang="currColumn.type === 'eval'? 'javascript': currColumn.type === 'html'? 'html': 'xml'" theme="chrome" min-width="500" height="300"
          :options="{ enableBasicAutocompletion: true, enableSnippets: true, enableLiveAutocompletion: true, tabSize: 2 }">
        </editor>
        <div slot="footer" class="dialog-footer">
          <hite-button type="default" @click="closeText">取消</hite-button>
          <hite-button @click="confirmText">确定</hite-button>
        </div>
      </hite-dialog>
    </hite-collapse-item>
  </hite-collapse>
</template>

<script src="./table.js"></script>
<style lang="scss" scoped>
.form-table {
  .setting-wrapper {
    .column-main {
      padding: 16px;
      .table-col {
        // float: left;
        display: inline-block;
        width: 310px;
        height: 320px;
        padding: 16px 16px 0 10px;
        margin: 5px 5px;
        vertical-align: middle;
        background: var(--dashboard-action-box-bg);
        border-radius: 4px 4px 4px 4px;
        opacity: 1;
        border: 1px solid #495778;
        position: relative;
        &.active {
          box-shadow: 0px 0px 10px 0px rgba(0,0,0,0.25);
          border: 1px solid #147BF4;
        }
        .del-icon {
          position: absolute;
          top: 2px;
          right: 2px;
          z-index: 999;
          display: none;
          width: 24px;
          height: 24px;
          background: var(--header-row-class-name-bg);
          border-radius: 2px 2px 2px 2px;
          text-align: center;

        }
        &:hover {
          .del-icon {
            display: block;
          }
        }
        .el-form-item {
          margin-bottom: 8px;
        }
        .params-text {
          ::v-deep .el-textarea__inner {
            height: 80px;
            font-size: 14px;
            line-height: 22px;
            color: rgba(255, 255, 255, 0.8);
            word-break: break-all;
            text-align: left;
          }
        }
        ::v-deep .el-slider .el-slider__runway {
          margin: 13px 0;
        }
      }
      .empty-col {
        display: inline-block;
        width: 310px;
        height: 320px;
        vertical-align: middle;
        background: #313541;
        border-radius: 4px 4px 4px 4px;
        border: 1px solid #495778;
        text-align: center;
        p {
          font-size: 14px;
          font-weight: 400;
          color: #FFFFFF;
          line-height: 292px;
        }
      }
      .column-type {
        display: flex;
        justify-content:flex-start;
        align-items: center;
        .column-type-edit {
          padding: 5px;
          margin-left: 5px;
          line-height: 22px;
        }
      }
    }
    .column-btn {
      display: inline-block;
      width: 32px;
      height: 320px;
      vertical-align: middle;
      background: rgba(20,123,244,0.16);
      border-radius: 4px 4px 4px 4px;
      border: 1px solid #147BF4;
      .add-div {
        height: 100%;
        border-radius: 4px 4px 4px 4px;
        border: 1px solid #aaa;
        display: flex;
        justify-content: center;
        align-items: center;
        cursor: pointer;
        .row-icon {
          font-size: 20px;
          color: #2F8FFF;
        }
      }
    }
  }
}
</style>
