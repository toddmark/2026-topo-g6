<template>
  <el-menu-item :index="item.name" @click="toPage(item)" v-if="showLeft">
    <hite-img :code="item.icon" class="menu-text text-svg"
      style="transform: translateX(-200px);"
      :style="item.name === activeName? 'filter: drop-shadow(#39ADFF 200px 0)': 'filter: drop-shadow(#262626 200px 0)'"
      v-if="level === 2 && item.icon && theme == 'light'" />
      <hite-img :code="item.icon" class="menu-text text-svg"
      style="transform: translateX(-200px);"
      :style="item.name === activeName? 'filter: drop-shadow(#FFFFFF 200px 0)': 'filter: drop-shadow(#B0B6C8 200px 0)'"
      v-else-if="level === 2 && item.icon" />
    <span class="menu-text text-title">{{ item.title }}</span>
  </el-menu-item>
  <el-tooltip v-else-if="!showLeft && level === 2" class="item" :effect="$$theme" :content="item.title" placement="right" :enterable="false">
    <el-menu-item class="el-menu-item-hide-left" :index="item.name" @click="toPage(item)">
      <hite-img :code="item.icon" class="menu-text text-svg"
        style="transform: translateX(-200px);"
        :style="item.name === activeName? 'filter: drop-shadow(#39ADFF 200px 0)': 'filter: drop-shadow(#262626 200px 0)'"
        v-if="theme == 'light'" />
        <hite-img :code="item.icon" class="menu-text text-svg"
        style="transform: translateX(-200px);"
        :style="item.name === activeName? 'filter: drop-shadow(#FFFFFF 200px 0)': 'filter: drop-shadow(#B0B6C8 200px 0)'"
        v-else />
    </el-menu-item>
  </el-tooltip>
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
        if(data.type && data.type==="new_tab" && data.path){
          const {href} = this.$router.resolve({
            path: data.path
          });
          window.open(href, '_blank');
          this.$router.go(0);
        }else{
          this.$toPage({name: data.name})
        }
      },
    }
  }
</script>
