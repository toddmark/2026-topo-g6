<template>
  <div class="container notice-method-detail">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button key="back" @click="goback">返回</hite-button>
        <hite-button key="save" :disabled="!unsave" @click="save"
          >保存</hite-button
        >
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
            <hite-collapse-item title="监测参数" name="1">
              <main class="content">
                <el-row>
                  <el-col :span="24">
                    <hite-form-item
                      class="notice-method-form-item"
                      label="变更监测状态"
                      prop="monitorState"
                    >
                      <hite-switch
                        v-model="form.monitorState"
                        :active-value="true"
                        :inactive-value="false"
                        active-text=""
                        inactive-text=""
                      ></hite-switch>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="24">
                    <hite-form-item
                      class="notice-method-form-item"
                      label=""
                      prop="params"
                    >
                      <resource-table :data="form.params" />
                    </hite-form-item>
                  </el-col>
                </el-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="通知方式" name="4">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item
                      label="通知方式名称"
                      prop="methodId"
                      key="methodId"
                    >
                      <hite-select
                        v-model="form.methodId"
                        :options="noticeMethodOptions"
                        placeholder="请选择"
                        clearable
                        filterable
                        default-first-option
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
  </div>
</template>
<script src="./monitor.js"></script>
<style lang="scss" scoped></style>
