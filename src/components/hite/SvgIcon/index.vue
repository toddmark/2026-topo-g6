<template>
<el-scrollbar ref="scrollContainer" :vertical="false" class="scroll-container" @wheel.native.prevent="handleScroll">
    <slot />
</el-scrollbar>
</template>

<script>
const tagAndTagSpacing = 4 // tagAndTagSpacing

export default {
    name: 'ScrollPane',
    data() {
        return {
            left: 0
        }
    },
    methods: {
    }
}
</script>
