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
            <div style="border: 1px solid #20242f">
              <div class="a-wrapper" v-if="!readonly">
                <a
                  @click="createParams"
                  style="margin-left: 12px; color: #39adff"
                >
                  <svg-icon
                    icon-class="add"
                    style="width: 16px; height: 16px"
                    class-name="add"
                  /><span style="margin-left: 4px">新增</span></a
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
              placeholder="请输入"
              @change="changeHandle"
            ></hite-input>
          </hite-form-item>
          <hite-form-item label="采集脚本" v-else>
            <hite-input
              v-model="form.programScript"
              type="textarea"
              rows="9"
              placeholder="请输入"
              @change="changeHandle"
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
    return {
      rules: {
        programScript: [
          { required: true, message: "请输入采集脚本", trigger: "blur" },
        ],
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
              icon: "account-del",
              isPermission: "false",
              act: this.delParams,
            },
          ],
        },
        sort: {},
        stripe: false,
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
        stripe: false,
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
  },
};
</script>

<style lang="scss" scoped>
.shell-container {
  width: 100%;
  height: 100%;
  .el-table {
    background-color: #2c303b;
    border: none;
    border-collapse: collapse;
  }
  .a-wrapper {
    line-height: 36px;
  }
  .pagination {
    margin-left: 24px;
    margin-right: 24px;
    display: flex;
    justify-content: flex-end;
  }
}
</style>