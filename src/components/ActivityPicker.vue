<template>
    <div class="relative">
        <label for="activity" class="block text-sm font-medium text-gray-700">Activity</label>
        <div class="relative mt-1">
            <svg class="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 transform text-gray-400"
                 viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
                <circle cx="10.5" cy="10.5" r="6.5"/>
                <path d="m16 16 4 4" stroke-linecap="round"/>
            </svg>
            <input id="activity"
                   ref="input"
                   v-model="inputText"
                   :placeholder="isOpen && selectedLabel ? selectedLabel : 'Search activities…'"
                   :aria-expanded="isOpen ? 'true' : 'false'"
                   :aria-controls="isOpen ? 'activity-options' : null"
                   :aria-activedescendant="activeOptionId"
                   autocomplete="off"
                   role="combobox"
                   aria-autocomplete="list"
                   type="text"
                   :class="selectedLabel ? 'pr-20' : 'pr-10'"
                   class="appearance-none block w-full rounded-md border border-gray-300 py-2 pl-10 text-gray-900
                          shadow-sm placeholder-gray-500 focus:outline-none focus:border-indigo-500
                          focus:ring-indigo-500 sm:text-sm"
                   @focus="open"
                   @click="open"
                   @blur="close"
                   @keydown.down.prevent="moveHighlight(1)"
                   @keydown.up.prevent="moveHighlight(-1)"
                   @keydown.enter.prevent="chooseHighlighted"
                   @keydown.esc="close">
            <button v-if="selectedLabel"
                    type="button"
                    aria-label="Clear activity"
                    class="absolute inset-y-0 right-10 flex items-center px-2 text-gray-500 hover:text-indigo-700"
                    @mousedown.prevent
                    @click="clear">
                <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                     stroke-width="1.75" aria-hidden="true">
                    <path d="m6 6 12 12M18 6 6 18" stroke-linecap="round"/>
                </svg>
            </button>
            <button type="button"
                    tabindex="-1"
                    :aria-label="isOpen ? 'Hide activities' : 'Show activities'"
                    class="absolute inset-y-0 right-0 flex items-center rounded-r-md px-3 text-gray-500 hover:text-indigo-700"
                    @mousedown.prevent
                    @click="toggle">
                <svg class="h-5 w-5 transform" :class="{ 'rotate-180': isOpen }"
                     viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
                    <path d="m6 9 6 6 6-6" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
            </button>
        </div>

        <div v-if="isOpen" class="absolute z-10 mt-1 w-full overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg">
            <ul id="activity-options" ref="options" role="listbox" aria-label="Activities"
                class="relative max-h-64 overflow-y-auto py-1">
                <li v-for="(activity, index) in matches"
                    :id="optionId(activity)"
                    :key="activity.id"
                    role="option"
                    :aria-selected="activity.id === value ? 'true' : 'false'"
                    class="flex cursor-pointer items-center justify-between gap-3 px-3 py-2.5 text-sm hover:bg-indigo-50"
                    :class="index === highlightedIndex ? 'bg-indigo-50 text-indigo-900' : 'text-gray-800'"
                    @mousedown.prevent
                    @click="choose(activity)">
                    <span>{{ activity.type }}</span>
                    <svg v-if="activity.id === value" class="h-4 w-4 flex-none text-indigo-600"
                         viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                        <path d="m5 12 4 4L19 6" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </li>
            </ul>
            <p v-if="matches.length === 0" role="status" class="px-3 pb-3 text-sm text-gray-600">
                No activities match your search.
            </p>
        </div>
    </div>
</template>

<script>
export default {
    name: 'ActivityPicker',

    props: {
        activities: { type: Array, required: true },
        value: { type: Number, required: true }
    },

    data() {
        return {
            isOpen: false,
            query: '',
            highlightedIndex: -1
        };
    },

    computed: {
        inputText: {
            get() {
                return this.isOpen ? this.query : this.selectedLabel;
            },

            set(query) {
                this.query = query;
                this.open();
                this.highlightedIndex = this.matches.length ? 0 : -1;
                this.scrollToHighlight();
            }
        },

        selectedLabel() {
            const selected = this.activities.find(activity => activity.id === this.value && activity.id > 0);
            return selected ? selected.type : '';
        },

        matches() {
            const words = this.query.toLowerCase().replace(/-/g, ' ').trim().split(/\s+/);

            return this.activities.filter(activity => {
                if (activity.id === 0) return false;

                const label = activity.type.toLowerCase().replace(/-/g, ' ');
                const strengthTraining = label.includes('weight lifting') ? ' strength training' : '';
                const searchableLabel = label + strengthTraining + ' ' + (activity.searchTerms || '');
                return words.every(word => searchableLabel.includes(word));
            });
        },

        activeOptionId() {
            const activity = this.matches[this.highlightedIndex];
            return this.isOpen && activity ? this.optionId(activity) : null;
        }
    },

    methods: {
        optionId(activity) {
            return 'activity-option-' + activity.id;
        },

        open() {
            if (this.isOpen) return;

            this.isOpen = true;
            this.highlightedIndex = this.matches.findIndex(activity => activity.id === this.value);
            this.scrollToHighlight();
        },

        close() {
            this.isOpen = false;
            this.query = '';
            this.highlightedIndex = -1;
            this.$nextTick(() => {
                const input = this.$refs.input;
                if (input && document.activeElement === input) input.select();
            });
        },

        toggle() {
            if (this.isOpen) {
                this.close();
                return;
            }

            this.$refs.input.focus();
            this.open();
        },

        clear() {
            this.$emit('input', 0);
            this.close();
            this.$refs.input.focus();
            this.open();
            this.highlightedIndex = -1;
        },

        moveHighlight(direction) {
            this.open();
            if (this.matches.length === 0) return;

            const lastIndex = this.matches.length - 1;
            if (this.highlightedIndex === -1) {
                this.highlightedIndex = direction > 0 ? 0 : lastIndex;
            } else {
                this.highlightedIndex = Math.min(lastIndex, Math.max(0, this.highlightedIndex + direction));
            }

            this.scrollToHighlight();
        },

        scrollToHighlight() {
            this.$nextTick(() => {
                const list = this.$refs.options;
                const option = list && list.children[this.highlightedIndex];
                if (!option) return;

                const bottom = option.offsetTop + option.offsetHeight;
                if (option.offsetTop < list.scrollTop) {
                    list.scrollTop = option.offsetTop;
                } else if (bottom > list.scrollTop + list.clientHeight) {
                    list.scrollTop = bottom - list.clientHeight;
                }
            });
        },

        chooseHighlighted() {
            if (!this.isOpen) {
                this.open();
                return;
            }

            const activity = this.matches[this.highlightedIndex];
            if (activity) this.choose(activity);
        },

        choose(activity) {
            this.$emit('input', activity.id);
            this.close();
        }
    }
};
</script>
