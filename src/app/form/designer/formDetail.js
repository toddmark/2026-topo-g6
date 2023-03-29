import formService from "@/api/form/formService";

export default {
    name: 'formDetail',
    data() {
        return {
            name: null,
            form: {
            },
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
                name: 'formAdd'
            });
        },
        goEdit() {
            this.$toPage({
                name: 'formEdit',
                params: {
                    name: this.name
                }
            })
        }

    },
};