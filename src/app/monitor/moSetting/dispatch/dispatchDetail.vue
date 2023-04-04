<template>
  <div class="container dispatchDetail-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goback">返回</hite-button>
      </div>
      <section class="main-content">
        <hite-form
          :model="form"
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
                    <hite-form-item label="结果名称" prop="name">
                      <hite-input v-model="form.name" readonly="readonly"></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="规则名称" prop="ruleName">
                      <hite-input v-model="form.ruleName" readonly="readonly"></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="开始时间" prop="startTime">
                      <hite-input v-model="form.startTime" readonly="readonly"></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="结束时间" prop="endTime">
                      <hite-input v-model="form.endTime" readonly="readonly"></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="耗时(分)" prop="totalTime">
                      <hite-input v-model="form.totalTime" readonly="readonly"></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="执行人" prop="updatedBy">
                      <hite-input v-model="form.updatedBy" readonly="readonly"></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="执行状态" prop="status">
                      <hite-enum 
                        :class="getExecStatusColor(form.status)"
                        :value="form.status"
                        enum="report_exec_status"
                      ></hite-enum>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="发现进度" prop="progress">
                      <el-progress 
                      :text-inside="true" 
                      :stroke-width="16" 
                      :percentage="form.progress * 100"
                      status="success" 
                      style="line-height: 28px;"
                      color="#52BC47"
                      define-back-color="#4D5260"
                      text-color="#010101"
                      ></el-progress>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="发现信息" name="2">
              <ul class="result-tabs">
                <li :class="{active: tag==='result'}" @click="tag='result'">执行结果</li>
                <li :class="{active: tag==='log'}" @click="tag='log'">执行日志</li>
              </ul>
              <div class="result" v-show="tag==='result'">
                <div class="result-left">
                  <resource-tree 
                    :nodeClick="getResourceMetrics"
                    ref="resourceTree"
                    @getFirstLeaf="getFirstLeaf"
                  />
                </div>
                <div class="result-right">
                  <div class="right-flexible-wrapper">
                    <hite-main-table ref="table" v-model="tableConfig" :config="config" :page="page" @load="getMetricsList">
                      <template v-slot:row="scope">
                        <span v-if="scope.column.name == 'resourceClass'">
                          {{ resourceList[scope.row.resourceClass]? resourceList[scope.row.resourceClass].label: scope.row.resourceClass }}
                        </span>
                        <a @click="$router.push({name: 'metricsDetail', query:{ selectClass: config.selectClass } , params:{id: scope.row.id}})" style="color:#18AFFF" v-if="scope.column.name == 'label'">{{ scope.row.label }}</a>
                      </template>
                    </hite-main-table>
                  </div>
                </div>
              </div>
              <div class="log" v-show="tag==='log'">
                <div class="log-content">
                  sdfsdfsdf
                  GDSgdsgsdgds
                  sgdgdshsd
                  jgkgfjfhdh
                </div>
              </div>
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section>
  </div>
</template>

<script src="./dispatchDetail.js">
</script>

<style lang="scss" scoped>
.dispatchDetail-container {
  .result-tabs {
    display: flex;
    padding: 0;
    padding-left: 16px;
    margin: 0;
    margin-top: 16px;
    position: relative;
    // border-bottom: 1px solid #3D4355;
    &::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 0;
      z-index: 0;
      width: 100%;
      height: 1px;
      background: #3D4355;
    }
    li {
      text-align: center;
      height: 40px;
      line-height: 40px;
      font-size: 14px;
      padding-left: 16px;
      padding-right: 16px;
      background: #3F4554;
      color: rgba(255, 255, 255, 0.6);
      position: relative;
      border: 1px solid #3D4355;
      border-bottom: 0 none;
      &::after {
        content: '';
        position: absolute;
        bottom: 0;
        left: 0;
        z-index: 99;
        width: 100%;
        height: 1px;
        background: #3D4355;
      }
      &.active {
        background: #2C303B;
        color: #39ADFF;
        &::after {
          content: '';
          position: absolute;
          bottom: 0;
          left: 0;
          z-index: 99;
          width: 100%;
          height: 1px;
          background: #2C303B;
        }
      }
    }
  }
  .result {
    display: flex;
    height: 400px;
    padding: 0 16px;
  }
  .result-left {
    width: 282px;
    height: 100%;
    padding-right: 11px;
    padding-top: 16px;
    border-right: 1px solid #3D4355;
  }
  .result-right {
    height: 100%;
    padding-left: 16px;
    padding-top: 16px;
    flex: 1;
  }
  .log {
    height: 400px;
    padding: 16px;
  }
  .log-content {
    height: 100%;
    padding: 12px;
    background: #21242C;
    border-radius: 4px 4px 4px 4px;
  }
}
</style>