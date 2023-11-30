<template>
  <hite-form ref="form" v-model="params" label-width="120px" :disabled="started" :rules="rules">
    <hite-row :span="24" :gutter="20" style="margin-right: 25px">
      <hite-col :span="12">
        <hite-form-item label="采集器">
          <sampling-select v-model="params.samplingId"></sampling-select>
        </hite-form-item>
      </hite-col>
    </hite-row>
    <hite-row :span="24" :gutter="20" style="margin-right: 25px">
      <hite-col :span="12">
        <hite-form-item label="IP/域名" prop="ipAddress">
          <hite-input v-model="params.ipAddress" maxlength="20" placeholder="请输入" />
        </hite-form-item>
      </hite-col>
      <hite-col :span="12">
        <hite-form-item label="超时时间(秒)">
          <el-input-number v-model="params.packageTimeout" :min="1" :max="5" controls-position="right"
            placeholder="请输入" />
        </hite-form-item>
      </hite-col>
      <hite-col :span="12">
        <hite-form-item label="包数量">
          <el-input-number v-model="params.packageCount" :min="1" :max="100" controls-position="right"
            placeholder="请输入" />
        </hite-form-item>
      </hite-col>
      <hite-col :span="12">
        <hite-form-item label="包大小(字节)">
          <el-input-number v-model="params.packageSize" :min="10" :max="1000" controls-position="right"
            placeholder="请输入" />
        </hite-form-item>
      </hite-col>
    </hite-row>
    <hite-row :span="24" :gutter="20" style="margin-right: 25px">
      <hite-col :span="24">
        <hite-form-item label="执行结果">
          <screen :messages="messages"></screen>
        </hite-form-item>
      </hite-col>
    </hite-row>
  </hite-form>
</template>

<script>
import samplingSelect from "@/app/components/sampling-select/index.vue";
import screen from "./screen.vue";

export default {
  components: {
    samplingSelect,
    screen
  },
  model: {
    prop: ["params"],
    event: ["change"],
  },
  props: {
    params: {
      type: Object,
      require: true
    },
    started: {
      default: false
    },
    messages: {
    }
  },
  data() {
    return {
      rules: {
        ipAddress: [
          { required: true, message: 'IP地址不能为空', trigger: 'blur' }
        ]
      }
    }
  },
  watch: {
  },
  created() {
  },
  methods: {
    validate() {
      return new Promise((resolve, reject) => {
        let v = this.$refs.form;
        if (v != null && v.validate != null) {
          v.validate((valid, info) => {
            debugger;
              resolve(valid);
            })
            .catch((err) => {
            debugger;
              reject(err);
            });
        } else {
            debugger;
          resolve(true);
        }
      });
    }
  },
};
</script>

<style lang="scss"></style>