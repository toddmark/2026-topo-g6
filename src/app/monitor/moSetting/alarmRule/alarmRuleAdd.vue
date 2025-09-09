<template>
  <div class="container alarmRuleAdd-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button @click="goback">返回</hite-button>
        <hite-button @click="save">保存</hite-button>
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
          <hite-collapse>
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="告警规则" prop="label">
                      <hite-input v-model="form.label" placeholder="请输入" maxlength="50" ></hite-input>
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
                    <hite-form-item label="告警等级" prop="level">
                      <alarm-input  v-model="form.level" />
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="告警类型" prop="type">
                      <hite-select v-model="form.type" enum="monitor_detector_type" placeholder="请选择" disabled></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="告警延迟">
                      <!-- <el-input-number v-model="form.alarmDelay" :min="0" controls-position="right"></el-input-number> -->
                      <hite-select v-model="form.alarmDelay" :options="delayOptions"></hite-select>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="恢复延迟" prop="recoverDelay">
                      <!-- <el-input-number v-model="form.recoverDelay" :min="0" controls-position="right"></el-input-number> -->
                      <hite-select v-model="form.recoverDelay" :options="delayOptions"></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="监控规则" prop="templates">
                      <hite-select v-model="form.templates" :options="templateOptions" multiple></hite-select>
                    </hite-form-item>
                  </hite-col>
                  <!-- <hite-col :span="12">
                    <hite-form-item label="人工恢复" prop="manualRecover">
                      <hite-checkbox v-model="form.manualRecover"></hite-checkbox>
                    </hite-form-item>
                  </hite-col> -->
                  <hite-col :span="12">
                    <hite-form-item label="规则状态">
                      <hite-switch v-model="form.enable"
                        active-text="启用"
                        inactive-text="停用">
                      </hite-switch>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="告警名称">
                      <hite-input v-model="form.messageFormat" />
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
                <hite-row>
                  <hite-col :span="24">
                    <hite-form-item label="">
                      <hite-tip>通配符：${告警规则}、${告警等级}、${告警类型}、${当前值}、${告警时间}、${实例}、${IP}、${资源名称}</hite-tip>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="告警信息" name="2">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="指标名称" prop="indicator">
                      <hite-reference
                        :items="form.indicator"
                        paramKey="id"
                        paramLabel="label"
                        @clickItem="clickIndicator"
                        @closeItem="closeIndicator"
                        placeholder="请选择"
                      >
                        <div class="append-icon" @click="openIndicatorDialog">
                          <i
                            class="iconfont"
                            style="font-size: 16px; color: #39adff"
                            >&#xe693;</i
                          >
                        </div>
                      </hite-reference>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row v-if="form.indicator !=null && form.indicator != ''">
                  <hite-form-item label="参数设置" prop="expressions">
                    <hite-filter-panel
                      v-if="showfilterPanel"
                      v-model="form.expressions"
                      :columns="columns"
                      :indicatorType="indicatorType"
                      :headerTitles="[
                        '参数',
                        '指标项名称',
                        '比较符',
                        '阈值',
                        '关联条件',
                      ]"
                      :headerTitlesMap="{ unit: '单位' }"
                      :resourceClass="form.resourceClass"
                      use-params-select
                    ></hite-filter-panel>
                  </hite-form-item>
                </hite-row>
                <hite-row v-if="form.indicator !=null && form.indicator != '' && form.resourceClass != 'Link' && form.resourceClass != 'PhysicalLink'">
                  <hite-col :span="12">
                    <hite-form-item label="参考指标" prop="snapshotIndicator">
                      <hite-reference
                        :items="form.snapshotIndicator"
                        paramKey="id"
                        paramLabel="label"
                        @clickItem="clickIndicator"
                        @closeItem="closeSnapshotIndicator"
                        placeholder="请选择"
                      >
                        <div
                          class="append-icon"
                          @click="openSnapshotIndicatorDialog"
                        >
                          <i
                            class="iconfont"
                            style="font-size: 16px; color: #39adff"
                            >&#xe693;</i
                          >
                        </div>
                      </hite-reference>
                    </hite-form-item>
                  </hite-col>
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
                <hite-form-item label="参数设置" prop="recoverExpressions" v-if="form.customRecover && form.indicator !=null && form.indicator != ''">
                  <hite-filter-panel
                    v-model="form.recoverExpressions"
                    :columns="columns"
                    :indicatorType="indicatorType"
                    v-if="showfilterPanel"
                    :headerTitles="['参数', '指标项名称', '比较符', '阈值', '关联条件']"
                    :headerTitlesMap="{ unit: '单位' }"
                    :resourceClass="form.resourceClass"
                    use-params-select
                  ></hite-filter-panel>
                </hite-form-item>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="故障分析" name="4">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="故障分析器" prop="faPkg">
                      <hite-reference
                        :items="form.faPkg"
                        paramKey="id"
                        paramLabel="label"
                        @clickItem="clickFaPkg"
                        @closeItem="closeFaPkg"
                        placeholder="请选择"
                      >
                        <div class="append-icon" @click="openFaPkgDialog">
                          <i
                            class="iconfont"
                            style="font-size: 16px; color: #39adff"
                            >&#xe693;</i
                          >
                        </div>
                      </hite-reference>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="通知方式" name="5">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="通知方式名称" prop="noticeMethodId" key="noticeMethodId">
                      <hite-select
                        v-model="form.noticeMethodId"
                        :options="noticeMethodOptions"
                        placeholder="请选择"
                        clearable
                        filterable
                        default-first-option
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>
                  <hite-col v-if="isVideoInspect" :span="12">
                    <hite-form-item label="告警驱动">
                      <hite-select
                        v-model="form.alarmEvent"
                        enum="perf_video_alarm_event"
                        placeholder="请选择"
                        is-null-on-empty
                        clearable
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section>
    <hite-dialog title="指标" :visible.sync="dialogIndicatorVisible" width="1275px" height="80%" @close="dialogIndicatorVisible = false">
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table ref="indicatorTable" v-model="indicatorTableConfig" :page="indicatorPage" @load="getIndicatorList" />
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="dialogIndicatorVisible = false">取消</hite-button>
        <hite-button @click="confirmIndicator">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="故障分析器" :visible.sync="dialogFaPkgVisible" width="1275px" height="80%" @close="dialogFaPkgVisible = false">
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table ref="faPkgTable" v-model="faPkgTableConfig" :page="faPkgPage" @load="getFaPkgList" />
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="dialogFaPkgVisible = false">取消</hite-button>
        <hite-button @click="confirmFaPkg">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="参考指标" :visible.sync="dialogSnapshotIndicatorVisible" width="1275px" height="80%" @close="dialogSnapshotIndicatorVisible = false">
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table ref="snapshotIndicatorTable" v-model="indicatorTableConfig" :page="indicatorPage" @load="getIndicatorList">
            <template v-slot:row="scope">
              <a @click="$toPage({name: 'metricsDetail', params:{selectClass: scope.row.resourceClass, id: scope.row.id}})" v-if="scope.column.name == 'label'">{{ scope.row.label }}</a>
            </template>
          </hite-main-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="dialogSnapshotIndicatorVisible = false">取消</hite-button>
        <hite-button @click="confirmSnapshotIndicator">确定</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./alarmRuleAdd.js">
</script>

<style lang="scss" scoped>
.alarmRuleAdd-container {
  .dialog-wrapper {
    height: 100%;
    display: flex;
    flex-direction: column;
  }
}
</style>
