<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { FileText, Plus, Search, Pin, Clock3, PanelLeftClose, PanelLeftOpen, LayoutGrid, List, ChevronDown, X, CheckCircle2, AlertCircle, Menu, SearchX, RefreshCw } from 'lucide-vue-next'
import NoteCard from './components/NoteCard.vue'
import NoteEditor from './components/NoteEditor.vue'
import DeleteDialog from './components/DeleteDialog.vue'
import { notesApi } from './services/notesApi.js'

const notes = ref([]), loading = ref(true), loadError = ref(''), query = ref(''), filter = ref('all'), sort = ref('updated'), layout = ref('grid')
const collapsed = ref(false), mobileOpen = ref(false), searchInput = ref(null), editor = ref(null), deleting = ref(null), busy = ref(false), dialogError = ref(''), toast = ref(null)
let toastTimer
const filters = [{ id: 'all', label: 'All notes', mobile: 'All', icon: FileText }, { id: 'pinned', label: 'Pinned', mobile: 'Pinned', icon: Pin }, { id: 'recent', label: 'Recent', mobile: 'Recent', icon: Clock3 }]
function timestamp(value) { return new Date(value.includes('T') ? value : value.replace(' ', 'T') + 'Z').getTime() || 0 }
function recent(note) { return Date.now() - timestamp(note.updated_at) <= 7 * 86400000 }
const counts = computed(() => ({ all: notes.value.length, pinned: notes.value.filter(n => n.is_pinned).length, recent: notes.value.filter(recent).length }))
const heading = computed(() => ({ all: 'All notes', pinned: 'Pinned notes', recent: 'Recent notes' })[filter.value])
const visible = computed(() => {
  const term = query.value.trim().toLowerCase()
  return notes.value.filter(n => (filter.value !== 'pinned' || n.is_pinned) && (filter.value !== 'recent' || recent(n)) && (!term || `${n.title}\n${n.content}`.toLowerCase().includes(term))).sort((a, b) => {
    if (sort.value === 'title') return a.title.localeCompare(b.title)
    if (sort.value === 'created') return timestamp(b.created_at) - timestamp(a.created_at) || b.id - a.id
    if (sort.value === 'oldest') return timestamp(a.updated_at) - timestamp(b.updated_at) || a.id - b.id
    return Number(b.is_pinned) - Number(a.is_pinned) || timestamp(b.updated_at) - timestamp(a.updated_at) || b.id - a.id
  })
})
function notify(message, error = false) { clearTimeout(toastTimer); toast.value = { message, error }; toastTimer = setTimeout(() => toast.value = null, 4500) }
async function load() { loading.value = true; loadError.value = ''; try { notes.value = await notesApi.list() } catch (e) { loadError.value = e.message } finally { loading.value = false } }
function selectFilter(id) { filter.value = id; mobileOpen.value = false }
function openEditor(note = null) { dialogError.value = ''; editor.value = { note } }
function askDelete(note) { dialogError.value = ''; deleting.value = note }
function replaceNote(note) { notes.value = [note, ...notes.value.filter(n => n.id !== note.id)] }
async function save(payload) {
  if (busy.value) return
  busy.value = true; dialogError.value = ''
  try { const existing = editor.value.note; const saved = existing ? await notesApi.update(existing.id, payload) : await notesApi.create(payload); replaceNote(saved); editor.value = null; if (!existing) { filter.value = 'all'; query.value = '' } notify(existing ? 'Changes saved' : 'Note created') } catch (e) { dialogError.value = e.message } finally { busy.value = false }
}
async function remove() { if (busy.value) return; busy.value = true; dialogError.value = ''; try { const id = deleting.value.id; await notesApi.remove(id); notes.value = notes.value.filter(n => n.id !== id); deleting.value = null; notify('Note deleted') } catch (e) { dialogError.value = e.message } finally { busy.value = false } }
async function pin(note) { if (busy.value) return; busy.value = true; try { replaceNote(await notesApi.update(note.id, { title: note.title, content: note.content, is_pinned: !note.is_pinned })); notify(note.is_pinned ? 'Note unpinned' : 'Note pinned') } catch (e) { notify(e.message, true) } finally { busy.value = false } }
async function duplicate(note) { if (busy.value) return; busy.value = true; try { replaceNote(await notesApi.create({ title: `${note.title.slice(0, 113)} (copy)`, content: note.content })); filter.value = 'all'; query.value = ''; notify('Note duplicated') } catch (e) { notify(e.message, true) } finally { busy.value = false } }
function keyboard(e) { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && !editor.value && !deleting.value) { e.preventDefault(); searchInput.value?.focus() } if (e.key === 'Escape') mobileOpen.value = false }
onMounted(() => { load(); window.addEventListener('keydown', keyboard) })
onUnmounted(() => { window.removeEventListener('keydown', keyboard); clearTimeout(toastTimer) })
</script>
<template>
  <div class="workspace" :class="{ collapsed }">
    <a class="skip-link" href="#main-content">Skip to notes</a>
    <button v-if="mobileOpen" class="mobile-overlay" aria-label="Close navigation" @click="mobileOpen = false"></button>
    <aside class="sidebar" :class="{ 'mobile-open': mobileOpen }" aria-label="Workspace navigation">
      <div class="brand-row"><div class="brand"><span class="brand-mark"><FileText :size="19" :stroke-width="1.8" /></span><span class="brand-name">NoteSpace</span></div><button class="icon-button desktop-collapse" :aria-label="collapsed ? 'Expand sidebar' : 'Collapse sidebar'" @click="collapsed = !collapsed"><component :is="collapsed ? PanelLeftOpen : PanelLeftClose" :size="18" /></button><button class="icon-button mobile-close" aria-label="Close menu" @click="mobileOpen = false"><X :size="20" /></button></div>
      <button class="primary-button sidebar-new" @click="openEditor(); mobileOpen = false"><Plus :size="19" /><span>New note</span></button>
      <div class="nav-label">Workspace</div>
      <nav class="nav-items"><button v-for="item in filters" :key="item.id" :class="{ active: filter === item.id }" :aria-current="filter === item.id ? 'page' : undefined" :title="item.label" @click="selectFilter(item.id)"><component :is="item.icon" :size="17" :stroke-width="1.8" /><span>{{ item.label }}</span><span class="nav-count font-mono">{{ counts[item.id] }}</span></button></nav>
      <div class="sidebar-footer"><span class="workspace-avatar">NS</span><div class="workspace-label"><strong>Personal workspace</strong><span>Note management</span></div></div>
    </aside>
    <div class="main-shell">
      <header class="topbar"><button class="icon-button mobile-menu" aria-label="Open menu" @click="mobileOpen = true"><Menu :size="22" /></button><div class="breadcrumbs"><span>Workspace</span><span class="breadcrumb-slash">/</span><strong>Notes</strong></div><div class="mobile-brand">NoteSpace</div><div class="search-field"><Search :size="17" /><input ref="searchInput" v-model="query" placeholder="Search notes…" aria-label="Search notes" /><button v-if="query" class="icon-button clear-search" aria-label="Clear search" @click="query = ''"><X :size="16" /></button><kbd v-else>Ctrl K</kbd></div><div class="topbar-end"><span class="workspace-indicator"><i></i> Workspace</span></div></header>
      <main id="main-content" class="main-content">
        <div class="page-intro"><div><div class="eyebrow"><span class="eyebrow-dot"></span> YOUR WORKSPACE</div><h1>{{ heading }}</h1><p>{{ filter === 'recent' ? 'Notes updated in the last seven days.' : filter === 'pinned' ? 'Keep your important ideas close.' : 'A little space for everything on your mind.' }}</p></div></div>
        <div class="mobile-filters" aria-label="Filter notes"><button v-for="item in filters" :key="item.id" :class="{ active: filter === item.id }" :aria-pressed="filter === item.id" @click="selectFilter(item.id)">{{ item.mobile }}</button></div>
        <div class="toolbar"><span class="note-count">{{ visible.length }} {{ visible.length === 1 ? 'note' : 'notes' }}<span v-if="query"> found</span></span><div class="toolbar-actions"><label class="sort-control"><select v-model="sort" aria-label="Sort notes"><option value="updated">Last modified</option><option value="created">Newest created</option><option value="oldest">Oldest modified</option><option value="title">Title A–Z</option></select><ChevronDown :size="14" /></label><div class="view-toggle" aria-label="View mode"><button :class="{ active: layout === 'grid' }" :aria-pressed="layout === 'grid'" aria-label="Grid view" @click="layout = 'grid'"><LayoutGrid :size="17" /></button><button :class="{ active: layout === 'list' }" :aria-pressed="layout === 'list'" aria-label="List view" @click="layout = 'list'"><List :size="19" /></button></div></div></div>
        <div v-if="loading" class="notes-grid" aria-busy="true" aria-label="Loading notes"><div v-for="i in 6" :key="i" class="skeleton-card"><div></div><div></div><div></div></div></div>
        <div v-else-if="loadError" class="empty-state" role="alert"><AlertCircle :size="42" :stroke-width="1.2" /><h2>Unable to load notes</h2><p>{{ loadError }}. Make sure the backend is running.</p><button class="secondary-button" @click="load"><RefreshCw :size="16" /> Try again</button></div>
        <div v-else-if="!visible.length" class="empty-state"><div class="empty-illustration"><component :is="query ? SearchX : filter === 'pinned' ? Pin : FileText" :size="48" :stroke-width="1.15" /></div><h2>{{ query ? 'No matching notes' : filter === 'pinned' ? 'No pinned notes' : filter === 'recent' ? 'No recent notes' : 'No notes yet' }}</h2><p>{{ query ? 'Try searching with a different keyword.' : filter === 'pinned' ? 'Pin an existing note to find it here.' : filter === 'recent' ? 'Create or update a note to see it here.' : 'Give your ideas a place to live. Create your first note.' }}</p><button v-if="query" class="secondary-button" @click="query = ''">Clear search</button><button v-else-if="filter === 'pinned'" class="secondary-button" @click="selectFilter('all')">View all notes</button><button v-else class="primary-button" @click="openEditor()"><Plus :size="18" /> Create note</button></div>
        <div v-else class="notes-grid" :class="{ 'list-mode': layout === 'list' }"><NoteCard v-for="note in visible" :key="note.id" :note="note" :list="layout === 'list'" @edit="openEditor" @pin="pin" @duplicate="duplicate" @delete="askDelete" /></div>
        <footer v-if="!loading && !loadError && visible.length" class="results-footer">Showing {{ visible.length }} of {{ notes.length }} notes</footer>
      </main>
    </div>
    <button class="fab primary-button" aria-label="Create note" @click="openEditor()"><Plus :size="26" /></button>
    <NoteEditor v-if="editor" :note="editor.note" :busy="busy" :error="dialogError" @close="editor = null" @save="save" />
    <DeleteDialog v-if="deleting" :note="deleting" :busy="busy" :error="dialogError" @close="deleting = null" @confirm="remove" />
    <Transition><div v-if="toast" class="toast" role="status"><component :is="toast.error ? AlertCircle : CheckCircle2" :size="21" :class="toast.error ? 'danger-text' : 'success-text'" /><span>{{ toast.message }}</span><button class="icon-button" aria-label="Dismiss notification" @click="toast = null"><X :size="16" /></button></div></Transition>
  </div>
</template>
