<template>
  <el-collapse v-model="activeNames" class="form-table">
    <el-collapse-item title="预览" name="overview">
      <hite-static-table
          ref="table"
          :config="tableConfig"
          :value="page"
        >
      </hite-static-table>
    </el-collapse-item>
    <el-collapse-item title="设置" name="setting">
      <div class="setting-wrapper">
        <div class="column-main">
          <el-row>
            <el-form label-width="70px" :model="form" :rules="rules">
            <draggable v-model="columns">
              <transition-group type="transition" :name="'flip-list'" tag="div">
                <el-col :xs="12" :sm="8" :md="6" :lg="5" :xl="4" v-for="(column, index) in form.columns" :key="index" style="margin: 5px 5px;">
                <!-- <el-col :span="3" v-for="(column, index) in columns" :key="index" style="margin: 5px 5px;"> -->
                  <div class="table-col">
                      <el-form-item label="标识" :prop="'columns.'+index+'.name'">
                        <el-input v-model="column.name"></el-input>
                      </el-form-item>
                      <el-form-item label="名称" :prop="'columns.'+index+'.label'">
                        <el-input v-model="column.label"></el-input>
                      </el-form-item>
                      <el-form-item label="宽度" :prop="'columns.'+index+'.width'">
                        <el-slider v-model="column.width" :step="10" :min="10" :max="300"></el-slider>
                      </el-form-item>
                      <el-form-item label="固定宽度" :prop="'columns.'+index+'.widthFixed'">
                        <el-switch v-model="column.widthFixed"></el-switch>
                      </el-form-item>
                      <el-form-item label="可排序" :prop="'columns.'+index+'.sortable'">
                        <el-switch v-model="column.sortable"></el-switch>
                      </el-form-item>
                      <el-form-item label="可搜索" :prop="'columns.'+index+'.search'">
                        <el-switch v-model="column.search"></el-switch>
                      </el-form-item>
                      <el-form-item label="类型" :prop="'columns.'+index+'.type'">
                        <hite-select v-model="column.type" :options="allTypes" @change="v => typeChange(v, column)"></hite-select>
                      </el-form-item>
                      <el-form-item label="参数" :prop="'columns.'+index+'.parameters'" v-if="column.type === 'enum' || column.type === 'router' || column.type === 'eval' || column.type === 'html' || column.type === 'vue'">
                        <template v-if="column.type === 'enum'">
                          <el-radio-group v-model="column.parameters.enumType">
                            <el-radio label="enum">enum</el-radio>
                            <el-radio label="options">options</el-radio>
                          </el-radio-group>
                          <template v-if="column.parameters.enumType === 'enum'">
                            <span class="param-name">enum</span><el-input v-model="column.parameters.enum"></el-input>
                          </template>
                          <template v-else>
                            <div class="a-wrapper">
                              <a
                                @click="createItems(column)"
                                style="margin-left: 12px; color: #39adff"
                              >
                                <svg-icon
                                  icon-class="add"
                                  style="width: 16px; height: 16px"
                                  class-name="add"
                                /><span style="margin-left: 4px">新增</span></a
                              >
                            </div>
                            <el-row v-for="(op, index) in column.parameters.options" :key="index">
                              <el-col :span="12"><span>label</span><el-input v-model="op.label"></el-input></el-col>
                              <el-col :span="12"><span>value</span><el-input v-model="op.value"></el-input></el-col>
                            </el-row>
                          </template>
                        </template>
                        <template v-else-if="column.type === 'router'">
                          <span class="param-name">router.name</span><el-input v-model="column.parameters.router.name"></el-input>
                          <span class="param-name">router.params</span><el-input v-model="column.parameters.router.params"></el-input>
                          <span class="param-name">router.query</span><el-input v-model="column.parameters.router.query"></el-input>
                        </template>
                        <template v-else-if="column.type === 'eval'">
                          <span class="param-name">eval</span><el-input v-model="column.parameters.eval"></el-input>
                        </template>
                        <template v-else-if="column.type === 'html'">
                          <span class="param-name">html</span><el-input type="textarea" :rows="2" v-model="column.parameters.html"></el-input>
                        </template>
                        <template v-else-if="column.type === 'vue'">
                          <span class="param-name">vue</span><el-input type="textarea" :rows="2" v-model="column.parameters.vue"></el-input>
                        </template>
                      </el-form-item>
                      <el-form-item label="描述" :prop="'columns.'+index+'.description'">
                        <el-input v-model="column.description"></el-input>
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
