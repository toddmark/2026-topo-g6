<template>
  <div class="container resource-health-settings-container" v-loading="loading">
    <left-right-template :leftWidth="260" height="100%">
      <div class="leftsideBody" slot="leftside">
        <div class="search-wrapper">
          <hite-input placeholder="关键字查询" v-model="filterText" class="search-input">
            <div class="search-suffix" slot="suffix">
              <i class="iconfont" style="width: 14px; height: 14px; opacity: 0.6; filter: alpha(opacity=60);" :style=" $$theme == 'dark'? 'color: #FFFFFF': 'color: #8C8C8C'">&#xe683;</i>
            </div>
          </hite-input>
        </div>
        <div class="left-flexible-wrapper">
          <hite-tree class="filter-tree" :data="treeData" :highlight-current="true" :expand-on-click-node="false" node-key="name" default-expand-all
                     :filter-node-method="(value, data, node) => this.$filterNode(value, data, node, 'label')"
                     @node-click="typeChange" ref="tree">
          </hite-tree>
        </div>
      </div>
      <div class="rightsideCollapseBody" slot="rightside">
        <section class="main-collapse-wrapper">
          <div class="btns-wrapper">
            <hite-button @click="saveSettings" :disabled="!unsave">保存</hite-button>
          </div>
          <section class="main-content">
            <hite-collapse>
              <hite-collapse-item title="参数设置" name="1">
                <main class="right-content">
                  <hite-form :model="settings" label-position="right" ref="settingsForm" label-width="80px" class="content-form">
                    <hite-form-item label="资源范围" prop="isDefault" v-if="!isTopType">
                      <hite-radio-group v-model="settings.customEffect" :options="[{value:false, label:'继承父级定义'},{value:true, label:'自定义'}]" @change="customEffectChange" />
                    </hite-form-item>
                    <hite-form-item v-for="category in categoryList" :key="category.value+settings.customEffect" :label="category.label">
                      <div class="static-table-container" v-if="category.value==='normal'">
                        <div class="normal-setting-container">
                          业务判定：离线未命中，未知未命中，告警和严重综合得分为0，即为正常
                        </div>
                      </div>
                      <div class="static-table-container" v-if="category.value!=='normal'">
                        <div class="table-wrapper">
                          <el-table :ref="category.value" :highlight-current-row="false" fit :stripe="false" border lazy :data="settings.config[category.value]"
                                    header-row-class-name="headerRowClassName"
                                    row-class-name="rowClassName"
                                    cell-class-name="cellClassName"
                                    :class="['static-table-wrapper', { 'no-hover': false }]">
                            <el-table-column :show-overflow-tooltip="false" :sortable="false" prop="'selected'" width="39">
                              <template slot="header">
                                <span class="table-header-title"></span>
                              </template>
                              <template slot-scope="scope">
                                <hite-checkbox v-model="scope.row.selected" @change="scope.row.weight=0" :disabled="!settings.customEffect || scope.row.forced" ></hite-checkbox>
                              </template>
                            </el-table-column>
                            <el-table-column :show-overflow-tooltip="false" :sortable="false" prop="'columnDesc'" min-width="250">
                              <template slot="header">
                                <span class="table-header-title">参数</span>
                              </template>
                              <template slot-scope="scope">
                                {{scope.row.columnDesc}}
                              </template>
                            </el-table-column>
                            <el-table-column :show-overflow-tooltip="false" :sortable="false" prop="'comparison'" min-width="200">
                              <template slot="header">
                                <span class="table-header-title">条件</span>
                              </template>
                              <template slot-scope="scope">
                                <hite-select v-model="scope.row.comparison" :options="comparisonOptions(scope.row)" first :disabled="!settings.customEffect || !scope.row.selected" />
                              </template>
                            </el-table-column>
                            <el-table-column :show-overflow-tooltip="false" :sortable="false" prop="'params'" min-width="250">
                              <template slot="header">
                                <span class="table-header-title">阈值</span><i style="color: #F56C6C; margin-left: 4px;" v-if="settings.customEffect">*</i>
                              </template>
                              <template slot-scope="scope">
                                <hite-form :model="scope.row"
                                           :rules="{params: [{required: true, message: '不能为空', trigger: 'blur'}]}"
                                           label-position="right" :ref="category.value+'_'+scope.$index+'_params'"
                                           class="content-form">
                                  <hite-form-item prop="params">
                                    <hite-col :span="20">
                                      <hite-select v-if="scope.row.type==='ENUM' || (scope.row.options && scope.row.options.length)" v-model="scope.row.params" :options="scope.row.options" :disabled="!settings.customEffect || !scope.row.selected"></hite-select>
                                      <hite-input-number v-else :precision="0" :min="0" :max="scope.row.unit==='%'?100:99999999" v-model="scope.row.params" :disabled="!settings.customEffect || !scope.row.selected" controls-position="right"></hite-input-number>
                                    </hite-col>
                                    <hite-col :span="4" v-if="scope.row.unit" style="padding: 5px 0 0 5px">
                                      <span>{{ scope.row.unit }}</span>
                                    </hite-col>
                                  </hite-form-item>
                                </hite-form>
                              </template>
                            </el-table-column>
                            <el-table-column :show-overflow-tooltip="false" :sortable="false" prop="'value'" min-width="200">
                                <template slot="header">
                                  <span class="table-header-title">权重(%)</span><i style="color: #F56C6C; margin-left: 4px;" v-if="settings.customEffect">*</i>
                                </template>
                                <template slot-scope="scope">
                                  <hite-form :model="scope.row"
                                             :rules="{weight: [{required: true, message: '不能为空', trigger: 'blur'}]}"
                                             label-position="right" :ref="category.value+'_'+scope.$index+'_weight'"
                                             class="content-form">
                                    <hite-form-item prop="weight">
                                      <span v-if="scope.row.forced">绝对判断</span>
                                      <hite-input-number v-else :precision="0" :min="0" :max="100" v-model="scope.row.weight" :disabled="!settings.customEffect || !scope.row.selected" controls-position="right"></hite-input-number>
                                    </hite-form-item>
                                  </hite-form>
                                </template>
                            </el-table-column>
                          </el-table>
                        </div>
                      </div>
                    </hite-form-item>
                  </hite-form>
                </main>
              </hite-collapse-item>
            </hite-collapse>
          </section>
        </section>
      </div>
    </left-right-template>
  </div>
</template>

<script src="./resourceHealthSettings.js">
</script>

<style lang="scss" scoped>
.resource-health-settings-container {
  .right-content{
    padding: 15px 0 10px 30px;
  }

  .normal-setting-container{
    width: 100%;
    height: 80px;
    border: 1px solid var(--header-row-class-name-border-color);
    padding-left: 15px;
    line-height: 80px;
  }

  .hite-form .el-form-item {
    margin-top: 2px;
    margin-bottom: 2px;
  }

  ::v-deep {

    .el-checkbox__input.is-disabled.is-checked .el-checkbox__inner,
    .el-checkbox__input.is-disabled.is-indeterminate .el-checkbox__inner {
      background-color: #F5F5F5;
      border-color: #D9D9D9;

      &::after {
        border-color: #BACBE0;
      }

      &::before {
        background-color: #BACBE0;
        border-color: #BACBE0;
      }
    }

  }

}
</style>
