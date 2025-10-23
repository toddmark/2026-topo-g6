<template>
  <div class="container plan-downtime-detail-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button key="cancel" @click="cancel">返回</hite-button>
        <hite-button
          key="edie"
          type="primary"
          v-if="ifDetailMode() && canBeEdit()"
          @click="goToEdit"
          >编辑</hite-button
        >
        <hite-button
          key="save"
          type="primary"
          v-if="ifEditMode() || ifAddMode()"
          @click="submitForm"
          :disabled="ifEditMode() && !unsave"
          >保存</hite-button
        >
      </div>
      <section class="main-content">
        <hite-form
          ref="form"
          :model="form"
          :rules="rules"
          label-position="right"
          label-width="120px"
          class="content-form"
        >
          <hite-collapse>
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="名称" prop="name">
                      <hite-input
                        :disabled="ifDetailMode()"
                        v-model="form.name"
                        placeholder="请输入计划停机名称"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="计划时段" prop="time">
                      <hite-date-picker
                        :disabled="ifDetailMode()"
                        v-model="form.time"
                        type="datetimerange"
                        placeholder="请选择开始时间"
                        format="yyyy-MM-dd HH:mm:ss"
                        value-format="yyyy-MM-dd HH:mm:ss"
                        :picker-options="pickerOptions"
                      >
                      </hite-date-picker>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="24">
                    <hite-form-item label="停机原因" prop="reason">
                      <hite-input
                        :disabled="ifDetailMode()"
                        v-model="form.reason"
                        type="textarea"
                        placeholder="请输入停机原因"
                        :rows="3"
                      >
                      </hite-input>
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
.plan-downtime-detail-container {
}
</style>
