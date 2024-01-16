import formService from "@/api/form/formService";
import metaResource from "@/app/components/meta/resource/index.vue";
import metaSelect from "@/app/components/meta/select/index.vue";
import { debounce } from "lodash";

export default {
  components: {metaResource, metaSelect},
    name: 'formView',
    props: {
        name: ""
    },
    data() {
        return {
            formName: null,
            form: {
            },
            localName: this.name
        }
    },
    watch: {
      "form.label": {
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
        this.formName = this.$route.params.name
        this.getData()
    },
    methods: {
        getData() {
            formService.get(this.formName).then(res => {
                if (res.status === 200) {
                    this.form = res.data ? res.data : {}
                } else {
                    // this.$message.error(res.message);
                    this.$errorTip(res.message)
                }
            })
        },
        goback() {
            this.$router.go(-1)
        },
        goAdd() {
            this.$toPage({
                name: this.localName.replace('Detail', 'Add')
            });
        },
        goEdit() {
            this.$toPage({
                name: this.localName.replace('Detail', 'Edit'),
                params: {
                    name: this.formName
                }
            })
        }

    },
};