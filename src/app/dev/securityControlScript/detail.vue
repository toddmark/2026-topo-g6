<template>
  <div class="container security-control-script-detail">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button key="back" @click="goback">返回</hite-button>
        <hite-button v-if="ifDetailMode" key="edit" @click="goEdit"
          >编辑</hite-button
        >
        <hite-button
          v-if="ifAddMode || ifEditMode"
          key="save"
          :disabled="ifEditMode && !unsave"
          @click="save"
          >保存</hite-button
        >
        <hite-button v-if="ifEditMode" key="add" @click="goAdd"
          >新增</hite-button
        >
      </div>
      <section class="main-content">
        <hite-collapse>
          <hite-form
            ref="form"
            :model="form"
            :disabled="ifDetailMode"
            label-width="100px"
            :rules="rules"
          >
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="脚本名称" prop="operate">
                      <hite-input
                        v-model="form.operate"
                        placeholder="请输入"
                        maxlength="50"
                        :disabled="ifEditMode || ifDetailMode"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="规则标识" prop="configId">
                      <hite-select
                        placeholder="请选择"
                        :value="form.configId"
                        :options="ruleOptions"
                        :disabled="ifEditMode || ifDetailMode"
                        @change="configChange"
                      />
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item
              title="脚本"
              name="2"
              class="el-collapse-item-script"
            >
              <main class="content">
                <hite-row>
                  <hite-col :span="24">
                    <hite-form-item label="脚本" prop="script">
                      <div
                        style="
                          height: 600px;
                          border: 1px solid var(--basic-border-color);
                        "
                      >
                        <MonacoEditor
                          :text.sync="form.script"
                          :options="{
                            tabSize: 2,
                            readOnly: ifDetailMode,
                            language: 'shell',
                          }"
                        ></MonacoEditor>
                      </div>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
          </hite-form>
        </hite-collapse>
      </section>
    </section>
  </div>
</template>
<script src="./detail.js"></script>
<style lang="scss" scoped>
.el-collapse-item-script {
  ::v-deep {
    .el-collapse-item__wrap {
      overflow: visible;
    }
  }
}
</style>
