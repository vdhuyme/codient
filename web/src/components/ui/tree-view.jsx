import { ChevronRight, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import PermissionGuard from '@/guards/permission-guard'
import { cn } from '@/lib/utils'

const TreeNode = ({ node, depth, expanded, onToggle, selectedId, onEdit, onDelete, onAddChild }) => {
  const hasChildren = node.children?.length > 0
  const isOpen = expanded.has(node.id)

  return (
    <li>
      <div
        className={cn('hover:bg-muted flex items-center gap-2 rounded-md py-1.5 pr-2', selectedId === node.id && 'bg-muted')}
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
      >
        <Button
          variant="ghost"
          size="icon"
          className={cn('size-6', !hasChildren && 'invisible')}
          onClick={() => onToggle(node.id)}
          aria-label="Toggle"
        >
          <ChevronRight className={cn('transition-transform', isOpen && 'rotate-90')} />
        </Button>
        <span className="text-base">{node.icon || '📁'}</span>
        <button type="button" className="flex min-w-0 flex-1 items-center gap-2 text-left" onClick={() => onEdit?.(node)}>
          <span className="truncate font-medium">{node.name}</span>
          <Badge variant={node.status === 'published' ? 'default' : 'secondary'}>{node.status}</Badge>
          {hasChildren && <span className="text-muted-foreground text-xs">({node.children.length})</span>}
        </button>
        <PermissionGuard required="category.create">
          <Button variant="ghost" size="icon" title="Add child" onClick={() => onAddChild?.(node)}>
            <Plus />
          </Button>
        </PermissionGuard>
        <PermissionGuard required="category.update">
          <Button variant="ghost" size="icon" title="Edit" onClick={() => onEdit?.(node)}>
            <Pencil />
          </Button>
        </PermissionGuard>
        <PermissionGuard required="category.delete">
          <Button variant="ghost" size="icon" title="Delete" onClick={() => onDelete?.(node)}>
            <Trash2 className="text-destructive" />
          </Button>
        </PermissionGuard>
      </div>
      {hasChildren && isOpen && (
        <ul>
          {node.children.map((child) => (
            <TreeNode
              key={child.id}
              node={child}
              depth={depth + 1}
              expanded={expanded}
              onToggle={onToggle}
              selectedId={selectedId}
              onEdit={onEdit}
              onDelete={onDelete}
              onAddChild={onAddChild}
            />
          ))}
        </ul>
      )}
    </li>
  )
}

/** Recursive category tree. Clicking a node or its pencil calls onEdit; the add/delete buttons are gated by permissions. */
const TreeView = ({ data = [], onEdit, onDelete, onAddChild, selectedId, className, loading = false }) => {
  const [expanded, setExpanded] = useState(() => new Set())

  const toggle = (id) =>
    setExpanded((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })

  if (loading) {
    return (
      <div className="flex flex-col gap-2">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-9 w-full" />
        ))}
      </div>
    )
  }

  if (!data.length) {
    return <p className="text-muted-foreground py-6 text-center text-sm">No categories yet.</p>
  }

  return (
    <ul className={cn('flex flex-col gap-0.5', className)}>
      {data.map((node) => (
        <TreeNode
          key={node.id}
          node={node}
          depth={0}
          expanded={expanded}
          onToggle={toggle}
          selectedId={selectedId}
          onEdit={onEdit}
          onDelete={onDelete}
          onAddChild={onAddChild}
        />
      ))}
    </ul>
  )
}

export default TreeView
