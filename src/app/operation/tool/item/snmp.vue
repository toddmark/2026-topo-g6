<template>
  <hite-form v-model="params" label-width="120px" :disabled="started">
    <hite-row :span="24" :gutter="20" style="margin-right: 25px">
      <hite-col :span="12">
        <hite-form-item label="采集器">
          <sampling-select v-model="params.samplingId"></sampling-select>
        </hite-form-item>
      </hite-col>
    </hite-row>
    <hite-row :span="24" :gutter="20" style="margin-right: 25px">
      <hite-col :span="12">
        <hite-form-item label="IP">
          <hite-input v-model="params.ipAddress" maxlength="20" placeholder="请输入" />
        </hite-form-item>
      </hite-col>
      <hite-col :span="12">
        <hite-form-item label="端口">
          <el-input-number v-model="params.port" :min="1" :max="8000" :controls="false" placeholder="请输入" style="width:100%;" />
        </hite-form-item>
      </hite-col>
      <hite-col :span="12">
        <hite-form-item label="OID">
          <oid-select v-model="params.oid" />
        </hite-form-item>
      </hite-col>
      <hite-col :span="12">
        <hite-form-item label="版本">
          <hite-radio-group v-model="params.version"
            :options="[{ value: 1, label: 'v1' }, { value: 2, label: 'v2c' }, { value: 3, label: 'v3' }]" />
        </hite-form-item>
      </hite-col>

      <el-col :span="12">
        <hite-form-item label="访问凭据">
          <hite-input></hite-input>
        </hite-form-item>
      </el-col>
      <el-col :span="12" v-if="params.version != 3">
        <hite-form-item label="共同体名">
          <hite-input v-model="params.writeCommunity" maxlength="50" v-if="params.handlerType == 4"></hite-input>
          <hite-input v-model="params.readCommunity" maxlength="50" v-else></hite-input>
        </hite-form-item>
      </el-col>

      <hite-col :span="12">
        <hite-form-item label="获取方式">
          <hite-radio-group v-model="params.handlerType"
            :options="[{ value: 1, label: '获取当前值' }, { value: 2, label: '获取下一个' }, { value: 3, label: '获取表' }, { value: 4, label: '设置' }]" />
        </hite-form-item>
      </hite-col>


      <hite-col :span="12">
        <hite-form-item label="超时时间(毫秒)">
          <el-input-number v-model="params.timeout" :min="500" :max="30000" :controls="false" placeholder="请输入" style="width:100%;" />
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
import oidSelect from '@/app/components/oid/select/index.vue';
import screen from "./screen.vue";

export default {
  components: {
    samplingSelect,
    oidSelect,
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
    }
  },
  watch: {
  },
  created() {
  },
  methods: {
    validate(){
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