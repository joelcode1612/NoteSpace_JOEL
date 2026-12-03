<script setup>
import { ref } from 'vue'
import { FileText, Pin, MoreHorizontal, Pencil, Copy, Trash2 } from 'lucide-vue-next'
const props = defineProps({ note: { type: Object, required: true }, list: Boolean })
const emit = defineEmits(['edit', 'pin', 'duplicate', 'delete'])
const menu = ref(null)
function action(name) { if (menu.value) menu.value.open = false; emit(name, props.note) }
function dateLabel(value) {
  const date = new Date(value.includes('T') ? value : value.replace(' ', 'T') + 'Z')
  return Number.isNaN(date.valueOf()) ? value : date.toLocaleString(undefined, { month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false })
}
</script>
<template>
  <article class="note-card" :class="{ 'list-card': list }">
    <div class="card-top">
      <span class="note-icon"><FileText :size="16" :stroke-width="1.7" /></span>
      <div class="card-actions">
        <button v-if="note.is_pinned" class="icon-button pinned" title="Unpin note" aria-label="Unpin note" @click="action('pin')"><Pin :size="16" /></button>
        <details ref="menu" class="action-menu" @keydown.esc.stop="menu.open = false" @focusout="e => { if (!e.currentTarget.contains(e.relatedTarget)) menu.open = false }">
          <summary class="icon-button" :aria-label="`Actions for ${note.title}`"><MoreHorizontal :size="19" /></summary>
          <div class="popover">
            <button @click="action('edit')"><Pencil :size="15" /> Edit note</button>
            <button @click="action('pin')"><Pin :size="15" /> {{ note.is_pinned ? 'Unpin note' : 'Pin note' }}</button>
            <button @click="action('duplicate')"><Copy :size="15" /> Duplicate</button>
            <div class="menu-divider"></div>
            <button class="danger-text" @click="action('delete')"><Trash2 :size="15" /> Delete note</button>
          </div>
        </details>
      </div>
    </div>
    <button class="note-content" @click="action('edit')">
      <h2>{{ note.title }}</h2><p>{{ note.content }}</p>
    </button>
    <div class="card-footer"><span class="metadata-pill">{{ note.is_pinned ? 'Pinned' : 'Note' }}</span><time class="font-mono" :datetime="note.updated_at">{{ dateLabel(note.updated_at) }}</time></div>
  </article>
</template>
