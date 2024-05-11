<template>
  <div class="container portDesc-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="queryPortDescList">
          <template #headers>     
            <hite-button @click="addPortDesc">新增</hite-button>
            <hite-button @click="batchDelPortDesc">删除</hite-button>
          </template>
        </hite-main-table>
      </div>
    </div>
    <hite-dialog
      :title="mode == 'edit'? '编辑端口描述': '新增端口描述'"
      :visible.sync="portDescVisible"
      width="650"
      :close-on-click-modal="false"
      @close="dialogPortDescCancel"
      :close-on-press-escape="false"
      destroy-on-close
    >
      <hite-form
        :model="form"
        :rules="rules"
        label-position="right"
        label-width="130px"
        ref="form"
        class="dialog-form matchResult-form"
      >
        <hite-row>
          <hite-col :span="24">
            <hite-form-item label="原始端口描述" prop="originalPort">
              <hite-input v-model="form.originalPort" placeholder="请输入"></hite-input>
            </hite-form-item>
          </hite-col>
        </hite-row>
        <hite-row>
          <hite-col :span="24">
            <hite-form-item label="匹配策略" prop="matchStrategy">
              <hite-input v-model="form.matchStrategy" placeholder="请输入"></hite-input>
            </hite-form-item>
          </hite-col>
        </hite-row>
        <hite-row>
          <hite-col :span="24">
            <hite-form-item label="显示策略" prop="showStrategy">
              <hite-input v-model="form.showStrategy" placeholder="请输入"></hite-input>
            </hite-form-item>
          </hite-col>
        </hite-row>
        <hite-row>
          <hite-col :span="24">
            <hite-form-item label="显示样例">
              <div class="matchResult-col">
                <hite-input v-model="matchResult" placeholder="请输入" readonly></hite-input>
                <hite-button class="matchResult-test" @click="getResult">测试</hite-button>
              </div>
            </hite-form-item>
          </hite-col>
        </hite-row>
        <hite-row>
          <hite-col :span="24">
            <hite-form-item label="优先级" prop="order">
              <hite-input-number v-model="form.order" controls-position="right" placeholder="请输入"></hite-input-number>
            </hite-form-item>
          </hite-col>
        </hite-row>
      </hite-form>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="dialogPortDescCancel()">取消</hite-button>
        <hite-button @click="dialogPortDescConfirm">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog
      title="刷新端口"
      :visible.sync="refreshVisible"
      width="650"
      :close-on-click-modal="false"
      @close="dialogRefreshCancel"
      :close-on-press-escape="false"
      destroy-on-close
    >
      <hite-form
        :model="refreshForm"
        :rules="rules"
        label-position="right"
        label-width="130px"
        ref="refreshForm"
        class="dialog-form"
      >
        <hite-row>
          <hite-col :span="24">
            <hite-form-item label="匹配策略" prop="matchStrategy">
              <hite-input v-model="refreshForm.matchStrategy" readonly></hite-input>
            </hite-form-item>
          </hite-col>
        </hite-row>
        <hite-row>
          <hite-col :span="24">
            <hite-form-item label="显示策略" prop="showStrategy">
              <hite-input v-model="refreshForm.showStrategy" readonly></hite-input>
            </hite-form-item>
          </hite-col>
        </hite-row>
        <hite-row>
          <hite-col :span="24">
            <hite-form-item label="资源类型" prop="resourceClasses">
              <resource-meta
                v-model="refreshForm.resourceClasses"
                :root="root"
                multiple
              ></resource-meta>
            </hite-form-item>
          </hite-col>
        </hite-row>
        <hite-row>
          <hite-col :span="24">
            <hite-form-item label="资源" prop="resourceIds">
              <resource-picker v-model="refreshForm.resourceIds" :meta="root" multiple></resource-picker>
            </hite-form-item>
          </hite-col>
        </hite-row>
      </hite-form>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="dialogRefreshCancel()">取消</hite-button>
        <hite-button @click="dialogRefreshConfirm">确定</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss" scoped>
  .matchResult-form {
    .matchResult-col {
      display: flex;
      align-items: center;
      .matchResult-test {
        height: 30px;
        margin-left: 4px;
      }
    }
  }
</style>