<template>
  <div class="container componentTypeDetail-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button key="back" @click="goback">返回</hite-button>
        <hite-button key="edit" permission="resource:componentType:edit" @click="goEdit" v-if="form.name!== 'Component'">编辑</hite-button>
        <hite-button key="add" permission="resource:componentType:add" @click="goAdd">新增</hite-button>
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
                    <hite-form-item label="标识" prop="name">
                      <hite-input v-model="form.name" readonly></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="标记">
                      <hite-select v-model="form.flag" enum="system_flag" disabled></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="名称" prop="label">
                      <hite-input v-model="form.label" readonly></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col>
                    <hite-form-item label="描述" prop="description">
                      <hite-input v-model="form.description" type="textarea" readonly></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="属性" name="2">
              <main class="content">
                <hite-form-item label="属性" prop="properties">
                  <div>
                    <hite-static-table
                      ref="table"
                      :value="propertiesArray"
                      :config="tableConfig"
                    >
                      <template v-slot:row="scope">
                        <hite-checkbox v-if="scope.column.name =='notNull'" v-model="scope.row.notNull" disabled></hite-checkbox>
                        <hite-cell-tooltip
                          v-if="scope.column.name =='label'"
                          :value="scope.row.label"
                          is-link
                          @click="openPropDialog(scope.row)"
                        />
                        <!-- <hite-enum v-if="scope.column.name == 'dataType'" :value="scope.row.dataType" enum="monitor_indicator_data_type" /> -->
                      </template>
                    </hite-static-table>
                  </div>
                </hite-form-item>
              </main>
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section>
    <hite-dialog
      title="属性"
      :visible.sync="propDetailVisible"
      width="1000"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      destroy-on-close
      @close="propDetailVisible = false"
    >
      <hite-form
        :model="propDetailData"
        :rules="propRules"
        label-position="right"
        label-width="120px"
        ref="form2"
        class="dialog-form"
        >
        <hite-row>
          <hite-col :span="12">
            <hite-form-item label="标识" prop="name">
              <hite-input v-model="propDetailData.name" readonly></hite-input>
            </hite-form-item>
          </hite-col>
          <hite-col :span="12">
            <hite-form-item label="标记">
              <hite-select v-model="propDetailData.flag" enum="system_flag" disabled></hite-select>
            </hite-form-item>
          </hite-col>
        </hite-row>
        <hite-row>
          <hite-col :span="12">
            <hite-form-item label="名称" prop="label">
              <hite-input v-model="propDetailData.label" readonly></hite-input>
            </hite-form-item>
          </hite-col>
          <hite-col :span="12">
            <hite-form-item label="非空">
              <hite-checkbox v-model="propDetailData.notNull" disabled></hite-checkbox>
            </hite-form-item>
          </hite-col>
        </hite-row>
        <hite-row>
          <hite-col :span="12">
            <hite-form-item label="数据类型" prop="dataType">
              <hite-select
                v-model="propDetailData.dataType"
                enum="meta_property_type"
                disabled
              ></hite-select>
            </hite-form-item>
          </hite-col>
          <hite-col :span="12">
            <hite-form-item label="默认值" v-if="propDetailData.dataType == 'STRING'">
              <hite-input v-model="propDetailData.defaultValue" :readonly="true"></hite-input>
            </hite-form-item>
            <hite-form-item label="默认值" v-if="propDetailData.dataType == 'BOOLEAN'">
              <hite-radio-group v-model="propDetailData.defaultValue"
                :options="[{ value: '0', label: 'FALSE(0)' }, { value: '1', label: 'TRUE(1)' }]" disabled></hite-radio-group>
            </hite-form-item>
            <hite-form-item label="默认值" v-if="propDetailData.dataType == 'IP'">
              <hite-ip-address v-model="propDetailData.defaultValue" :readonlys="[true, true, true, true]"></hite-ip-address>
            </hite-form-item>
            <hite-form-item label="默认值" v-if="propDetailData.dataType == 'TIMESTAMP'">
              <hite-row>
                <hite-col :span="16">
                  <hite-input v-if="propDetailData.defaultValue == '${CURRENT_TIMESTAMP}'" v-model="propDetailData.defaultValue"
                    disabled></hite-input>
                  <el-date-picker v-else v-model="propDetailData.defaultValue" type="datetime"
                    value-format="yyyy-MM-dd HH:mm:ss" :readonly="true" disabled></el-date-picker>
                </hite-col>
                <hite-col :span="8" style="padding-left: 10px">
                  <hite-checkbox v-model="defaultDate" disabled>当前时间</hite-checkbox></hite-col>
              </hite-row>
            </hite-form-item>
          </hite-col>
          <hite-col :span="12">
            <hite-form-item label="字符长度" prop="length" v-if="propDetailData.dataType == 'STRING'">
              <hite-input v-model="propDetailData.length" readonly></hite-input>
            </hite-form-item>
            <hite-form-item label="小数位数" prop="decimals"
              v-if="propDetailData.dataType === 'FLOAT' || propDetailData.dataType === 'DOUBLE'">
              <hite-input v-model="propDetailData.decimals" readonly></hite-input>
            </hite-form-item>
            <hite-form-item label="字典" prop="meta.relationType" v-if="propDetailData.dataType == 'ENUM'">
              <enum-select v-model="propDetailData.settings.enum" disabled></enum-select>
            </hite-form-item>
          </hite-col>
        </hite-row>
        <hite-row>
          <hite-form-item label="描述" prop="description">
            <hite-input
              v-model="propDetailData.description"
              type="textarea"
              maxlength="255"
              readonly
              :rows="3">
            </hite-input>
          </hite-form-item>
        </hite-row>
      </hite-form>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="propDetailVisible = false">取消</hite-button>
        <hite-button @click="propDetailVisible = false">确定</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./detail.js">

</script>

<style lang="scss" scoped>
  .componentTypeDetail-container {
    .avater-col {
      // position: relative;
    }
    .avater {
      display: flex;
      //align-items: center;
    }
    .avater-img {
      width: 80px;
      height: 80px;
      border: 1px solid #495778;
      border-radius: 8px;
      background: #222631;
      display: flex;
      justify-content: center;
      align-items: center;
      position: relative;
    }
    .avater-word {
      margin-left: 10px;
      padding: 2px;
      display: flex;
      color: #A8A8A8;
    }
    .avater-noImg {
      width: 80px;
      height: 80px;
      border: 1px dashed #55617D;
      border-radius: 8px 8px 8px 8px;
      display: flex;
      justify-content: center;
      align-items: center;
      cursor: pointer;
    }
  }
</style>
