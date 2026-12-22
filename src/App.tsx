import { Editor } from './editor/Editor'
import { ShortcutsModal } from './editor/ShortcutsModal'
import { TemplateGallery } from './editor/TemplateGallery'
import { ToastHost } from './editor/ToastHost'
import { Workspace } from './editor/Workspace'
import { useCurrentProject, useDesignStore } from './store/useDesignStore'

export default function App() {
  const view = useDesignStore((s) => s.view)
  const galleryOpen = useDesignStore((s) => s.galleryOpen)
  const shortcutsOpen = useDesignStore((s) => s.shortcutsOpen)
  const project = useCurrentProject()

  return (
    <>
      {view === 'workspace' || !project ? <Workspace /> : <Editor />}
      {galleryOpen && <TemplateGallery />}
      {shortcutsOpen && <ShortcutsModal />}
      <ToastHost />
    </>
  )
}
