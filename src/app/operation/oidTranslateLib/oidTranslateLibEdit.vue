<template>
  <div class="container oidTranslateLibEdit-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button @click="goback">返回</hite-button>
        <hite-button v-permission="['operation:oidTranslate:edit']" :disabled="!unsave" @click="save">保存</hite-button>
        <hite-button v-permission="['operation:oidTranslate:add']" @click="addOidTranslateLib">新增</hite-button>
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
                    <hite-form-item label="名称" prop="mibNodeName">
                      <hite-input v-model="form.mibNodeName" placeholder="请输入"></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="别名" prop="mibNodeLabel">
                      <hite-input v-model="form.mibNodeLabel" placeholder="请输入"></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="OID" prop="oid">
                      <hite-input v-model="form.oid" placeholder="请输入"></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="来源" prop="mibName">
                      <hite-input :value="form.mibName != null && form.mibName !== ''? form.mibName: '自定义'" disabled></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="值类型" prop="enumType">
                      <hite-radio-group v-model="form.enumType" :options="valueTypeOptions">
                      </hite-radio-group>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12" v-if="form.enumType === 1">
                    <hite-form-item label="字典" prop="sysEnum">
                      <enum-select v-model="form.sysEnum" @change="enumChange"></enum-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row v-if="form.enumType === 1 || form.enumType === 2">
                  <hite-form-item label="预览" v-if="form.enumType === 1">
                    <div>
                      <hite-static-table
                        ref="previewTable"
                        :value="preiviewDictOptions"
                        :config="previewTableConfig"
                      >
                      </hite-static-table>
                    </div>
                  </hite-form-item>
                  <hite-form-item label="翻译" prop="enumList" key="enumList" v-if="form.enumType === 2">
                    <div>
                      <div class="a-wrapper">
                        <a
                          @click="createItems"
                          style="margin-left: 12px; color: #39adff"
                        >
                          <span style="margin-left: 4px">新增</span></a
                        >
                      </div>

                      <hite-static-table
                        ref="table"
                        :value="form.enumList"
                        :config="tableConfig"
                      >
                      </hite-static-table>
                    </div>
                  </hite-form-item>
                </hite-row>
              </main>
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section>
  </div>
</template>

<script src="./oidTranslateLibEdit.js">
</script>

<style lang="scss" scoped>
.oidTranslateLibEdit-container {
  .enum-col {
    display: flex;
    .col-required {
      color: #F56C6C;
      margin-right: 4px;
      font-style: normal;
      line-height: 32px;
    }
  }
}
</style>
