<template>
  <div class="container alarmRuleAdd-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goback">返回</hite-button>
        <hite-button type="primary" @click="save">保存</hite-button>
      </div>
      <section class="main-content">
        <hite-form
          :model="form"
          :rules="rules"
          label-position="right"
          label-width="120px"
          ref="form"
          class="content-form"
        >
          <hite-collapse v-model="activeNames">
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="规则名称" prop="label">
                      <hite-input v-model="form.label" placeholder="请输入"></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="告警等级" prop="level">
                      <el-radio-group v-model="form.level" class="level-radios">
                        <el-radio :label="5"><span class="urgency">紧急</span></el-radio>
                        <el-radio :label="4"><span class="senior">高级</span></el-radio>
                        <el-radio :label="3"><span class="lurgency">普通</span></el-radio>
                        <el-radio :label="2"><span class="general">警告</span></el-radio>
                        <el-radio :label="1"><span class="hint">提示</span></el-radio>
                      </el-radio-group>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="告警类型" prop="type">
                      <hite-select v-model="form.type" enum="monitor_detector_type" placeholder="请选择"></hite-select>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="标记">
                      <hite-select v-model="form.flag" enum="system_flag" disabled></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="延迟次数" prop="alarmDelay">
                      <el-input-number v-model="form.alarmDelay" controls-position="right"></el-input-number>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="恢复次数" prop="recoverDelay">
                      <el-input-number v-model="form.recoverDelay" controls-position="right"></el-input-number>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <!-- <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="告警频率" prop="interval">
                      <hite-select v-model="form.interval" enum="monitor_detector_interval" :ignore="[0]"></hite-select>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="状态频率" prop="catInterval">
                      <hite-select v-model="form.catInterval" enum="monitor_detector_interval"></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row> -->
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="人工恢复" prop="manualRecover">
                      <hite-checkbox v-model="form.manualRecover"></hite-checkbox>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col>
                    <hite-form-item label="描述" prop="description">
                      <hite-input v-model="form.description" type="textarea" placeholder="请输入"></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="告警信息" name="2">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="指标" prop="indicator">
                      <hite-mul-clear-input :items="form.indicator" paramKey="id" paramLabel="label" @closeItem="closeIndicator" placeholder="请选择">
                        <div class="append-icon" @click="dialogIndicatorVisible=true">
                          <svg-icon
                            icon-class="select"
                            style="width: 16px; height: 16px;"
                            class-name="icon-search"
                          />
                        </div>
                      </hite-mul-clear-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-form-item label="属性条件" prop="expressions" v-if="form.indicator !=null && form.indicator != ''">
                    <hite-filter-panel v-model="form.expressions" :columns="columns" v-if="showfilterPanel" :headerTitles="['参数', '指标项名称', '比较符', '阈值', '关联条件']"></hite-filter-panel>
                  </hite-form-item>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="恢复信息" name="3">
              <main class="content">
                <hite-form-item label="恢复信息">
                  <hite-radio-group v-model="form.customRecover">
                    <el-radio :label="false">不满足告警条件</el-radio>
                    <el-radio :label="true">自定义</el-radio>
                  </hite-radio-group>
                </hite-form-item>
                <hite-form-item label="属性条件" prop="recoverExpressions" v-if="form.customRecover && form.indicator !=null && form.indicator != ''">
                  <hite-filter-panel v-model="form.recoverExpressions" :columns="columns" v-if="showfilterPanel" :headerTitles="['参数', '指标项名称', '比较符', '阈值', '关联条件']"></hite-filter-panel>
                </hite-form-item>
              </main>
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section>
    <hite-dialog title="指标" :visible.sync="dialogIndicatorVisible" width="1275px" height="80%" append-to-body destroy-on-close>
      <div class="dialog-wrapper">
        <div class="account-table">
          <hite-main-table ref="indicatorTable" v-model="indicatorTableConfig" :page="indicatorPage" @load="getIndicatorList">
            <template v-slot:row="scope">
              <span v-if="scope.column.name == 'resourceClass'">
                {{ resourceList[scope.row.resourceClass]? resourceList[scope.row.resourceClass].label: scope.row.resourceClass }}
              </span>
              <a @click="$router.push({name: 'metricsDetail', query:{ selectClass: config.selectClass } , params:{id: scope.row.id}})" style="color:#18AFFF" v-if="scope.column.name == 'label'">{{ scope.row.label }}</a>
            </template>
          </hite-main-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogIndicatorVisible = false">取消</hite-button>
        <hite-button type="primary" @click="confirmIndicator">确定</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./alarmRuleAdd.js">
</script>

<style lang="scss" scoped>
.alarmRuleAdd-container {
  .a-wrapper {
    line-height: 36px;
  }

  .dialog-wrapper {
    height: 100%;
    display: flex;
    flex-direction: column;
  }

  .level-radios {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    ::v-deep {
      .el-radio {
        margin-right: 0;
      }
      .el-radio__label {
        padding-left: 5px;
      }
    }
  }

  .urgency, .senior, .lurgency, .general, .hint {
    display: inline-block;
    padding: 0 16px;
    height: 24px;
    line-height: 24px;
    border-radius: 4px 4px 4px 4px;
    font-size: 14px;
    font-weight: 400;
  }
  .urgency {
    background: #F84040;
    color: #FFFFFF;
  }
  .senior {
    background: #AC2DE9;
    color: #FFFFFF;
  }
  .lurgency {
    background: #F88240;
    color: #FFFFFF;
  }
  .general {
    background: #F2EB40;
    color: #90793D;
  }
  .hint {
    background: #44B2FF;
    color: #FFFFFF;
  }
}
</style>