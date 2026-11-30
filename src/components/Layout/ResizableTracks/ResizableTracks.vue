<template>
    <div
        class="d-flex w-100 p-relative"
        ref="container"
        @mouseleave="e => endMoveColumn(e)"
        @mouseup="e => endMoveColumn(e)"
        :style="containerStyle"
    >
        <template
            v-for="(track, trackIndex) of tracks"
            :key="track.name"
        >
            <div
                :class="wrapperClass"
                :style="trackWrapperStyle(track)"
            >
                <div :class="tracksClassesArray">
                    <slot :name="track.name" />
                </div>

            </div>
            <TrackSeparator
                v-if="trackIndex !== tracks.length - 1"
                @mousedown.stop.prevent="startMoveColumn($event, trackIndex)"
                @mouseup="endMoveColumn"
                @click.stop.prevent
                :row="props.rows"
                :style="getSeparatorStyle(trackIndex)"
            />
        </template>
    </div>
</template>

<script setup lang="ts">
    import { CSS } from 'src/types/Common';
    import { TrackDefinition } from 'src/types/Layout';
    import { computed, onUnmounted, PropType, ref } from 'vue';
    import TrackSeparator from './TrackSeparator.vue';

    const classBasename = 'dhc-resizable-'

    const props = withDefaults(defineProps<{
        rows?: boolean,
        trackClasses?: string | Array<string>
    }>(), {
        rows: false,
        trackClasses: ''
    });

    const wrapperClass = computed(() => classBasename + ((props.rows) ? 'row-wrapper' : 'column-wrapper'))

    const tracksClassesArray = computed(() => {
        const trackClasses = []
        trackClasses.push(classBasename + (props.rows) ? 'row' : 'column')
        if (typeof props.trackClasses === 'string') {
            return props.trackClasses.split(/\s+/);
        } else {
            return props.trackClasses;
        }
    })

    const tracks = defineModel<TrackDefinition[]>({
        required: true,
        default: () => []
    })

    const startPosition = ref(0);
    const prevColumnIndex = ref<number | null>(null);
    const nextColumnIndex = ref<number | null>(null);

    const prevStartSize = ref(0);
    const nextStartSize = ref(0);

    const prevColumn = computed(() => prevColumnIndex.value !== null ? tracks.value[prevColumnIndex.value] : null);
    const nextColumn = computed(() => nextColumnIndex.value !== null ? tracks.value[nextColumnIndex.value] : null);

    const container = ref<HTMLDivElement>();
    const totalSize = computed(() => tracks.value.reduce((acc, track) => acc + track.size, 0));

    const calculateSize = (track: TrackDefinition): number => {
        if (container.value === undefined) { return 0; }
        return (track.size / totalSize.value) * 100;
    }

    const getSeparatorStyle = (index: number) => {
        const style: CSS = {
            position: "absolute"
        }

        const val = tracks.value.slice(0, index+1).reduce((acc, track) => (calculateSize(track) + acc), 0).toFixed(4) + "%"
        console.log(val)
        if (props.rows) {
            style.top = val
        } else {
            style.left = val
        }

        return style;
    }

    const calculateSizeCss = (track: TrackDefinition): string => {
        return calculateSize(track) + '%'
    }

    const containerStyle = computed(() => {
        const style: CSS = {}

        if (props.rows) {
            style.flexDirection = "column"
            style.width = "100%";
        } else {
            style.height = "100%";
        }

        return style;
    })

    const trackWrapperStyle = (track: TrackDefinition): CSS => {
        const style: CSS = {
            position: 'relative',
            overflow: 'auto'
        }

        if (props.rows) {
            style.height = calculateSizeCss(track)
        } else {
            style.width = calculateSizeCss(track)
        }

        return style;
    }

    const getClientStart = (e: MouseEvent) => {
        return (props.rows) ? e.clientY : e.clientX;
    }

    const getContainerSize = (container: HTMLElement) => {
        return (props.rows) ? container.clientHeight : container.clientWidth
    }

    const moveListener = (e: MouseEvent) => {
        let diff = getClientStart(e) - startPosition.value;

        // Prevent resizing if the tracks are not set
        if (prevColumnIndex.value == null ||
            nextColumnIndex.value == null ||
            prevColumn.value == null ||
            nextColumn.value == null ||
            container.value == null) { return; }

        // Transform the values from pixels to track size
        const localTotalSize = totalSize.value;
        const percent = diff / getContainerSize(container.value);
        const trackWidthDiff = localTotalSize * percent;

        // Apply the new size to the left track
        let newLeftSize = prevStartSize.value + trackWidthDiff;
        if (prevColumn.value.minSize && newLeftSize < prevColumn.value.minSize) {
            newLeftSize = prevColumn.value.minSize;
        }
        if (prevColumn.value.maxSize && newLeftSize > prevColumn.value.maxSize) {
            newLeftSize = prevColumn.value.maxSize;
        }

        // Apply the new size to the right track 
        // & adjust the left track size if the right track has a min/max size
        const combinedWidth = prevColumn.value.size + nextColumn.value.size;
        let newRightSize = combinedWidth - newLeftSize;
        if (nextColumn.value.minSize && newRightSize < nextColumn.value.minSize) {
            newRightSize = nextColumn.value.minSize;
            newLeftSize = combinedWidth - newRightSize;
        }

        if (nextColumn.value.maxSize && newRightSize > nextColumn.value.maxSize) {
            newRightSize = nextColumn.value.maxSize;
            newLeftSize = combinedWidth - newRightSize;
        }

        // Update the track sizes
        tracks.value[prevColumnIndex.value].size = newLeftSize;
        tracks.value[nextColumnIndex.value].size = newRightSize;
    }

    const startMoveColumn = (e: MouseEvent, trackIndex: number) => {
        startPosition.value = getClientStart(e);
        prevColumnIndex.value = trackIndex;
        nextColumnIndex.value = trackIndex + 1;

        prevStartSize.value = tracks.value[trackIndex].size;
        nextStartSize.value = tracks.value[trackIndex + 1].size;

        window.addEventListener('mousemove', moveListener);
    }

    const endMoveColumn = (e: MouseEvent) => {
        prevColumnIndex.value = null;
        nextColumnIndex.value = null;
        window.removeEventListener('mousemove', moveListener);
    }

    onUnmounted(() => {
        window.removeEventListener('mousemove', moveListener);
    });

</script>

<style scoped>

    /* .track-separator {
        position: absolute;
    } */

    .dhc-resizable-column-wrapper {
        display: flex;
        flex-direction: row;
        height: 100%;
        position: relative;
    }

    .dhc-resizable-row-wrapper {
        display: flex;
        flex-direction: column;
        width: 100%;
        position: relative;
    }

    .dhc-resizable-column {
        height: 100%;
        max-height: 100%;
        overflow-y: auto;
    }
</style>