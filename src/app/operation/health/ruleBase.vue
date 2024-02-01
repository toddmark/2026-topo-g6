<template>
  <div class="container health-rule-base-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <slot/>
      </div>
      <section class="main-content">
        <hite-form :model="form" :rules="rules" label-position="right" label-width="120px" ref="form"
                   class="content-form">
          <hite-collapse>
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="健康规则" prop="label">
                      <hite-input v-model="form.label" placeholder="请输入" maxlength="50"
                                  :readonly="isReadonly('label')"/>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="标记" prop="flag">
                      <hite-select v-model="form.flag" enum="system_flag" :disabled="true"/>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-form-item label="健康标题" prop="title">
                    <hite-input v-model="form.title" placeholder="请输入" maxlength="50"
                                :readonly="isReadonly('title')"/>
                  </hite-form-item>
                </hite-row>
                <hite-row>
                  <hite-form-item label="描述" prop="description">
                    <hite-input v-model="form.description" type="textarea" :rows="3" placeholder="请输入"
                                maxlength="255" :readonly="isReadonly('description')"/>
                  </hite-form-item>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="规则条件" name="2">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="资源范围" prop="resourceType">
                      <hite-radio-group v-model="form.resourceType" enum="health_rule_resource_type"
                                        :disabled="isReadonly('resourceType')"/>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12" class="category-list">
                    <hite-form-item label="体检维度" prop="categoryList">
                      <hite-checkbox-group v-model="categoryList" :disabled="true">
                        <hite-checkbox :label="item.value"
                                       v-for="item in $store.getters.dictionaryInfo['health_category'].options"
                                       :key="item.id">{{ item.label }}
                        </hite-checkbox>
                      </hite-checkbox-group>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row v-if="form.resourceType==='custom'">
                  <hite-form-item label="资源名称" prop="resourceIdList">
                    <resource-picker v-model="form.resourceIdList" :multiple="true" :meta="'switch'"
                                     :readonly="isReadonly('resourceIdList')"></resource-picker>
                  </hite-form-item>
                </hite-row>
                <hite-row v-if="form.resourceType==='custom'">
                  <hite-form-item label="管理IP" prop="ipList">
                    <hite-ip-range v-model="form.ipList" :multiple="true"
                                   :disabled="isReadonly('ipList')"></hite-ip-range>
                  </hite-form-item>
                </hite-row>
                <hite-row v-if="!hasResource()">
                  <span style="color: #F56C6C;padding-left: 120px">备注：资源名称与管理IP不能同时为空</span>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="报告样式" name="3">
              <main class="content">
                <hite-row>
                  <hite-form-item label="健康标题">
                    <div style="display: flex">
                      <hite-checkbox style="margin-right: 5px" v-model="form.healthReportStyle[0].enable" :disabled="isReadonly('健康标题')"/>
                      <hite-input style="flex-grow: 1" v-if="form.healthReportStyle[0].enable" v-model="form.healthReportStyle[0].value"
                                maxlength="50" :readonly="isReadonly('健康标题')"/>
                      <hite-input style="flex-grow: 1" v-else :readonly="true" value="不显示"/>
                    </div>
                  </hite-form-item>
                </hite-row>

                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="单位">
                      <div style="display: flex">
                        <hite-checkbox style="margin-right: 5px" v-model="form.healthReportStyle[1].enable" :disabled="isReadonly('单位')"/>
                        <hite-input style="flex-grow: 1" v-if="form.healthReportStyle[1].enable" v-model="form.healthReportStyle[1].value"
                                    maxlength="50" :readonly="isReadonly('单位')"/>
                        <hite-input style="flex-grow: 1" v-else :readonly="true" value="不显示"/>
                      </div>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="水印">
                      <div style="display: flex">
                        <hite-checkbox style="margin-right: 5px" v-model="form.healthReportStyle[2].enable" :disabled="isReadonly('水印')"/>
                        <hite-input style="flex-grow: 1" v-if="form.healthReportStyle[2].enable" v-model="form.healthReportStyle[2].value"
                                    maxlength="50" :readonly="isReadonly('水印')"/>
                        <hite-input style="flex-grow: 1" v-else :readonly="true" value="不显示"/>
                      </div>
                    </hite-form-item>
                  </hite-col>
                </hite-row>

                <hite-row>
                  <hite-col :span="12">
                    <hite-row>
                      <hite-form-item label="支持热线">
                        <div style="display: flex">
                          <hite-checkbox style="margin-right: 5px" v-model="form.healthReportStyle[3].enable" :disabled="isReadonly('支持热线')"/>
                          <hite-input style="flex-grow: 1" v-if="form.healthReportStyle[3].enable" v-model="form.healthReportStyle[3].value"
                                      maxlength="50" :readonly="isReadonly('支持热线')"/>
                          <hite-input style="flex-grow: 1" v-else :readonly="true" value="不显示"/>
                        </div>
                      </hite-form-item>
                    </hite-row>
                    <hite-row>
                      <hite-form-item label="出品方">
                        <div style="display: flex">
                          <hite-checkbox style="margin-right: 5px" v-model="form.healthReportStyle[4].enable" :disabled="isReadonly('出品方')"/>
                          <hite-input style="flex-grow: 1" v-if="form.healthReportStyle[4].enable" v-model="form.healthReportStyle[4].value"
                                      maxlength="50" :readonly="isReadonly('出品方')"/>
                          <hite-input style="flex-grow: 1" v-else :readonly="true" value="不显示"/>
                        </div>
                      </hite-form-item>
                    </hite-row>
                  </hite-col>
                  <hite-col :span="12" class="qrcode">
                    <hite-form-item label="二维码">
                      <div style="display: flex">
                        <hite-checkbox style="margin-right: 5px" v-model="form.healthReportStyle[5].enable" :disabled="isReadonly('二维码')"/>
                        <div class="avater">
                          <img-setting ref="imgSetting" v-model="form.healthReportStyle[5].value" category="health.qrcode" auto-commit :imgSize="24" :disabled="!form.healthReportStyle[5].enable || isReadonly('二维码')">
                            <template #blank>
                              <i class="iconfont iconfont-add">&#xe623;</i>
                            </template>
                          </img-setting>
                          <div class="avater-word" v-if="form.healthReportStyle[5].enable && !isReadonly('二维码')">
                            <span>建议大小：100x100</span>
                          </div>
                        </div>
                      </div>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section>
  </div>
