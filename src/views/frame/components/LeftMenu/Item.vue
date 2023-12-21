<template>
  <el-menu-item :index="item.name" @click="toPage(item)" v-if="showLeft">
    <img :src="'ops/api/v1/icon/download/' + item.icon" class="menu-text text-svg" 
      style="transform: translateX(-200px);"
      :style="item.name === activeName? 'filter: drop-shadow(#39ADFF 200px 0)': 'filter: drop-shadow(#262626 200px 0)'" 
      v-if="level === 2 && item.icon && theme == 'light'" />
    <img :src="'ops/api/v1/icon/download/' + item.icon" class="menu-text text-svg"
      style="transform: translateX(-200px);"
      :style="item.name === activeName? 'filter: drop-shadow(#FFFFFF 200px 0)': 'filter: drop-shadow(#B0B6C8 200px 0)'" 
      v-else-if="level === 2 && item.icon" />
    <span class="menu-text text-title">{{ item.title }}</span>
  </el-menu-item>
  <el-menu-item :index="item.name" @click="toPage(item)" v-else-if="!showLeft && level === 2">
    <hite-tooltip class="item" effect="dark" :content="item.title" placement="right">
      <img :src="'ops/api/v1/icon/download/' + item.icon" class="menu-text text-svg" 
        style="transform: translateX(-200px);"
        :style="item.name === activeName? 'filter: drop-shadow(#39ADFF 200px 0)': 'filter: drop-shadow(#262626 200px 0)'" 
        v-if="theme == 'light'" />
      <img :src="'ops/api/v1/icon/download/' + item.icon" class="menu-text text-svg"
        style="transform: translateX(-200px);"
        :style="item.name === activeName? 'filter: drop-shadow(#FFFFFF 200px 0)': 'filter: drop-shadow(#B0B6C8 200px 0)'" 
        v-else />
    </hite-tooltip>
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
      },
      activeName: {
        type: String
      }
    },
    data(){
      return {
        theme: 'dark'
      }
    },
    computed: {
      showLeft() {
        return store.getters.showLeftMenu
      }
    },
    watch:{
    },
    mounted() {
      this.theme = window.localStorage.getItem('theme') || 'dark'
      const _this = this
      window.addEventListener("setItemEvent",function(e){
        if(e.key === "theme"){
          _this.theme = e.newValue
        }
      })
    },
    methods: {
      toPage(data) {
        this.$toPage({name: data.name})
      },
    }
  }
</script>
