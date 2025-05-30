<template>
  <div class="container analysisItemAdd-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper" v-if="meta == null || meta === ''">
        <hite-button @click="goback">返回</hite-button>
        <hite-button @click="save" permission="monitor:faAnalyzer:add">保存</hite-button>
      </div>
      <section class="main-content">
        <hite-form
          :model="form"
          :rules="rules"
          label-position="right"
          label-width="140px"
          ref="form"
          class="content-form"
        >
          <hite-collapse>
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="名称" prop="label">
                      <hite-input v-model="form.label" placeholder="请输入" maxlength="50"></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="类型" prop="type">
                      <hite-select
                        v-model="form.type"
                        enum="fa_analyzer_type"
                        :disabled="true"
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="分析项" name="2">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="资源类型" prop="resourceClass">
                      <hite-select v-model="form.resourceClass" :options="metaOptions" v-if="meta != null && meta !== ''" @change="resourceClassChange"/>
                      <resource-meta
                        v-model="form.resourceClass"
                        :root="root"
                        @change="resourceClassChange"
                        v-else
                      ></resource-meta>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12" v-if="form.resourceClass != null && form.resourceClass != ''">
                    <hite-form-item label="指标" prop="indicator">
                      <hite-select v-model="form.indicator" :options="indicatorOptions" clearable filterable @change="indicatorChange">
                      </hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <template v-if="form.type === 'INDICATOR'">
                  <hite-row v-if="form.indicator !=null && form.indicator != ''">
                    <hite-form-item class="form-item-indic-anal" label="指标分析" prop="checkedIndicatorItems">
                      <hite-checkbox-group v-model="form.checkedIndicatorItems" @change="indicatorItemsChange" style="white-space:normal;">
                        <hite-checkbox v-for="item in indicatorItemsOptions"
                            :label="item.name" :key="item.name">
                            {{ item.label }}
                        </hite-checkbox>
                      </hite-checkbox-group>
                    </hite-form-item>
                  </hite-row>
                  <hite-row v-for="(item, index) in form.items" :key="item.name">
                    <hite-form-item :label="item.label" :prop="'item#' + item.name" v-if="item.enable">
                      <div>
                        <div class="table-header">
                          <div class="header-item">
                            <label class="item-title">等级</label>
                            <hite-checkbox-group v-model="formItemsObj[item.item].levels" @change="levelsChange($event, item)" style="white-space:normal; height: 32px;">
                              <hite-checkbox v-for="option in levelOptions" class="level-checkbox"
                                  :label="option.value" :key="option.value" :style="{color: option.color}">
                                  {{ option.label }}
                              </hite-checkbox>
                            </hite-checkbox-group>
                          </div>
                          <div class="header-item" v-if="item.dataType !== 'enum'">
                            <label class="item-title">排序</label>
                            <hite-switch
                              v-model="item.desc"
                              @change="orderChange($event, item)"
                              :active-value="true"
                              :inactive-value="false"
                              active-text="倒序"
                              inactive-text="正序">
                            </hite-switch>
                          </div>
                          <div class="header-right">
                            <el-tooltip content="上移">
                              <div class="item-move" :class="{disabled: index === form.items.findIndex(im => im.enable)}" @click="moveUp(item, index)">
                                <i class="iconfont iconfont-move">&#xe670;</i>
                              </div>
                            </el-tooltip>
                            <el-tooltip content="置顶">
                              <div class="item-move" :class="{disabled: index === form.items.findIndex(im => im.enable)}" @click="toTop(item, index)">
                                <i class="iconfont iconfont-move">&#xe66d;</i>
                              </div>
                            </el-tooltip>
                            <el-tooltip content="下移">
                              <div class="item-move" :class="{disabled: index === form.items.findLastIndex(im => im.enable)}" @click="moveDown(item, index)">
                                <i class="iconfont iconfont-move">&#xe672;</i>
                              </div>
                            </el-tooltip>
                            <el-tooltip content="置底">
                              <div class="item-move" :class="{disabled: index === form.items.findLastIndex(im => im.enable)}" @click="toBottom(item, index)">
                                <i class="iconfont iconfont-move">&#xe66e;</i>
                              </div>
                            </el-tooltip>
                          </div>
                        </div>
                        <hite-static-table
                          ref="table"
                          :value="item.levels.filter(level => level.enable)"
                          :config="formItemsObj[item.item].tableConfig"
                        >
                          <template v-slot:row="scope">
                            <span v-if="scope.column.name =='level'" :style="{color: (findLevelOption(scope.row.level) && findLevelOption(scope.row.level).color) || 'var(--basic-font-color)'}">
                              {{ findLevelOption(scope.row.level).label }}
                            </span>
                            <template v-if="scope.column.name === 'comparison'">
                              <hite-select
                                v-if="item.dataType === 'enum'"
                                v-model="scope.row.comparison"
                                :options="enumComparisonOptions"
                              ></hite-select>
                              <hite-select
                                v-else
                                v-model="scope.row.comparison"
                                :options="item.desc? descComparisonOptions: ascComparisonOptions"
                              ></hite-select>
                            </template>
                            <template v-if="scope.column.name === 'params'">
                              <hite-select
                                v-if="item.dataType === 'enum'"
                                v-model="scope.row.params"
                                :enum="item.dict"
                              ></hite-select>
                              <hite-input-number
                                v-else
                                v-model="scope.row.params"
                                controls-position="right"
                              />
                            </template>
                          </template>
                        </hite-static-table>
                      </div>
                    </hite-form-item>
                  </hite-row>
                  <hite-row v-if="form.indicator !=null && form.indicator != '' && form.multiIndicator">
                    <hite-form-item label="筛选条件" prop="multiIndicatorFilters">
                      <hite-filter-panel v-model="indicatorFiltersExpression" :columns="columns" v-if="showfilterPanel" :headerTitles="['参数', '指标项名称', '比较符', '阈值', '关联条件']"></hite-filter-panel>
                    </hite-form-item>
                  </hite-row>
                </template>
              </main>
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section>

  </div>
</template>

<script src="./analysisItemAdd.js">
</script>

<style lang="scss" scoped>
.analysisItemAdd-container {
  .table-header {
    height: 100%;
    display: flex;
    align-items: center;
    height: 33px;
    border: 1px solid var(--static-table-wrapper-border-color);
    border-bottom: 0 none;
    padding: 0 12px;
    line-height: 32px;
    position: relative;
    .header-item {
      height: 100%;
      display: flex;
      align-items: center;
      &:nth-child(n+2) {
        margin-left: 8px;
      }
      .item-title {
        font-weight: 400;
        font-size: 14px;
        line-height: 32px;
        vertical-align: middle;
        color: var(--basic-font-color);
        margin-right: 8px;
      }
      .level-checkbox {
        ::v-deep .el-checkbox__label {
          color: inherit;
        }
      }
    }
    .header-right {
      position: absolute;
      top: 0;
      right: 12px;
      font-size: 0;
      .item-move {
        display: inline-block;
        width: 16px;
        height: 16px;
        text-align: center;
        line-height: 16px;
        vertical-align: middle;
        cursor: pointer;
        &:nth-child(n+2) {
          margin-left: 8px;
        }
        &.disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }
      }
      .iconfont-move {
        color: #39ADFF;
      }
    }
  }
  .form-item-indic-anal {
    width: fit-content;
    ::v-deep {
      .el-form-item__content {
        padding-top: 2px;
      }
    }
  }
}
</style>
