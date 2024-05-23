
import personService from "@/api/systemSetting/person/personService.js";
import { debounce } from "lodash";

export default {
  name: 'personDetail',
  data() {
    return {
      id: null,
      form: {
      },
    }
  },
  watch: {
    "form.name": {
      handler: debounce(function (val) {
        const { path } = this.$route;
        this.$updateVisitedView({
          path,
          subTitle: val,
        });
      }, 300),
      immediate: true,
    },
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
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    goback() {
      this.$backPage({
        to: {
          name: "person",
        },
        close: true,
      });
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
