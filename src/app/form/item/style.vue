<template>
  <el-row>
    <el-row><el-col :span="16"><el-input v-model="tempKey"></el-input></el-col>
      <el-col :span="8"><el-button @click="addKey">新增</el-button></el-col></el-row>
    <el-row><el-col :span="8">样式</el-col><el-col :span="12">值</el-col></el-row>
    <template v-for="(key, index) in keys">
      <el-row :key="key">
        <el-col :span="8">
          <span>{{ key }}</span>
        </el-col>
        <el-col :span="12">
          <el-input v-model="currentValue[key]"></el-input>
        </el-col>
        <el-col :span="4">
          <el-button icon="el-icon-delete" circle @click="deleteKey(key)"></el-button>
        </el-col>
      </el-row>
    </template>
  </el-row>
</template>

<script>

export default {
  model: {
    prop: ["value"],
    event: ["change"],
  },
  props: {
    value: {}
  },
  data() {
    return {
      currentValue: null,
      keys: [],
      tempKey: "",
    };
  },
  created() {
  },
  watch: {
    value: {
      handler(val) {
        if (val == null) {
          this.currentValue = {};
        } else {
          this.currentValue = val;
        }
      },
      immediate: true
    },
    currentValue: {
      handler(val) {
        this.keys = Object.keys(val);
        this.$emit("change", val);
        this.$forceUpdate();
      },
    }
  },
  components: {},
  methods: {
    addKey(){
      if(this.tempKey != null && this.tempKey.trim().length > 0){
        this.$set(this.currentValue, this.tempKey,"");
        this.tempKey = "";
      }
    },
    deleteKey(key){
    },
  },
  computed: {
  }
};
</script>
