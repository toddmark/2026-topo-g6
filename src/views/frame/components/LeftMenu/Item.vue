<template>  
  <el-menu-item :data-item="JSON.stringify(item)" :index="item.name" class="leaf-item">
    <img :src="'ops/api/v1/icon/download/' + item.icon" class="menu-text text-svg" v-if="level === 2 && item.icon" />
    <span class="menu-text text-title">{{ item.title }}</span>
  </el-menu-item>
</template>

<script>
  export default {
    name: 'MenuItem',
    props: {
      item:{
        type: Object
      },
      level: {
        type: Number,
        default: 2
      }
    },
    data(){
      return {
      }
    },
    watch:{
    },
    methods: {
    }
  }
</script>
