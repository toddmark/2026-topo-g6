<template>
  <div class="resource-picker">
    <hite-reference class="res-picker-reference" :items="data" paramKey="id" paramLabel="label" @closeItem="deleteData" @clickItem="toDetail"
      :placeholder="!readonly? '请选择': ''" :readonly="readonly || para" :multiple="multiple" :validate="validate" ref="reference">
      <template v-if="!readonly">
        <span class="append-icon">
          <i v-if="para == false" title="选择资源" class="iconfont open-icon" style="font-size: 16px; color: #39ADFF;" @click="openSelect">&#xe693;</i>
          <hite-checkbox
            v-if="showPara"
            class="checkbox-para"
            :class="{ 'checkbox-para-false': para == false }"
            v-model="para"
            :readonly="readonly"
          ></hite-checkbox>
          <i class="iconfont iconfont-add" @click="openAddDialog" v-if="para == false && showAdd">&#xe623;</i>
        </span>
      </template>
    </hite-reference>
    <hite-dialog :visible.sync="select.visible" title="资源" width="75%" top="9vh" @close="closeSelect">
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-form>
            <hite-form-item class="empty-form-item" label="" prop="">
              <!-- <hite-main-table ref="table" v-if="select.visible" v-model="select.config" :page="select.page" @load="loadPage"
                @selectionChange="selectChange">
              </hite-main-table> -->
              <form-list
                ref="table"
                v-if="select.visible"
                :form="form"
                :multiple="multiple"
                :meta="meta"
                :filters="filters"
                :ignore="ignore"
                :readonly="readonly"
                :selected="value"
                @selectionChange="selectChange"
              ></form-list>
            </hite-form-item>
          </hite-form>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeSelect">取消</hite-button>
        <hite-button :disabled="select.item == null || select.item.length == 0" @click="confirmSelect">确定</hite-button>
      </span>
    </hite-dialog>
    <hite-dialog :visible.sync="detail.visible" title="资源详情" width="75%" top="9vh" @close="closeDetail">
      <div class="dialog-wrapper" v-if="detail.visible">
        <div class="dialog-body-wrapper">
          <form-body v-model="detail.data" :form="form" :mode="mode" :readonly="true" style="height: 600px"></form-body>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="closeDetail">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog :visible.sync="add.visible" title="新增资源" width="75%" top="9vh" @close="closeAddDialog">
      <div class="dialog-wrapper" v-if="add.visible">
        <div class="dialog-body-wrapper">
          <form-body v-model="add.data" :form="form" :mode="{ type: 'add' }" style="height: 600px" ref="addform"></form-body>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeAddDialog">取消</hite-button>
        <hite-button @click="confirmAdd">确定</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>
<script src="./index.js">
</script>

<style lang="scss" scoped>
.resource-picker {
  min-height: 32px;
  background: var(--basic-bg-color);
  .clear-input {
    .input-box {
      .el-input-group__append {
        .append-icon {
          cursor: default;
          .open-icon {
            cursor: pointer;
          }
          .checkbox-para {
            &.checkbox-para-false {
              margin-left: 12px;
              border-left: 1px solid var(--basic-border-color);
              padding-left: 12px;
            }
          }
          .iconfont {
            line-height: 30px;
            height: 30px;
          }
          .iconfont-add {
            margin-left: 12px;
            border-left: 1px solid var(--basic-border-color);
            padding-left: 12px;
          }
        }
      }
    }
  }
}

.empty-form-item {
  padding-right: 0 !important;
  margin-bottom: 0 !important;
}

.dialog-body-wrapper {
  padding: 8px;
  height: 100%;
  overflow: auto;
}
</style>
