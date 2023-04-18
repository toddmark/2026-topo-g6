<template>
    <el-tabs v-model="ac" type="card">
        <el-tab-pane :key="index" v-for="(child, index) in element.children" :label="child.label" :name="child.name">
            <form-tab-drag :value="value" :element="child" :form="form" @select="onSelect">
            </form-tab-drag>
        </el-tab-pane>
    </el-tabs>
</template>

<script>
import mixins from "../mixins.js";
import dragMixins from "../dragMixins.js";

export default {
    mixins: [mixins, dragMixins],
    components: {
    },
    props: {
        value: {},
        element: {
            required: false
        },
        form: {
            required: false,
        },
    },
    data() {
        return {
            ac: "tab_first"
        };
    },
    watch: {
    },
    methods: {
    },
    computed: {
    }
}
</script>