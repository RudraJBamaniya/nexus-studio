import React, { useState, useEffect } from 'react';
import { useWorkspace } from '../context/WorkspaceContext';
import { DocumentNote } from '../types';
import {
  FileText,
  Pin,
  Plus,
  Search,
  Calendar,
  Clock,
  Trash2,
  Edit3,
  Bookmark
} from 'lucide-react';

export const DocsHub: React.FC = () => {
  const {
    docs,
    members,
    createDoc,
    updateDoc,
    deleteDoc,
    activeProjectId,
    requestConfirm
  } = useWorkspace();

  const [selectedDocId, setSelectedDocId] = useState<string>(docs[0]?.id || '');
  const [docSearch, setDocSearch] = useState('');
  const [isEditorOpen, setEditorOpen] = useState(false);
  const [editingDocId, setEditingDocId] = useState<string | null>(null);

  // Form state
  const [formTitle, setFormTitle] = useState('');
  const [formTags, setFormTags] = useState('');
  const [formContent, setFormContent] = useState('');

  const displayedDocs = docs
    .filter((d) => {
      if (activeProjectId !== 'all' && d.projectId !== activeProjectId) return false;
      if (docSearch.trim()) {
        const q = docSearch.toLowerCase();
        return (
          d.title.toLowerCase().includes(q) ||
          d.content.toLowerCase().includes(q) ||
          d.tags.some((t) => t.toLowerCase().includes(q))
        );
      }
      return true;
    })
    .sort((a, b) => {
      if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
      return b.updatedAt.localeCompare(a.updatedAt);
    });

  const activeDoc = displayedDocs.find((d) => d.id === selectedDocId) || displayedDocs[0];
  const author = members.find((m) => m.id === activeDoc?.authorId);

  useEffect(() => {
    if (!isEditorOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setEditorOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isEditorOpen]);

  const calculateReadTime = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return '0 min read';
    const wordCount = trimmed.split(/\s+/).length;
    const minutes = Math.ceil(wordCount / 200);
    return `${minutes} min read`;
  };

  const renderInlineMarkdown = (text: string) => {
    const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={i} className="font-semibold text-[var(--ink-primary)]">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return (
          <code
            key={i}
            className="font-mono text-[12px] px-1 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--ink-primary)]"
          >
            {part.slice(1, -1)}
          </code>
        );
      }
      return <React.Fragment key={i}>{part}</React.Fragment>;
    });
  };

  const renderMarkdownContent = (content: string) => {
    const lines = content.split('\n');
    const blocks: React.ReactNode[] = [];
    let i = 0;
    let isFirstHeading = true;
    let pendingOrderedStart: number | null = null;

    while (i < lines.length) {
      const line = lines[i];
      const trimmed = line.trim();

      if (!trimmed) {
        i += 1;
        continue;
      }

      // Skip top-level H1 (already shown as document title)
      if (trimmed.startsWith('# ')) {
        i += 1;
        continue;
      }

      // Fenced code block (even indented inside lists)
      if (trimmed.startsWith('```')) {
        const codeLines: string[] = [];
        i += 1;
        while (i < lines.length && !lines[i].trim().startsWith('```')) {
          codeLines.push(lines[i].replace(/^\s{3}/, ''));
          i += 1;
        }
        i += 1; // skip closing fence
        blocks.push(
          <pre
            key={`code-${i}`}
            className="bg-neutral-950 text-neutral-200 font-mono text-xs p-4 rounded-md overflow-x-auto border border-neutral-800"
          >
            {codeLines.join('\n')}
          </pre>
        );
        continue;
      }

      if (trimmed.startsWith('### ')) {
        pendingOrderedStart = null;
        blocks.push(
          <h3 key={`h3-${i}`} className="text-sm font-semibold text-[var(--ink-primary)] pt-2">
            {renderInlineMarkdown(trimmed.slice(4))}
          </h3>
        );
        i += 1;
        continue;
      }

      if (trimmed.startsWith('## ')) {
        pendingOrderedStart = null;
        blocks.push(
          <h2
            key={`h2-${i}`}
            className={`text-base font-bold text-[var(--ink-primary)] ${
              isFirstHeading ? 'pt-1' : 'pt-4 border-t border-[var(--border-hairline)]'
            }`}
          >
            {renderInlineMarkdown(trimmed.slice(3))}
          </h2>
        );
        isFirstHeading = false;
        i += 1;
        continue;
      }

      // Unordered list
      if (trimmed.startsWith('- ')) {
        pendingOrderedStart = null;
        const items: { text: string; indented: boolean }[] = [];
        while (i < lines.length && lines[i].trim().startsWith('- ')) {
          items.push({
            text: lines[i].trim().slice(2),
            indented: /^\s{2,}/.test(lines[i])
          });
          i += 1;
        }
        blocks.push(
          <ul
            key={`ul-${i}`}
            className="list-disc list-inside space-y-1 pl-2 text-neutral-700 dark:text-neutral-300"
          >
            {items.map((item, lIdx) => (
              <li key={lIdx} className={item.indented ? 'pl-5' : ''}>
                {renderInlineMarkdown(item.text)}
              </li>
            ))}
          </ul>
        );
        continue;
      }

      // Ordered list item (preserves numbering across intervening fenced code blocks)
      const orderedMatch = trimmed.match(/^(\d+)\.\s+/);
      if (orderedMatch) {
        const startNum: number = pendingOrderedStart ?? Number(orderedMatch[1]);
        const items: string[] = [];
        while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
          items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
          i += 1;
        }
        pendingOrderedStart = startNum + items.length;
        blocks.push(
          <ol
            key={`ol-${i}`}
            start={startNum}
            className="list-decimal list-inside space-y-1 pl-2 text-neutral-700 dark:text-neutral-300"
          >
            {items.map((item, lIdx) => (
              <li key={lIdx}>{renderInlineMarkdown(item)}</li>
            ))}
          </ol>
        );
        continue;
      }

      // Regular paragraph
      pendingOrderedStart = null;
      const paraLines: string[] = [];
      while (
        i < lines.length &&
        lines[i].trim() !== '' &&
        !lines[i].trim().startsWith('#') &&
        !lines[i].trim().startsWith('```') &&
        !lines[i].trim().startsWith('- ') &&
        !/^\d+\.\s+/.test(lines[i].trim())
      ) {
        paraLines.push(lines[i].trim());
        i += 1;
      }
      blocks.push(<p key={`p-${i}`}>{renderInlineMarkdown(paraLines.join(' '))}</p>);
    }

    return blocks;
  };

  const openNewDocModal = () => {
    setEditingDocId(null);
    setFormTitle('');
    setFormTags('Architecture, Spec');
    setFormContent('# New Specification\n\n## Objective\nDescribe the goals and key technical constraints...\n\n## Proposal\nProposed implementation steps...');
    setEditorOpen(true);
  };

  const openEditModal = (doc: DocumentNote) => {
    setEditingDocId(doc.id);
    setFormTitle(doc.title);
    setFormTags(doc.tags.join(', '));
    setFormContent(doc.content);
    setEditorOpen(true);
  };

  const handleSaveDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;
    const tagsArray = formTags.split(',').map((t) => t.trim()).filter(Boolean);

    if (editingDocId) {
      updateDoc(editingDocId, {
        title: formTitle,
        tags: tagsArray,
        content: formContent
      });
    } else {
      const createdId = createDoc(formTitle, formContent, tagsArray, activeProjectId);
      setSelectedDocId(createdId);
    }
    setEditorOpen(false);
  };

  return (
    <div className="flex-1 flex flex-col md:flex-row min-w-0 h-full bg-white dark:bg-neutral-900 overflow-hidden">
      {/* Docs Sidebar */}
      <div className="w-full md:w-80 shrink-0 max-h-56 md:max-h-none border-b md:border-b-0 md:border-r border-neutral-200 dark:border-neutral-800 flex flex-col bg-neutral-50/50 dark:bg-neutral-950/40">
        <div className="p-3 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
          <span className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
            Specifications & RFCs
          </span>
          <button
            onClick={openNewDocModal}
            className="p-1 text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-200/50 dark:hover:bg-neutral-800 rounded transition-colors"
            title="Create Document"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* Search */}
        <div className="p-3 border-b border-neutral-200 dark:border-neutral-800">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              placeholder="Search documentation..."
              value={docSearch}
              onChange={(e) => setDocSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-md focus:outline-none focus:ring-1 focus:ring-neutral-900"
            />
          </div>
        </div>

        {/* Document Items List */}
        <div className="flex-1 overflow-y-auto divide-y divide-neutral-100 dark:divide-neutral-800/60">
          {displayedDocs.length === 0 ? (
            <div className="p-6 text-center text-xs text-neutral-400">
              No specifications match this view.
            </div>
          ) : (
            displayedDocs.map((doc) => {
              const isSelected = activeDoc?.id === doc.id;
              return (
                <button
                  key={doc.id}
                  onClick={() => setSelectedDocId(doc.id)}
                  className={`w-full text-left p-3.5 transition-colors ${
                    isSelected
                      ? 'bg-[var(--accent-soft)] ring-1 ring-inset ring-[var(--accent)]/30'
                      : 'hover:bg-[var(--bg-subtle)]/70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="text-[11px] font-mono tabular-nums text-neutral-400">
                      {doc.updatedAt}
                    </span>
                    {doc.isPinned && (
                      <Pin className="w-3 h-3 text-neutral-400 fill-neutral-400" />
                    )}
                  </div>
                  <h4 className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 line-clamp-1 mb-1">
                    {doc.title}
                  </h4>
                  {/* Zero pill metadata */}
                  <div className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">
                    {doc.tags.join(' · ')}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Document Reader */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-y-auto p-6 md:p-10 bg-white dark:bg-neutral-900">
        {activeDoc ? (
          <article className="max-w-3xl mx-auto w-full space-y-6">
            {/* Document Header */}
            <div className="border-b border-neutral-200 dark:border-neutral-800 pb-5">
              <div className="flex items-center justify-between gap-4 mb-3">
                <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                  <span>Author: {author?.name || 'Staff Contributor'}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{activeDoc.updatedAt}</span>
                  <span aria-hidden="true">·</span>
                  <span>{calculateReadTime(activeDoc.content)}</span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => updateDoc(activeDoc.id, { isPinned: !activeDoc.isPinned })}
                    className={`p-1.5 rounded transition-colors ${
                      activeDoc.isPinned
                        ? 'text-neutral-900 dark:text-neutral-100 bg-neutral-100 dark:bg-neutral-800'
                        : 'text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                    }`}
                    title={activeDoc.isPinned ? 'Unpin Document' : 'Pin Document'}
                  >
                    <Pin className={`w-4 h-4 ${activeDoc.isPinned ? 'fill-current' : ''}`} />
                  </button>
                  <button
                    onClick={() => openEditModal(activeDoc)}
                    className="p-1.5 text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded transition-colors"
                    title="Edit Document"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() =>
                      requestConfirm({
                        title: 'Delete Document?',
                        description: `Permanently delete "${activeDoc.title}" from the workspace knowledge hub.`,
                        confirmLabel: 'Delete Document',
                        destructive: true,
                        onConfirm: () => deleteDoc(activeDoc.id)
                      })
                    }
                    className="p-1.5 text-neutral-400 hover:text-rose-600 rounded transition-colors"
                    title="Delete Document"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <h1 className="text-xl md:text-2xl font-bold text-neutral-900 dark:text-neutral-100">
                {activeDoc.title}
              </h1>

              {/* Tags */}
              <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400 mt-2">
                <span>Topics:</span>
                <span>{activeDoc.tags.join(' · ')}</span>
              </div>
            </div>

            {/* Document Body (Rendered Markdown) */}
            <div className="text-sm text-neutral-800 dark:text-neutral-200 leading-relaxed space-y-4 font-sans">
              {renderMarkdownContent(activeDoc.content)}
            </div>
          </article>
        ) : (
          <div className="h-full flex items-center justify-center text-center text-neutral-400">
            <p className="text-xs">Select or create a document to read</p>
          </div>
        )}
      </div>

      {/* Edit / Create Document Modal */}
      {isEditorOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setEditorOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="bg-white dark:bg-neutral-900 rounded-lg border border-neutral-200 dark:border-neutral-800 max-w-2xl w-full p-6 shadow-2xl flex flex-col max-h-[85vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 mb-4">
              {editingDocId ? 'Edit Specification' : 'New Specification / RFC'}
            </h3>

            <form onSubmit={handleSaveDoc} className="space-y-4 flex-1 flex flex-col overflow-hidden">
              <div>
                <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                  Document Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Architecture RFC: Offline Order Reconciliation"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-md focus:outline-none focus:ring-1 focus:ring-neutral-900"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                  Tags (comma-separated)
                </label>
                <input
                  type="text"
                  placeholder="Architecture, Security, Mobile"
                  value={formTags}
                  onChange={(e) => setFormTags(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-md focus:outline-none focus:ring-1 focus:ring-neutral-900"
                />
              </div>

              <div className="flex-1 flex flex-col min-h-0">
                <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                  Content (Markdown supported)
                </label>
                <textarea
                  required
                  rows={10}
                  value={formContent}
                  onChange={(e) => setFormContent(e.target.value)}
                  className="w-full flex-1 p-3 text-xs font-mono bg-neutral-50 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-md focus:outline-none focus:ring-1 focus:ring-neutral-900 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-neutral-100 dark:border-neutral-800">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="px-3 py-1.5 text-xs text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-medium text-white bg-neutral-900 hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-950 rounded-md"
                >
                  Save Specification
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
