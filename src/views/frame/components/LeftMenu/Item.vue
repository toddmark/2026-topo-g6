<template>  
  <el-menu-item :data-item="JSON.stringify(item)" :index="item.name" class="leaf-item">
    <svg-icon v-if="item.icon != null && item.icon != ''" class="menu-text text-svg" :icon-class="item.icon" />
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
