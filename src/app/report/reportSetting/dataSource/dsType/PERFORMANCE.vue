<template>
  <div class="PERFORMANCE-container">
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
        <hite-form-item label="描述" prop="description">
          <hite-input v-model="form.description" type="textarea" :placeholder="readonly? '': '请输入'" :readonly="readonly"></hite-input>
        </hite-form-item>
      </hite-col>
    </hite-form>
  </div>
</template>

<script>
export default {
  name: "PERFORMANCE",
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
      },
      rules: {
      },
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