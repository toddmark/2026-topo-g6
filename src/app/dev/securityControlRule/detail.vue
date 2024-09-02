<template>
  <div class="container security-control-rule-detail">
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
                    <hite-form-item label="规则名称" prop="name">
                      <hite-input
                        v-model="form.name"
                        :disabled="ifEditMode || ifDetailMode"
                        placeholder="请输入"
                        maxlength="50"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="资源类型" prop="resourceClass">
                      <meta-resource
                        v-model="form.resourceClass"
                        root="switch"
                      ></meta-resource>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="sysOidPre" prop="sysOidPre">
                      <hite-input
                        v-model="form.sysOidPre"
                        placeholder="请输入"
                        maxlength="50"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="swVersionPre" prop="swVersionPre">
                      <hite-input
                        v-model="form.swVersionPre"
                        placeholder="请输入"
                        maxlength="50"
                      ></hite-input>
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
<style lang="scss" scoped></style>
