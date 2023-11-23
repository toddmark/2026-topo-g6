
import personService from "@/api/systemSetting/person/personService.js";

export default {
  name: 'knowledgeDetail',
  data() {
    return {
      id: null,
      form: {
      },
    }
  },
  created() {
    this.id = this.$route.params.id
    this.getData()
  },
  methods: {
    getData() {
      personService.getPersonById(this.id).then(res => {
        if(res.status === 200) {
          this.form = res.data? res.data: {}
        } else {
          this.$message.error(res.message);
        }
      })
    },
    goback() {
      this.$toPage({
        name: 'knowledge'
      }, true)
    },
    goEdit() {
      this.$toPage({
        name: 'knowledgeEdit',
        params: {
          id: this.id
        }
      }, true)
    },
  },
};