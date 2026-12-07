import { useCreateBlockNote } from '@blocknote/react'
import { BlockNoteView } from '@blocknote/shadcn'
import '@blocknote/shadcn/style.css'
import { useEffect, useRef } from 'react'
import { useUiStore } from '@/stores/ui.store'

/**
 * Edits content as BlockNote blocks and emits HTML, the format the API stores.
 * HTML is lossy: formats BlockNote does not support (Quill fonts, sizes, video, formulas) are dropped on save.
 */
const BlockNoteEditor = ({ value = '', onChange, placeholder = 'Write your content here...', editable = true }) => {
  const theme = useUiStore((state) => state.theme)
  const editor = useCreateBlockNote({ placeholders: { default: placeholder } })
  const lastHtml = useRef(null)

  useEffect(() => {
    if (value === lastHtml.current) return
    let cancelled = false
    const load = async () => {
      const blocks = await editor.tryParseHTMLToBlocks(value || '<p></p>')
      if (!cancelled) editor.replaceBlocks(editor.document, blocks)
    }
    load()
    return () => {
      cancelled = true
    }
  }, [value, editor])

  useEffect(
    () =>
      editor.onChange(() => {
        const html = editor.blocksToHTMLLossy(editor.document)
        lastHtml.current = html
        onChange?.(html)
      }),
    [editor, onChange]
  )

  return (
    <div className="w-full min-w-0 rounded-md border py-3 [&_.bn-editor]:min-h-48 [&_.bn-editor]:break-words">
      <BlockNoteView editor={editor} editable={editable} theme={theme} />
    </div>
  )
}

export default BlockNoteEditor
