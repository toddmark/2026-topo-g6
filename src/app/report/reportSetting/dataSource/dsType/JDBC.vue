<template>
  <div class="JDBC-container">
    <hite-form
      :model="form"
      :rules="rules"
      label-position="right"
      label-width="120px"
      ref="form"
      class="content-form"
    >
      <hite-col :span="12">
        <hite-form-item label="数据库" prop="dbType">
          <hite-select v-model="form.dbType" enum="report_db_type" :placeholder="readonly? '': '请选择'" :disabled="readonly"></hite-select>
        </hite-form-item>
      </hite-col>
      <hite-col :span="24">
        <hite-form-item label="URL" prop="url">
          <hite-input v-model="form.url" :placeholder="readonly? '': '请输入'" :readonly="readonly"></hite-input>
        </hite-form-item>
      </hite-col>
      <hite-col :span="12">
        <hite-form-item label="用户名" prop="username">
          <hite-input v-model="form.username" :placeholder="readonly? '': '请输入'" :readonly="readonly"></hite-input>
        </hite-form-item>
      </hite-col>
      <hite-col :span="12">
        <hite-form-item label="密码" prop="password" style="user-select: none;">
          <hite-input v-model="form.password" :type="showPwd? 'text': 'password'" :placeholder="readonly? '': '请输入'" :readonly="readonly">
            <div class="append-icon" slot="append" @click="showPwd = !showPwd">
              <svg-icon
                :icon-class="!showPwd? 'eye-see': 'eye-hidden'"
                :title="!showPwd ? '显示密码' : '隐藏密码'"
                style="width: 16px; height: 16px"
                :class-name="!showPwd? 'eye-see': 'eye-hidden'"
              />
            </div>
          </hite-input>
        </hite-form-item>
      </hite-col>
      <hite-col :span="24">
        <hite-form-item label="描述" prop="description" style="user-select: none;">
          <hite-input v-model="form.description" type="textarea" :placeholder="readonly? '': '请输入'" :readonly="readonly"></hite-input>
        </hite-form-item>
      </hite-col>
    </hite-form>
  </div>
</template>

<script>
export default {
  name: "JDBC",
  props: {
    dsForm: {
      type: Object,
      default: function() {
        return {}
      }
    },
    readonly: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      form: {
        dbType: "mysql",
        description: "",
        url: "",
        username: "",
        password: "",
      },
      rules: {
        url: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
        username: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
        password: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
      },
      showPwd: false,
    };
  },
  watch: {
  },
  created() {
    if(this.dsForm && JSON.stringify(this.dsForm) != "{}") {
      Object.assign(this.form, this.dsForm)
    }
  },
  mounted() {
    this.$nextTick(() => {
      this.$watch('form', (newVal, oldVal) => {
        this.$emit('dsChange', newVal, oldVal)
      }, {
        deep: true
      })
    })
  },
  methods: {
    validateForm(callback) {
      this.$refs.form.validate((valid) => callback(valid))
    },
    getForm() {
      return this.form
    }
  },
};
</script>

<style lang="scss" scoped>
</style>
