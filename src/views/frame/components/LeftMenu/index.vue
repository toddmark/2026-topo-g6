<template>
    <el-menu class="left_menu flex-col" background-color="rgba(12, 21, 46, 1)" @open="handleOpen" @close="handleClose"
      :collapse="false">
      <!--categories会传值带MenuItem里面去  -->
      <menu-item v-for="(item, index) in categories" :key="index" :item="item">
      </menu-item>
    </el-menu>
</template>

<script>
import { mapGetters } from "vuex";
import MenuItem from "./MenuItem";
import variables from "@/styles/variables.scss";

export default {
  // cwt12.5修改点击事件后，子组件接收属性，categories遍历显示
  props:{
    categories: {
      type: Array,
      default:""
    },
    child: {
      type: Object,
      default: {}
    }
  },
  data(){
    return {
    };
  },
  components: { MenuItem },
  created() { },
  methods: {
    onSelect(v) { },
    handleOpen(val) {
      this.$router.push(val);
    },
    handleClose(val) {
      this.$router.push(val);
    },
    resetCurrent(){
      let res = this.getfirstchild(this.child);
      return this.$router.push({name:res["name"]})
    },
    // val是个object
    getfirstchild(val){
      if(val["children"]!=undefined && val["children"]!=[]){ 
        //let obj = new object
        let obj = JSON.parse(JSON.stringify(Object.assign({},val.children))) 
        // 递归也要return 
        return this.getfirstchild(obj[0])   
      }else
        return val;                                               
    }
    
  },
  watch:{
  },
  computed: {
    ...mapGetters(["permission_routes"]),
    activeMenu() {
      const route = this.$route;
      const { meta, path } = route;
      // if set path, the sidebar will highlight the path you set
      if (meta.activeMenu) {
        return meta.activeMenu;
      }
      return path;
    },
    variables() {
      return variables;
    },    
  },
};
</script>
<style lang="scss">
@import "@/styles/left-menu.scss";
</style>