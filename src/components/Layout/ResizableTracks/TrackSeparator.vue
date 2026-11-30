<template>
    <div
        class="track-separator"
        :class="className"
    >
        <div class="track-separator-line"></div>
    </div>
</template>

<script setup lang="ts">
    import { computed } from 'vue';

    const props = withDefaults(defineProps<{
        row?: boolean
    }>(), {
        row: false,
    })

    const className = computed(() => props.row ? 'dhc-row-separator' : 'dhc-column-separator')
</script>

<style scoped>
    .track-separator {
        z-index: 1;
        display: flex;
        overflow: hidden;
        background-color: rgba(var(--bs-primary-rgb), 0);
        transition: background-color .5s;
    }

    .dhc-column-separator {
        height: 100%;
        width: 10px;
        cursor: col-resize;
        transform: translateX(-50%);
        justify-content: center;
    }

    .dhc-row-separator {
        width: 100%;
        height: 10px;
        cursor: row-resize;
        transform: translateY(-50%);
        align-items: center;
    }

    .track-separator:hover {
        background-color: rgba(var(--bs-primary-rgb), 0.3);
    }

    .track-separator:hover .track-separator-line {
        background-color: var(--bs-primary);
    }

    .track-separator-line {
        background-color: var(--bs-border-color);
        box-sizing: border-box;
        transition: background-color .5s;
    }

    .dhc-column-separator .track-separator-line {
        height: 100%;
        width: 1px;
        transform: translateX(-50%);
    }

    .dhc-row-separator .track-separator-line {
        width: 100%;
        height: 1px;
        transform: translateY(-50%);
    }
</style>