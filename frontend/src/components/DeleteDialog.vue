<script setup>
import { onMounted, ref } from 'vue'
import { Trash2, X } from 'lucide-vue-next'
const props = defineProps({ note: Object, busy: Boolean, error: String })
const emit = defineEmits(['close', 'confirm'])
const dialog = ref(null)
onMounted(() => dialog.value.showModal())
function close() { if (!props.busy) emit('close') }
</script>
<template>
  <dialog aria-labelledby="delete-title" ref="dialog" class="dialog small-dialog" @cancel.prevent="close" @click.self="close">
    <div class="dialog-inner"><header class="dialog-header"><span class="delete-icon"><Trash2 :size="19" /></span><div class="flex-1"><h2 id="delete-title">Delete note?</h2><p>This action cannot be undone.</p></div><button class="icon-button" aria-label="Close" :disabled="busy" @click="close"><X :size="19" /></button></header>
      <div class="dialog-body"><p>Permanently delete <strong class="text-heading break-all">“{{ note.title }}”</strong>? The note and its content will be removed.</p><p v-if="error" class="danger-text" role="alert">{{ error }}</p></div>
      <footer class="dialog-footer justify-end"><button autofocus class="secondary-button" :disabled="busy" @click="close">Cancel</button><button class="danger-button" :disabled="busy" @click="emit('confirm')">{{ busy ? 'Deleting…' : 'Delete note' }}</button></footer>
    </div>
  </dialog>
</template>
