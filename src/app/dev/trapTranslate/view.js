import TrapTranslateBase from './base.vue'
import trapTranslateService from '@/api/dev/trapTranslateService.js';

export default {
  name: 'trapTranslateView',
  components: {
    TrapTranslateBase
  },
  data() {
    return {
      form: {

      },
      readonlyList: ["label","value","oid","version","enterprise","specificTrap"]
    }
  },
  mounted() {
    this.getData(this.$route.params.id)
  },
  computed: {},
  methods: {
    getData(id) {
      trapTranslateService.getTrapTranslate(id).then(res => {
        if (res.status === 200) {
          this.form = res.data;
        } else {
          this.$errorTip(res.message)
        }
      })
    },
    goBack() {
      this.$refs.base.checkChangedAndGo();
    },
    edit() {
      this.$toPage({
        name: 'trapTranslateEdit',
        params: {
          id: this.form.id
        }
      }, true)
    }
  }
};
