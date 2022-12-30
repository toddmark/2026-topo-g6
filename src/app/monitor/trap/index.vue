<template>
    <el-form>
      <el-form-item>
        <el-input v-model="userName"/>
      </el-form-item>
    </el-form>
  </template>
  
  <script>
  
  export default {
    name: 'trap',
    computed: {
    },
    data(){
      return {
        userName: ''
      };
    },
    created() { },
    methods: {
    },
  };
  </script>