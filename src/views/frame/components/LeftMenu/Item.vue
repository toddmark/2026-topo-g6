<template>
  <el-menu-item :class="{ 'enable-open-tab': enableOpenTab }" :index="item.name" @click="toPage({ item })" v-if="showLeft">
    <div class="mask" @click="(e) => clickMask({ e, item })"></div>
    <hite-img :code="item.icon" class="menu-text text-svg"
      style="transform: translateX(-200px);"
      :style="item.name === activeName? 'filter: drop-shadow(#39ADFF 200px 0)': 'filter: drop-shadow(#262626 200px 0)'"
      v-if="level === 2 && item.icon && $$theme == 'light'" />
      <hite-img :code="item.icon" class="menu-text text-svg"
      style="transform: translateX(-200px);"
      :style="item.name === activeName? 'filter: drop-shadow(#FFFFFF 200px 0)': 'filter: drop-shadow(#B0B6C8 200px 0)'"
      v-else-if="level === 2 && item.icon" />
    <span class="menu-text text-title">{{ item.title }}</span>
  </el-menu-item>
  <el-tooltip v-else-if="!showLeft && level === 2" class="item" :effect="$$theme" :content="item.title" placement="right" :enterable="false">
    <el-menu-item :class="{ 'enable-open-tab': enableOpenTab }" class="el-menu-item-hide-left" :index="item.name" @click="toPage({ item })">
      <div class="mask" @click="(e) => clickMask({ e, item })"></div>
      <hite-img :code="item.icon" class="menu-text text-svg"
        style="transform: translateX(-200px);"
        :style="item.name === activeName? 'filter: drop-shadow(#39ADFF 200px 0)': 'filter: drop-shadow(#262626 200px 0)'"
        v-if="$$theme == 'light'" />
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

      }
    },
    computed: {
      showLeft() {
        return store.getters.showLeftMenu
      },
      enableOpenTab() {
        const { item } = this;
        return item.type === "outer" && item.parameters.enableOpenTab;
      },
    },
    watch:{
    },
    mounted() {

    },
    methods: {
      toPage({ item: data }) {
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
      clickMask({ e, item: data }) {
        const { enableOpenTab } = data.parameters;

        if (enableOpenTab) {
          window.open(data.path, "_blank");
        }

        e.target.parentNode.blur();
        e.stopPropagation();
        e.preventDefault();
      }
    }
  }
</script>
<style lang="scss" scoped>
.mask {
  display: none;
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 11;
}
.enable-open-tab {
  position: relative;
  .mask {
    display: block;
  }
}
</style>
