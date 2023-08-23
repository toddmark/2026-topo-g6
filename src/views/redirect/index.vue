<script>
export default {
  activated() {
    const { params, query } = this.$route
    const { path } = params
    if(query == null){
      query = {_refresh: 0};
    }
    if(query._refresh == null){
      query._refresh = 0;
    }else if(query._refresh){
      query._refresh ++;
    }
    this.$router.replace({ path: '/' + path, query })
  },
  render: function(h) {
    return h() // avoid warning message
  }
}
</script>
