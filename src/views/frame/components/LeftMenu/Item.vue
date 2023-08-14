<template>
  <el-menu-item :index="item.name" @click="toPage(item)" v-if="showLeft">
    <img :src="'ops/api/v1/icon/download/' + item.icon" class="menu-text text-svg"
    style="transform: translateX(-200px); filter: drop-shadow(blue 200px 0)" 
     v-if="level === 2 && item.icon" />
    <span class="menu-text text-title">{{ item.title }}</span>
  </el-menu-item>
  <el-menu-item :index="item.name" @click="toPage(item)" v-else-if="!showLeft && level === 2">
    <el-tooltip class="item" effect="dark" :content="item.title" placement="right">
      <img :src="'ops/api/v1/icon/download/' + item.icon" class="menu-text text-svg"
      style="transform: translateX(-200px); filter: drop-shadow(blue 200px 0)"  />
    </el-tooltip>
  </el-menu-item>
</template>

<script>
  import store from '@/store'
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
    computed: {
      showLeft() {
        return store.getters.showLeftMenu
      }
    },
    watch:{
    },
    methods: {
      toPage(data) {
        this.$toPage({name: data.name})
      },
    }
  }
</script>
