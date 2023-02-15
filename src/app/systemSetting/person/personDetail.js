
import personService from "@/api/systemSetting/person/personService.js";

export default {
  name: 'personDetail',
  data() {
    return {
      id: null,
      form: {
      },
      activeNames: ['1'],
    }
  },
  created() {
    this.id = this.$route.params.id
    this.getData()
  },
  //路由跳转的钩子函数！！！！！！！！！
  activated(){
  },

  methods: {
    getData() {
      personService.getPersonInfo(this.id).then(res => {
        if(res.status === 200) {
          this.form = res.data? res.data: {}
        } else {
          this.$message.error(res.message);
        }
      })
    },
    goback() {
      this.$router.go(-1)
    },
    goEdit() {
      this.$toPage({
        name: 'personEdit',
        params: {
          id: this.id
        }
      }, true)
    },
  },
};