</template>

<script src="./ruleBase.js">
</script>

<style lang="scss" scoped>
.health-rule-base-container {
  .category-list {
    ::v-deep {
      .el-checkbox__input.is-disabled + span.el-checkbox__label {
        color: var(--basic-font-color) !important;
      }

      .el-checkbox {
        cursor: default !important;
      }

      .el-checkbox__input {
        cursor: default !important;
      }

      .el-checkbox .el-checkbox__input.is-disabled.is-checked .el-checkbox__inner {
        //background-color: var(--headerCellClassName-is-checked-checkbox__inner-bg) !important;
        //border-color: var(--headerCellClassName-is-checked-checkbox__inner-border) !important;
      }

      .el-checkbox .el-checkbox__input.is-disabled .el-checkbox__inner {
        background: var(--headerCellClassName-checkbox__inner-bg) !important;
        border: 1px solid var(--basic-border-color) !important;
        cursor: default !important;
      }

      .el-checkbox .el-checkbox__input.is-disabled .el-checkbox__inner::after {
        cursor: default !important;
      }

      .el-checkbox .el-checkbox__input.is-disabled + span.el-checkbox__label {
        cursor: default !important;
      }
    }
  }

  .qrcode {
    .avater {
      display: flex;
    }

    .iconfont-add {
      color: #C7D0E5;
      font-size: 16px;
    }

    .avater-word {
      font-size: 14px;
      margin-left: 8px;
      display: flex;
      color: #8C8C8C;
      line-height: 22px;
    }

    ::v-deep {
      .img-cover-box {
        width: 80px !important;
        height: 80px !important;
      }
      .img-noImg {
        border-color: var(--basic-border-color);
      }
    }
  }
}
</style>
