<script setup>
import { computed, onMounted, ref } from 'vue'
import { FilePenLine, X } from 'lucide-vue-next'
const props = defineProps({ note: Object, busy: Boolean, error: String })
const emit = defineEmits(['close', 'save'])
const dialog = ref(null)
const title = ref(props.note?.title || '')
const content = ref(props.note?.content || '')
const valid = computed(() => title.value.trim() && content.value.trim())
onMounted(() => dialog.value.showModal())
function close() { if (!props.busy) emit('close') }
function submit() { if (valid.value && !props.busy) emit('save', { title: title.value.trim(), content: content.value }) }
</script>
<template>
  <dialog aria-labelledby="editor-title" ref="dialog" class="dialog" @cancel.prevent="close" @click.self="close">
    <form @submit.prevent="submit" class="dialog-inner">
      <header class="dialog-header"><span class="note-icon"><FilePenLine :size="19" /></span><div class="flex-1"><h2 id="editor-title">{{ note ? 'Edit note' : 'Create note' }}</h2><p>{{ note ? 'Update your thoughts and ideas.' : 'A space for your next idea.' }}</p></div><button type="button" class="icon-button" aria-label="Close" :disabled="busy" @click="close"><X :size="19" /></button></header>
      <div class="dialog-body">
        <label for="note-title">Title <span class="danger-text">*</span></label>
        <input id="note-title" v-model="title" autofocus required maxlength="120" placeholder="Enter note title" :disabled="busy" />
        <label for="note-content">Content <span class="danger-text">*</span></label>
        <textarea id="note-content" v-model="content" required maxlength="20000" rows="8" placeholder="Start writing..." :disabled="busy"></textarea>
        <div class="flex justify-between text-xs text-muted"><span>Plain text</span><span class="font-mono">{{ content.length.toLocaleString() }} / 20,000</span></div>
        <p v-if="error" class="danger-text text-sm" role="alert">{{ error }}</p>
      </div>
      <footer class="dialog-footer"><span class="shortcut-hint"><kbd>Esc</kbd> to close</span><div class="flex gap-2"><button type="button" class="secondary-button" :disabled="busy" @click="close">Cancel</button><button type="submit" class="primary-button" :disabled="!valid || busy">{{ busy ? 'Saving…' : note ? 'Save changes' : 'Create note' }}</button></div></footer>
    </form>
  </dialog>
</template>
