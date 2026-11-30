import type { Component } from 'vue';
import { CSS } from './Common';


export type TrackDefinition = {
    name: string;
    size: number;
    minSize?: number;
    maxSize?: number;
    style?: CSS;
}

export interface Node {
    id: string;
    name: string;
    children?: Node[];
}

export type ComponentLike = Component | string;