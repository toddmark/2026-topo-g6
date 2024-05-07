<template>
  <div class="shell-container">
    <hite-form
      :model="form"
      :rules="rules"
      label-position="right"
      label-width="120px"
      ref="form"
      class="content-form"
    >
      <hite-row>
        <hite-col :span="24">
          <hite-form-item label="参数" prop="programParams">
            <div>
              <div class="a-wrapper" v-if="!readonly">
                <a
                  @click="createParams"
                  style="margin-left: 12px; color: #39adff"
                >
                  <span style="margin-left: 4px">新增</span></a
                >
              </div>
              <hite-static-table
                v-if="!readonly"
                :value="form.programParams"
                :config="tableConfig"
              >
                <template slot-scope="scope" slot="row">
                  <div>
                    <hite-checkbox v-model="scope.row.required"></hite-checkbox>
                  </div>
                </template>
              </hite-static-table>
              <hite-static-table
                v-else
                :readonly="true"
                :value="form.programParams"
                :config="tableConfigNoOperation"
              >
                <template slot-scope="scope" slot="row">
                  <div>
                    <hite-checkbox
                      v-model="scope.row.required"
                      disabled
                    ></hite-checkbox>
                  </div>
                </template>
              </hite-static-table>
            </div>
          </hite-form-item>
        </hite-col>
      </hite-row>
      <hite-row>
        <hite-col :span="24">
          <hite-form-item
            label="采集脚本"
            prop="programScript"
            v-if="!readonly"
          >
            <hite-input
              v-model="form.programScript"
              type="textarea"
              rows="9"
              :maxlength="4000"
              placeholder="请输入"
              @input="changeHandle"
            ></hite-input>
          </hite-form-item>
          <hite-form-item label="采集脚本" v-else>
            <hite-input
              v-model="form.programScript"
              type="textarea"
              rows="9"
              :maxlength="4000"
              readonly
            ></hite-input>
          </hite-form-item>
        </hite-col>
      </hite-row>
    </hite-form>
  </div>
</template>

<script>
export default {
  name: "shell",
  props: {
    params: {
      type: Array,
      default: () => [],
    },
    script: {
      type: String,
      default: "",
    },
    readonly: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    const checkProgramParams = (rule, value, callback) => {
      if(value != null && value.length > 0) {
        for(let i = 0; i < value.length; i++) {
          const valueItem = value[i]
          if(valueItem.name == null || valueItem.name == '') {
            callback(new Error('有参数标识漏填！'));
            break;
          } else if(valueItem.label == null || valueItem.label == '') {
            callback(new Error('有参数名称漏填！'));
            break;
          } else {
            var numReg = /^[a-zA-Z0-9_]+$/
            var numRe = new RegExp(numReg)
            if (!numRe.test(valueItem.name)) {
              callback(new Error('标识必须为英文、下划线或数字'));
              break;
            }
            if(!/^[a-zA-Z]/.test(valueItem.name)) {
              callback(new Error('标识必须以字母开头'));
              break;
            }
            if (valueItem.name.length < 3 || valueItem.name.length > 20) {
              callback(new Error('标识长度是3-20位'));
              break;
            }
            callback();
          }
        }
      }
      callback();
    }
    return {
      rules: {
        programScript: [
          { required: true, message: "不能为空", trigger: "blur" },
        ],
        programParams: [
          { validator: checkProgramParams, trigger: ['blur', 'change'] }
        ]
      },
      form: {
        programParams: this.params,
        programScript: this.script,
      },
      tableConfig: {
        selectMode: false,
        columns: [
          {
            name: "name",
            label: "参数标识",
            width: 100,
            type: "input",
            sortable: false,
          },
          {
            name: "label",
            label: "参数名称",
            width: 100,
            type: "input",
            sortable: false,
          },
          {
            name: "required",
            label: "必填项",
            width: 100,
            type: "template",
            sortable: false,
          },
          {
            name: "defaultValue",
            label: "默认值",
            width: 100,
            type: "input",
            sortable: false,
          },
          {
            name: "description",
            label: "描述",
            width: 100,
            type: "input",
            sortable: false,
          },
        ],
        operation: {
          width: 200,
          actions: [
            {
              name: "delete",
              label: "删除",
              icon: "delete",
              act: this.delParams,
            },
          ],
        },
        sort: {},
      },
      tableConfigNoOperation: {
        selectMode: false,
        columns: [
          {
            name: "name",
            label: "参数标识",
            width: 100,
            sortable: false,
          },
          {
            name: "label",
            label: "参数名称",
            width: 100,
            sortable: false,
          },
          {
            name: "required",
            label: "必填项",
            width: 100,
            type: "template",
            sortable: false,
          },
          {
            name: "defaultValue",
            label: "默认值",
            width: 100,
            sortable: false,
          },
          {
            name: "description",
            label: "描述",
            width: 100,
            sortable: false,
          },
        ],
        sort: {},
      },
    };
  },
  watch: {
    params(val) {
      this.form.programParams = val;
    },
    script(val) {
      this.form.programScript = val;
    },
  },
  methods: {
    createParams() {
      this.form.programParams.push({ required: false });
    },
    delParams(row, index) {
      this.form.programParams.splice(index, 1);
    },
    changeHandle(val) {
      this.$emit("childFn", val);
    },
    validate(callback) {
      this.$refs.form.validate((valid) => {
        callback(valid)
      })
    }
  },
};
</script>

<style lang="scss" scoped>
.shell-container {
  width: 100%;
  height: 100%;
}
</style>
