<template>
  <div class="container alarmRule-container">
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
                    <hite-form-item label="规则名称" prop="name">
                      <hite-input v-model="form.name" placeholder="请输入"></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="告警等级" prop="level">
                      <el-radio-group v-model="form.level">
                        <el-radio :label="5"><span class="urgency">紧急</span></el-radio>
                        <el-radio :label="4"><span class="senior">高级</span></el-radio>
                        <el-radio :label="3"><span class="lurgency">较急</span></el-radio>
                        <el-radio :label="2"><span class="general">一般</span></el-radio>
                        <el-radio :label="1"><span class="hint">提示</span></el-radio>
                      </el-radio-group>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="告警类型" prop="type">
                      <hite-select v-model="form.type" enum="monitor_indicator_type" placeholder="请选择"></hite-select>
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
                    <hite-form-item label="延迟次数" prop="label">
                      <el-input-number v-model="form.label" controls-position="right"></el-input-number>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="告警频率" prop="label">
                      <hite-select v-model="form.flag" enum="system_flag"></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="恢复次数" prop="label">
                      <el-input-number v-model="form.label" controls-position="right"></el-input-number>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="状态频率" prop="label">
                      <hite-select v-model="form.flag" enum="system_flag"></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="人工恢复" prop="label">
                      <hite-checkbox v-model="form.recover"></hite-checkbox>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="监控模板" prop="programDataId">
                      <hite-mul-clear-input :items="form.programData" paramKey="id" paramLabel="label" @closeItem="closeProgram" placeholder="请选择">
                        <svg-icon
                          icon-class="select"
                          style="width: 16px; height: 16px"
                          class-name="icon-search"
                          @click="dialogProgramVisible=true"
                        />
                      </hite-mul-clear-input>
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
                <hite-form-item label="指标" prop="metricsDataId">
                  <hite-mul-clear-input :items="form.metricsData" paramKey="id" paramLabel="label" @closeItem="closeMetrics" placeholder="请选择">
                    <svg-icon
                      icon-class="select"
                      style="width: 16px; height: 16px"
                      class-name="icon-search"
                      @click="dialogMetricsVisible=true"
                    />
                  </hite-mul-clear-input>
                </hite-form-item>
                <hite-form-item label="属性条件" prop="items">
                  <div style="border: 1px solid #20242f">
                    <div class="a-wrapper">
                      <a
                        @click="createItems"
                        style="margin-left: 12px; color: #39adff"
                      >
                        <svg-icon
                          icon-class="add"
                          style="width: 16px; height: 16px"
                          class-name="add"
                        /><span style="margin-left: 4px">新增</span></a
                      >
                    </div>

                    <hite-static-table
                      ref="table"
                      :value="form.items"
                      :config="tableConfig"
                    >
                      <template v-slot:row="scope">
                        <hite-select
                          v-if="scope.column.name === 'dataType'"
                          v-model="scope.row.dataType"
                          :options="data_type_options"
                        ></hite-select>
                        <hite-select
                          v-if="scope.column.name === 'isCounter'"
                          v-model="scope.row.isCounter"
                          :options="is_counter_options"
                        ></hite-select>
                        <hite-checkbox v-if="scope.column.name =='isKey'" v-model="scope.row.isKey"></hite-checkbox>
                        <hite-checkbox v-if="scope.column.name =='isConfig'" v-model="scope.row.isConfig"></hite-checkbox>
                        <hite-checkbox v-if="scope.column.name =='isPerformance'" v-model="scope.row.isPerformance"></hite-checkbox>
                      </template>
                    </hite-static-table>
                  </div>
                </hite-form-item>
                <hite-form-item label="告警表达式" prop="label">
                  <hite-input v-model="form.label" type="number" readonly></hite-input>
                </hite-form-item>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="恢复信息" name="3">
              <main class="content">
                <hite-form-item label="恢复信息">
                  <hite-radio-group v-model="form.recoverType">
                    <el-radio :label="0">不满足告警条件</el-radio>
                    <el-radio :label="1">自定义</el-radio>
                  </hite-radio-group>
                </hite-form-item>
                <template v-if="form.recoverType == 1">
                  <hite-form-item label="指标" prop="metricsDataId">
                    <hite-mul-clear-input :items="form.metricsData" paramKey="id" paramLabel="label" @closeItem="closeMetrics" placeholder="请选择">
                      <svg-icon
                        icon-class="select"
                        style="width: 16px; height: 16px"
                        class-name="icon-search"
                        @click="dialogMetricsVisible=true"
                      />
                    </hite-mul-clear-input>
                  </hite-form-item>
                  <hite-form-item label="属性条件" prop="items">
                    <div style="border: 1px solid #20242f">
                      <div class="a-wrapper">
                        <a
                          @click="createItems"
                          style="margin-left: 12px; color: #39adff"
                        >
                          <svg-icon
                            icon-class="add"
                            style="width: 16px; height: 16px"
                            class-name="add"
                          /><span style="margin-left: 4px">新增</span></a
                        >
                      </div>
  
                      <hite-static-table
                        ref="table"
                        :value="form.items"
                        :config="tableConfig"
                      >
                        <template v-slot:row="scope">
                          <hite-select
                            v-if="scope.column.name === 'dataType'"
                            v-model="scope.row.dataType"
                            :options="data_type_options"
                          ></hite-select>
                          <hite-select
                            v-if="scope.column.name === 'isCounter'"
                            v-model="scope.row.isCounter"
                            :options="is_counter_options"
                          ></hite-select>
                          <hite-checkbox v-if="scope.column.name =='isKey'" v-model="scope.row.isKey"></hite-checkbox>
                          <hite-checkbox v-if="scope.column.name =='isConfig'" v-model="scope.row.isConfig"></hite-checkbox>
                          <hite-checkbox v-if="scope.column.name =='isPerformance'" v-model="scope.row.isPerformance"></hite-checkbox>
                        </template>
                      </hite-static-table>
                    </div>
                  </hite-form-item>
                  <hite-form-item label="恢复表达式" prop="label">
                    <hite-input v-model="form.label" type="number" readonly></hite-input>
                  </hite-form-item>
                </template>
              </main>
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section>
    <hite-dialog title="程序" :visible.sync="dialogProgramVisible" width="1275px" height="80%" append-to-body destroy-on-close>
      <div class="dialog-wrapper">
        <div class="account-table">
          <hite-main-table ref="table" v-model="programTableConfig" :page="programPage" @load="getProgramList">
          </hite-main-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogProgramVisible = false">取消</hite-button>
        <hite-button type="primary" @click="confirmProgram">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="指标" :visible.sync="dialogMetricsVisible" width="1275px" height="80%" append-to-body destroy-on-close>
      <div class="dialog-wrapper">
        <div class="account-table">
          <hite-main-table ref="metricsTable" v-model="metricsTableConfig" :page="metricsPage" @load="getMetricsList">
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
        <hite-button @click="dialogMetricsVisible = false">取消</hite-button>
        <hite-button type="primary" @click="confirmMetrics">确定</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./alarmRuleAdd.js">
</script>

<style lang="scss" scoped>
.alarmRule-container {
  .a-wrapper {
    line-height: 36px;
  }

  .dialog-wrapper {
    height: 100%;
    display: flex;
    flex-direction: column;
  }

  ::v-deep .el-radio__label {
    padding-left: 8px;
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