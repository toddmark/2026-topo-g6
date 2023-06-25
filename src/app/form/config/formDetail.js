import formService from "@/api/form/formService";

import resourceMeta from "@/app/components/resourceMeta/index.vue";
import metaSelect from "@/app/components/metaSelect/index.vue";

export default {
  components: {resourceMeta, metaSelect},
    name: 'resourceFormDetail',
    props: {
        name: ""
    },
    data() {
        return {
            name: null,
            form: {
            },
            localName: this.name
        }
    },
    created() {
        this.name = this.$route.params.name
        this.getData()
    },
    methods: {
        getData() {
            formService.queryFormByName(this.name).then(res => {
                if (res.status === 200) {
                    this.form = res.data ? res.data : {}
                } else {
                    this.$message.error(res.message);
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
                    name: this.name
                }
            })
        }

    },
};