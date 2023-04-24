<template>
  <div class="container programEdit-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goback">返回</hite-button>
        <hite-button type="primary" @click="save">保存</hite-button>
        <hite-permission-button
          type="primary"
          permission="monitor:program:add"
          @click="goAdd"
          >新增</hite-permission-button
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
          <hite-collapse v-model="activeNames">
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="程序标识" prop="name">
                      <hite-input
                        v-model="form.name"
                        placeholder="请输入"
                        maxlength="20"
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
                        placeholder="请选择"
                        maxlength="50"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="类型" prop="type">
                      <hite-select
                        v-model="form.type"
                        enum="monitor_program_type"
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
                      placeholder="请输入
                        "
                      maxlength="255"
                    ></hite-input>
                  </hite-form-item>
                </hite-row>
              </main>
            </hite-collapse-item>

            <hite-collapse-item title="程序信息" name="2">
              <main class="content">
                <snmp
                  v-if="form.type == 'oid'"
                  :params="form.parameters.params"
                  :script="form.script"
                  @childFn="receive"
                ></snmp>
                <shell
                  v-if="form.type == 'shell'"
                  :params="form.parameters.params"
                  :script="form.script"
                  @childFn="receive"
                ></shell>
                <sql
                  v-if="form.type == 'sql'"
                  :params="form.parameters.params"
                  :script="form.script"
                  @childFn="receive"
                ></sql>
              </main>
            </hite-collapse-item>

            <hite-collapse-item title="指标信息" name="3">
              <main class="content">
                <hite-form-item label="指标">
                  <div style="border: 1px solid #20242f">
                    <hite-static-table
                      ref="table"
                      :value="table"
                      :config="tableConfig"
                    >
                    </hite-static-table>
                  </div>
                </hite-form-item>
              </main>
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section>
  </div>
</template>

<script src="./programEdit.js">
</script>

<style lang="scss" scoped>
.programEdit-container {
}
</style>