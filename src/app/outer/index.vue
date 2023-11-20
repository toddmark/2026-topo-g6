<template>
     <frame-panel :url="url" width="100%" height="100%"></frame-panel>
</template>

<script>
  import framePanel from '@/app/outer/frame-panel'
  export default {
    components:{
      framePanel
    },
    name: "outer-page",
    data () {
      return {
        content: ''
      }
    },
    mounted () {
      let action = this.$route.query.action;
      let id = this.$route.query.id;
      let params = {}
      if(action == 'edit' && !this.url){
        params.id = id
        params.resourceType = JSON.parse(localStorage.getItem('nodeData')).name
        params.action = 'edit'
        this.$toPage({name: "ciDbEdit",params, query: params});
      }
       if(action == 'view' && !this.url){
        params.id = id
        params.resourceType = JSON.parse(localStorage.getItem('nodeData')).name
        params.action = 'view'
        params.url = ''
        this.$toPage({name: "performanceView",params, query: params});
      }
       if(action == 'add' && !this.url){
        params.id = id
        params.resourceType = JSON.parse(localStorage.getItem('nodeData')).name
        params.action = 'add'
        this.$toPage({name: "ciDbAdd",params, query: params});
      }
    },
    methods:{

    },
    computed:{
      resourceType(){
        return this.$route.query.resourceType
      },
      action(){
        return this.$route.query.action
      },
      url(){
        return this.$route.meta.url
      },
      id(){
        return this.$route.query.id
      }
    },
    watch:{

    }
  }
</script>

<style>
  .codesql {
    font-size: 11pt;
    font-family: Consolas, Menlo, Monaco, Lucida Console, Liberation Mono, DejaVu Sans Mono, Bitstream Vera Sans Mono, Courier New, monospace, serif;
  }
</style>
