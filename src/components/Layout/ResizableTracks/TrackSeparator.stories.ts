import type { Meta, StoryObj } from '@storybook/vue3';

import TrackSeparator from './TrackSeparator.vue';

const meta: Meta<typeof TrackSeparator> = {
    component: TrackSeparator,
};

export default meta;

type Story = StoryObj<typeof TrackSeparator>;

const containerStyle = {
    position: 'relative',
    display: 'flex',
    ['justify-content']: 'center',
    height: '250px',
    padding: '20px',
    ['background-color']: 'var(--bs-body-color)'
}

const applyInlineStyles = (styles: any) => {
    return Object.keys(styles).reduce((acc, key) => {
        return `${acc}${key}:${styles[key]};`
    }, '')
}

console.log(applyInlineStyles(containerStyle))

export const Default: Story = {
    args: {
        // Add props here
    },
    render: (args: any) => ({
        components: { TrackSeparator },
        setup() {
            return { args };
        },
        template: `<div style="${applyInlineStyles(containerStyle)}"><TrackSeparator v-bind="args" /></div>`,
    }),
};