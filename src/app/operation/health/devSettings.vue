<template>
  <div class="container health-dev-settings-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button @click="saveSettings" :disabled="!unsave">保存</hite-button>
      </div>
      <section class="main-content">
        <hite-collapse>
          <hite-collapse-item title="参数设置" name="1">
            <main class="content">
              <hite-row v-for="category in settings" :key="category.name">
                <hite-form :model="category" :rules="{weight: [{required: category.enable, message: '不能为空', trigger: 'blur'}]}"
                           label-position="right" :ref="category.name" class="content-form">
                  <hite-col :span="1" style="margin-top: 10px">
                    {{ category.label }}
                  </hite-col>
                  <hite-col :span="23">
                    <div class="static-table-container">
                      <el-row>
                        <hite-row class="special-cell">
                          <hite-col :span="6" style="margin: 5px">
                            <hite-form-item label="权重(%)" prop="weight" label-width="70px">
                              <hite-input-number :precision="0" :min="0" :max="100" v-model="category.weight"
                                               controls-position="right" :disabled="!category.enable"></hite-input-number>
                            </hite-form-item>
                          </hite-col>
                        </hite-row>
                      </el-row>
                      <div class="table-wrapper">
                        <el-table :ref="category.name" :highlight-current-row="false" fit
                                  :stripe="false" border lazy :data="category.itemList"
                                  @selection-change="handleEnable(category,$event)"
                                  header-row-class-name="headerRowClassName"
                                  :row-class-name="handleRowClass"
                                  cell-class-name="cellClassName"
                                  :class="['static-table-wrapper', { 'no-hover': false }]">
                          <el-table-column type="selection" fixed="left" label width="50" align="center"
                                           :selectable="()=>true">
                          </el-table-column>
                          <el-table-column :show-overflow-tooltip="true" :sortable="false" prop="'params'"
                                           min-width="200">
                            <template slot="header"><span class="table-header-title">参数</span></template>
                            <template slot-scope="scope">{{ scope.row.params }}</template>
                          </el-table-column>
                          <el-table-column :show-overflow-tooltip="true" :sortable="false" prop="'conditions'" min-width="200">
                            <template slot="header"><span class="table-header-title">条件</span></template>
                            <template slot-scope="scope">
                              <span>{{ scope.row.conditions }}</span>
                            </template>
                          </el-table-column>
                          <el-table-column :show-overflow-tooltip="false" :sortable="false" prop="'value'"
                                           min-width="200">
                            <template slot="header"><span class="table-header-title">阈值</span><i
                              style="color: #F56C6C; margin-left: 4px;" v-if="thresholdRequired(category)">*</i></template>
                            <template slot-scope="scope">
                            <span class="col-template" style="white-space: nowrap">
                              <hite-row v-if="scope.row.editable && scope.row.enable">
                                <hite-form :model="scope.row"
                                           :rules="{value: [{required: true, message: '不能为空', trigger: 'blur'}]}"
                                           label-position="right" :ref="category.name+'_'+scope.row.id+'_value'"
                                           class="content-form">
                                <hite-form-item prop="value">
                                <hite-col :span="19">
                                  <hite-input-number :precision="0" :min="0" v-model="scope.row.value"
                                                   controls-position="right"></hite-input-number>
                                </hite-col>
                                <hite-col :span="5" v-if="scope.row.unit" style="padding: 5px 0 0 5px">
                                  <span>
                                    {{ scope.row.unit }}
                                  </span>
                                </hite-col>
                                </hite-form-item>
                                </hite-form>
                              </hite-row>
                              <span v-if="!scope.row.editable && scope.row.enable">{{scope.row.value}}</span>
                              <span v-if="!scope.row.enable">&nbsp; -</span>
                            </span>
                            </template>
                          </el-table-column>
                          <el-table-column :show-overflow-tooltip="false" :sortable="false" prop="'value'"
                                           min-width="200">
                            <template slot="header"><span class="table-header-title">权重(%)</span><i
                              style="color: #F56C6C; margin-left: 4px;" v-if="category.enable">*</i></template>
                            <template slot-scope="scope">
                              <hite-form :model="scope.row"
                                         :rules="{weight: [{required: true, message: '不能为空', trigger: 'blur'}]}"
                                         label-position="right" :ref="category.name+'_'+scope.row.id+'_weight'"
                                         class="content-form" v-if="scope.row.enable">
                                <hite-form-item prop="weight">
                                  <hite-input-number :precision="0" :min="0" :max="100" v-model="scope.row.weight"
                                                    controls-position="right"></hite-input-number>
                                </hite-form-item>
                              </hite-form>
                              <span v-if="!scope.row.enable">&nbsp; -</span>
                            </template>
                          </el-table-column>
                        </el-table>
                      </div>
                    </div>
                  </hite-col>
                </hite-form>
              </hite-row>
            </main>
          </hite-collapse-item>
        </hite-collapse>
      </section>
    </section>
  </div>
</template>

<script src="./devSettings.js">
</script>

<style lang="scss" scoped>
.health-dev-settings-container {

  .content{
    margin-left: 0;
    margin-right: 0;
  }

  .static-table-container {
    margin-bottom: 10px;

    .special-cell {
      border: 1px solid var(--static-table-wrapper-border-color);
      border-bottom: none;
    }
  }

  .hite-form .el-form-item {
    margin-top: 2px;
    margin-bottom: 2px;
  }

  ::v-deep {
    .not-enabled-item {
      background-color: var(--el-checkbox__input-is-disabled-checkbox__inner-border) !important;
    }

    .cell {
      padding-left: 10px !important;
      padding-right: 10px !important;
    }
  }
}

</style>
