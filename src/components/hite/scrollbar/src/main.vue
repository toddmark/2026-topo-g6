<template>
    <el-scrollbar
        :native="native"
        :wrapStyle="wrapStyle"
        :wrapClass="wrapClass"
        :viewClass="viewClass"
        :viewStyle="viewStyle"
        :noresize="noresize"
        :tag="tag"
    >
        <slot />
    </el-scrollbar>
</template>

<script>
export default {
    name: 'HiteScrollbar',
    props: {
        native: Boolean,
        wrapStyle: {},
        wrapClass: {},
        viewClass: {},
        viewStyle: {},
        noresize: Boolean, // 如果 container 尺寸不会发生变化，最好设置它可以优化性能
        tag: {
            type: String,
            default: 'div'
        }
    },
}
</script>
