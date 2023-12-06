<template>
    <component :is="componentName" :ref="componentName" :config="config" v-on="$listeners"></component>
</template>
<script src="./index.js"></script>