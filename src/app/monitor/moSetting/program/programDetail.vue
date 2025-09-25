<template>
  <div class="container programDetail-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button @click="goback">返回</hite-button>
        <hite-button permission="monitor:program:edit" @click="goEdit">编辑</hite-button>
        <hite-button v-if="ifShowTestBtn" key="test" permission="monitor:program:test" @click="openTest">测试</hite-button>
        <hite-button permission="monitor:program:add" @click="goAdd">新增</hite-button>
      </div>
      <section class="main-content">
        <hite-form
          :model="form"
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
                    <hite-form-item label="程序标识" prop="name">
                      <hite-input
                        v-model="form.name"
                        placeholder=""
                        :disabled="true"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="标记" prop="flag">
                      <hite-select
                        v-model="form.flag"
                        enum="system_flag"
                        :disabled="true"
                        placeholder="自定义"
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="程序名称" prop="label">
                      <hite-input
                        v-model="form.label"
                        placeholder=""
                        readonly="readonly"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="类型" prop="type">
                      <hite-select
                        v-model="form.type"
                        enum="monitor_program_type"
                        :disabled="true"
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-form-item label="描述" prop="description">
                    <hite-input
                      v-model="form.description"
                      type="textarea"
                      :rows="3"
                      placeholder=""
                      readonly="readonly"
                    ></hite-input>
                  </hite-form-item>
                </hite-row>
              </main>
            </hite-collapse-item>

            <hite-collapse-item title="程序信息" name="2">
              <main class="content">
                <snmp
                  v-if="form.type == 'snmp'"
                  :params="form.parameters.params"
                  :script="form.script"
                  ref="snmp"
                  :readonly="true"
                ></snmp>
                <shell
                  v-if="form.type == 'shell'"
                  :params="form.parameters.params"
                  :script="form.script"
                  ref="shell"
                  :readonly="true"
                ></shell>
                <sql
                  v-if="form.type == 'sql'"
                  :params="form.parameters.params"
                  :script="form.script"
                  ref="sql"
                  :readonly="true"
                ></sql>
                <opcua
                  v-if="form.type == 'opcua'"
                  :params="form.parameters.params"
                  :script="form.script"
                  ref="opcua"
                  :readonly="true"
                  ></opcua>
              </main>
            </hite-collapse-item>

            <hite-collapse-item title="指标信息" name="3">
              <main class="content">
                <hite-form-item label="指标">
                  <div>
                    <div class="no-data" v-if="!form.programIndicatorDataList || form.programIndicatorDataList.length === 0">
                      <p>暂无数据</p>
                    </div>
                    <div class="indicator-list-container" v-else>
                      <div class="indicator-item" v-for="(item, index) in form.programIndicatorDataList" :key="item.resourceClass+'#'+item.indicator">
                        <div class="indicator-item-header">
                          <div class="header-switch">
                            <span class="header-switch-span" @click="switchIndicator(item)">
                              <i class="el-icon-arrow-right" v-if="!switchStatus[item.resourceClass+'#'+item.indicator]"></i>
                              <i class="el-icon-arrow-down" v-else></i>
                            </span>
                          </div>
                          <div class="header-content">
                            <div class="content-item">
                              <label>资源类型</label>
                              <span class="text">
                                <resource-meta
                                  v-model="item.resourceClass"
                                  :root="root"
                                  :disabled="true"
                                ></resource-meta>
                              </span>
                            </div>
                            <div class="content-item">
                              <label>指标</label>
                              <span class="text"><hite-input
                                  v-model="item.indicatorLabel"
                                  maxlength="20"
                                  :disabled="true"
                                ></hite-input>
                              </span>
                            </div>
                          </div>
                        </div>
                        <div class="indicator-item-body" v-if="switchStatus[item.resourceClass+'#'+item.indicator]">
                          <hite-filter-panel v-model="item.conditions" :columns="properties[item.resourceClass]" :headerTitles="['参数', '属性名称', '比较符', '阈值', '关联条件']" readonly></hite-filter-panel>
                        </div>
                      </div>
                    </div>
                  </div>
                </hite-form-item>
              </main>
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section>
    <tools-dialog :config="act"></tools-dialog>
  </div>
</template>

<script src="./programDetail.js">
</script>

<style lang="scss" scoped>
.programDetail-container {
  .no-data {
    border: 1px solid var(--static-table-wrapper-border-color);
    p {
      height: 20px;
      font-size: 14px;
      font-weight: 400;
      color: var(--basic-font-color);
      line-height: 20px;
      margin-top: 16px;
      margin-bottom: 16px;
      text-align: center;
    }
  }
  .indicator-list-container {
    .indicator-item {
      .indicator-item-header {
        display: flex;
        height: 36px;
        border: 1px solid var(--static-table-wrapper-border-color);
        .header-switch {
          width: 38px;
          height: 100%;
          border-right: 1px solid var(--static-table-wrapper-border-color);
          display: flex;
          justify-content: center;
          align-items: center;
          .header-switch-span {
            padding: 5px;
            cursor: pointer;
          }
        }
        .header-content {
          flex: 1;
          height: 100%;
          display: flex;
          align-items: center;
          .content-item {
            display: flex;
            align-items: center;
            >label {
              font-size: 14px;
              font-weight: 400;
              color: var(--basic-font-color);
              padding-left: 12px;
              padding-right: 8px;
            }
            .text {
              width: 300px;
              font-size: 14px;
              font-weight: 400;
              color: var(--basic-font-color);
            }
            &:nth-child(n+2) {
              margin-left: 12px;
            }
          }
          .row-btn {
            display: flex;
            align-items: center;
            margin-left: 12px;
            .row-icon {
              color: #39ADFF;
              font-size: 18px;
              &:not(:last-of-type) {
                margin-right: 8px;
              }
            }
          }
        }
      }
      .indicator-item-body {
        padding: 8px 8px 8px 37px;
        border: 1px solid var(--static-table-wrapper-border-color);
        border-top: 0 none;
      }
    }
  }
}
</style>
