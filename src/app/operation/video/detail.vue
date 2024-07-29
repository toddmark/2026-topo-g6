<template>
  <div class="container video-rule-detail">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button key="back" @click="goback">返回</hite-button>
        <hite-button v-if="ifDetailMode" key="edit" @click="goEdit"
          permission="video:rule:edit"
          >编辑</hite-button
        >
        <hite-button v-if="ifAddMode || ifEditMode" key="save" :disabled="!unsave" @click="save"
          >保存</hite-button
        >
        <hite-button v-if="ifEditMode || ifDetailMode" key="add" @click="goAdd"
          permission="video:rule:add"
          >新增</hite-button
        >
      </div>
      <section class="main-content">
        <hite-form
          :model="form"
          :rules="rules"
          :disabled="ifDetailMode"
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
                    <hite-form-item label="视频诊断规则" prop="ruleName">
                      <hite-input
                        v-model="form.ruleName"
                        placeholder="请输入"
                        maxlength="50"
                      />
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="标记" prop="flag">
                      <hite-select
                        v-model="form.flag"
                        enum="system_flag"
                        disabled
                      />
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-form-item label="描述" prop="description">
                    <hite-input
                      v-model="form.description"
                      type="textarea"
                      :rows="3"
                      placeholder="请输入"
                      maxlength="255"
                    />
                  </hite-form-item>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="规则条件" name="2">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="资源范围" prop="resourceConf.resourceType">
                      <hite-radio-group
                        v-model="form.resourceConf.resourceType"
                        enum="video_rule_resource_type"
                      />
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="24" class="category-list">
                    <hite-form-item label="诊断策略" prop="inspectStrategy">
                      <hite-checkbox-group v-model="form.inspectStrategy">
                        <hite-checkbox v-for="item in $store.getters.dictionaryInfo['video_inspect_strategy'].options.filter(option => option.value !== 'unknown')"
                           :label="item.value" :key="item.id">
                           {{ item.label }}
                        </hite-checkbox>
                      </hite-checkbox-group>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <template v-if="form.resourceConf.resourceType === 'custom'">
                  <hite-row>
                    <hite-form-item label="资源名称" prop="resourceConf.resourceIdList">
                      <resource-picker
                        v-model="form.resourceConf.resourceIdList"
                        :multiple="true"
                        meta="webcam"
                        :readonly="ifDetailMode"
                      ></resource-picker>
                    </hite-form-item>
                  </hite-row>
                  <hite-row>
                    <hite-form-item label="管理IP" prop="resourceConf.ipList">
                      <hite-ip-range
                        v-model="form.resourceConf.ipList"
                        :multiple="true"
                        :disabled="ifDetailMode"
                      ></hite-ip-range>
                    </hite-form-item>
                  </hite-row>
                </template>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="报告样式" name="3">
              <main class="content">
                <hite-row>
                  <hite-form-item label="标题">
                    <div style="display: flex">
                      <hite-checkbox
                        style="margin-right: 5px"
                        v-model="form.styleConfig[0].enable"
                      />
                      <hite-input
                        style="flex-grow: 1"
                        v-if="form.styleConfig[0].enable"
                        v-model="form.styleConfig[0].value"
                        maxlength="30"
                      />
                      <hite-input
                        style="flex-grow: 1"
                        v-else
                        readonly
                        value="不显示"
                      />
                    </div>
                  </hite-form-item>
                </hite-row>

                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="单位">
                      <div style="display: flex">
                        <hite-checkbox
                          style="margin-right: 5px"
                          v-model="form.styleConfig[1].enable"
                        />
                        <hite-input
                          style="flex-grow: 1"
                          v-if="form.styleConfig[1].enable"
                          v-model="form.styleConfig[1].value"
                          maxlength="50"
                        />
                        <hite-input
                          style="flex-grow: 1"
                          v-else
                          readonly
                          value="不显示"
                        />
                      </div>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="水印">
                      <div style="display: flex">
                        <hite-checkbox
                          style="margin-right: 5px"
                          v-model="form.styleConfig[2].enable"
                        />
                        <hite-input
                          style="flex-grow: 1"
                          v-if="form.styleConfig[2].enable"
                          v-model="form.styleConfig[2].value"
                          maxlength="20"
                        />
                        <hite-input
                          style="flex-grow: 1"
                          v-else
                          readonly
                          value="不显示"
                        />
                      </div>
                    </hite-form-item>
                  </hite-col>
                </hite-row>

                <hite-row>
                  <hite-col :span="12">
                    <hite-row>
                      <hite-form-item label="技术支持">
                        <div style="display: flex">
                          <hite-checkbox
                            style="margin-right: 5px"
                            v-model="form.styleConfig[3].enable"
                          />
                          <hite-input
                            style="flex-grow: 1"
                            v-if="form.styleConfig[3].enable"
                            v-model="form.styleConfig[3].value"
                            maxlength="50"
                          />
                          <hite-input
                            style="flex-grow: 1"
                            v-else
                            readonly
                            value="不显示"
                          />
                        </div>
                      </hite-form-item>
                    </hite-row>
                    <hite-row>
                      <hite-form-item label="报告出品">
                        <div style="display: flex">
                          <hite-checkbox
                            style="margin-right: 5px"
                            v-model="form.styleConfig[4].enable"
                          />
                          <hite-input
                            style="flex-grow: 1"
                            v-if="form.styleConfig[4].enable"
                            v-model="form.styleConfig[4].value"
                            maxlength="50"
                          />
                          <hite-input
                            style="flex-grow: 1"
                            v-else
                            readonly
                            value="不显示"
                          />
                        </div>
                      </hite-form-item>
                    </hite-row>
                  </hite-col>
                  <hite-col :span="12" class="qrcode">
                    <hite-form-item label="二维码">
                      <div style="display: flex">
                        <hite-checkbox
                          style="margin-right: 5px"
                          v-model="form.styleConfig[5].enable"
                        />
                        <div class="avatar">
                          <img-setting
                            ref="imgSetting"
                            v-model="form.styleConfig[5].value"
                            category="video.qrcode"
                            auto-commit
                            :imgSize="24"
                            :disabled="
                              !form.styleConfig[5].enable || ifDetailMode
                            "
                          >
                            <template #blank>
                              <i class="iconfont iconfont-add">&#xe623;</i>
                            </template>
                          </img-setting>
                          <div
                            class="avatar-word"
                            v-if="
                              form.styleConfig[5].enable && !ifDetailMode
                            "
                          >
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
<script src="./detail.js"></script>
<style lang="scss" scoped>
.video-rule-detail {
  .category-list {
    ::v-deep {
      .el-checkbox__input.is-disabled + span.el-checkbox__label {
        color: var(--basic-font-color) !important;
      }

      .el-checkbox {
        cursor: default !important;
        line-height: 32px;
      }

      .el-checkbox__input {
        cursor: default !important;
      }

      .el-checkbox .el-checkbox__input.is-disabled .el-checkbox__inner {
        cursor: default !important;
      }

      .el-checkbox .el-checkbox__input.is-disabled .el-checkbox__inner::after {
        cursor: default !important;
      }

      .el-checkbox .el-checkbox__input.is-disabled + span.el-checkbox__label {
        cursor: default !important;
      }

      .hite-check-group {
        white-space: normal;
      }
    }
  }

  .qrcode {
    .avatar {
      display: flex;
    }

    .iconfont-add {
      color: #c7d0e5;
      font-size: 16px;
    }

    .avatar-word {
      font-size: 14px;
      margin-left: 8px;
      display: flex;
      color: #8c8c8c;
      line-height: 22px;
    }

    ::v-deep {
      .img-noImg {
        border-color: var(--basic-border-color);
      }
    }
  }
}
</style>
