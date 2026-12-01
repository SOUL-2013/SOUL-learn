import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, BookOpen, Folder, Pin, Plus, Search, Trash2 } from 'lucide-react';
import { BOARDS, CLASS_LEVELS, SUBJECTS_LIST } from '../../data/sampleCurriculum';
import { useWorkspace } from '../../context/WorkspaceContext';
import { useToast } from '../../context/ToastContext';
import type { BoardType, LibraryResource } from '../../types/soul';
import { EmptyState, PageHeader } from '../../components/ui/StateViews';

export function StudentNotesPage() {
  const { notes, saveNote, deleteNote, lessons, lessonProgress, toggleLessonBookmark } = useWorkspace();
  const { showToast, confirmAction } = useToast();

  const [tab, setTab] = useState<'notes' | 'bookmarks'>('notes');
  const [search, setSearch] = useState('');
  const [folderFilter, setFolderFilter] = useState('ALL');
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [title, setTitle] = useState('');
  const [folder, setFolder] = useState('Physics');
  const [subject, setSubject] = useState('Physical Science');
  const [content, setContent] = useState('');

  const folders = useMemo(() => ['ALL', ...Array.from(new Set(notes.map((n) => n.folder)))], [notes]);

  const filteredNotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...notes]
      .sort((a, b) => Number(b.pinned) - Number(a.pinned))
      .filter((n) => {
        if (folderFilter !== 'ALL' && n.folder !== folderFilter) return false;
        if (q && !`${n.title} ${n.content} ${n.subject}`.toLowerCase().includes(q)) return false;
        return true;
      });
  }, [notes, folderFilter, search]);

  const bookmarkedLessons = lessons.filter((l) =>
    lessonProgress.some((p) => p.lessonId === l.id && p.bookmarked)
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      showToast('Title required', 'error', 'Give your note a clear title.');
      return;
    }
    await saveNote(
      {
        title: title.trim(),
        content: content.trim(),
        folder: folder.trim() || 'General',
        subject,
        pinned: false,
      },
      editingId
    );
    showToast(editingId ? 'Note updated' : 'Note created', 'success', title.trim());
    setEditingId(undefined);
    setTitle('');
    setContent('');
  };

  const handleDelete = async (id: string, noteTitle: string) => {
    const ok = await confirmAction({
      title: `Delete "${noteTitle}"?`,
      description: 'This personal study note will be permanently removed.',
      confirmLabel: 'Delete Note',
      destructive: true,
    });
    if (!ok) return;
    await deleteNote(id);
    showToast('Note deleted', 'info');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        kicker="Study Productivity"
        title="Smart Notes & Bookmark Manager"
        description="Organize personal revision notes into folders, pin key summaries, and manage bookmarked lessons."
        actions={
          <div className="inline-flex rounded-lg bg-slate-100 p-1 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setTab('notes')}
              className={`rounded-md px-3.5 py-1.5 text-xs font-semibold ${
                tab === 'notes' ? 'bg-white text-slate-900 shadow-xs dark:bg-blue-600 dark:text-white' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Smart Notes ({notes.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('bookmarks')}
              className={`rounded-md px-3.5 py-1.5 text-xs font-semibold ${
                tab === 'bookmarks' ? 'bg-white text-slate-900 shadow-xs dark:bg-blue-600 dark:text-white' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Bookmarks ({bookmarkedLessons.length})
            </button>
          </div>
        }
      />

      {tab === 'notes' ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-4 dark:border-slate-800 dark:bg-slate-900"
          >
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              {editingId ? 'Edit Note' : 'New Study Note'}
            </h2>
            <div>
              <label htmlFor="note-title" className="block text-xs font-medium text-slate-500">Title</label>
              <input
                id="note-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Snell's Law Formula"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="note-folder" className="block text-xs font-medium text-slate-500">Folder</label>
                <input
                  id="note-folder"
                  type="text"
                  value={folder}
                  onChange={(e) => setFolder(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
              <div>
                <label htmlFor="note-subject" className="block text-xs font-medium text-slate-500">Subject</label>
                <select
                  id="note-subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                >
                  {SUBJECTS_LIST.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="note-content" className="block text-xs font-medium text-slate-500">Content</label>
              <textarea
                id="note-content"
                rows={5}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write concise study notes..."
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                <Plus className="h-4 w-4" />
                {editingId ? 'Update Note' : 'Save Note'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(undefined);
                    setTitle('');
                    setContent('');
                  }}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium dark:border-slate-700"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="space-y-4 lg:col-span-8">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search notes..."
                  aria-label="Search notes"
                  className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {folders.map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFolderFilter(f)}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
                      folderFilter === f
                        ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/50 dark:text-blue-300'
                        : 'border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                    }`}
                  >
                    <Folder className="h-3.5 w-3.5" /> {f}
                  </button>
                ))}
              </div>
            </div>

            {filteredNotes.length === 0 ? (
              <EmptyState title="No notes found" description="Create your first study note using the form on the left." />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {filteredNotes.map((n) => (
                  <article
                    key={n.id}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-medium text-slate-500">
                          {n.folder} · {n.subject}
                        </p>
                        <button
                          type="button"
                          aria-label={n.pinned ? `Unpin ${n.title}` : `Pin ${n.title}`}
                          onClick={() =>
                            void saveNote(
                              {
                                title: n.title,
                                content: n.content,
                                folder: n.folder,
                                subject: n.subject,
                                pinned: !n.pinned,
                              },
                              n.id
                            )
                          }
                          className={`rounded p-1 ${n.pinned ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 hover:text-slate-700'}`}
                        >
                          <Pin className="h-4 w-4" />
                        </button>
                      </div>
                      <h3 className="mt-1 text-base font-bold text-slate-900 dark:text-white">{n.title}</h3>
                      <p className="mt-2 whitespace-pre-line text-sm text-slate-600 dark:text-slate-300">{n.content}</p>
                    </div>
                    <div className="mt-4 flex items-center justify-end gap-3 border-t border-slate-200 pt-3 text-xs dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(n.id);
                          setTitle(n.title);
                          setFolder(n.folder);
                          setSubject(n.subject);
                          setContent(n.content);
                        }}
                        className="font-semibold text-blue-600 hover:underline dark:text-blue-400"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${n.title}`}
                        onClick={() => void handleDelete(n.id, n.title)}
                        className="inline-flex items-center gap-1 font-semibold text-rose-600 hover:underline"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : bookmarkedLessons.length === 0 ? (
        <EmptyState
          title="No bookmarked lessons yet"
          description="Open any lesson and click Bookmark to save quick links here."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {bookmarkedLessons.map((lesson) => (
            <div
              key={lesson.id}
              className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <p className="text-xs text-slate-500">
                  {lesson.board} · Class {lesson.classLevel} · {lesson.subject}
                </p>
                <Link
                  to={`/student/lessons/${lesson.id}`}
                  className="mt-1 block text-base font-bold text-slate-900 hover:text-blue-600 dark:text-white"
                >
                  {lesson.title}
                </Link>
              </div>
              <button
                type="button"
                aria-label={`Remove bookmark for ${lesson.title}`}
                onClick={() => void toggleLessonBookmark(lesson)}
                className="rounded-lg border border-slate-200 p-2 text-blue-600 hover:bg-slate-50 dark:border-slate-700"
              >
                <Bookmark className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function StudentLibraryPage() {
  const { libraryResources } = useWorkspace();
  const [board, setBoard] = useState<BoardType | 'ALL'>('ALL');
  const [classLevel, setClassLevel] = useState<number | 'ALL'>('ALL');
  const [fileType, setFileType] = useState('ALL');
  const [search, setSearch] = useState('');
  const [selectedResource, setSelectedResource] = useState<LibraryResource | null>(null);
  const [historyIds, setHistoryIds] = useState<string[]>([]);

  const filtered = libraryResources.filter((r) => {
    if (board !== 'ALL' && r.board !== board) return false;
    if (classLevel !== 'ALL' && r.classLevel !== classLevel) return false;
    if (fileType !== 'ALL' && r.fileType !== fileType) return false;
    if (search.trim() && !`${r.title} ${r.subject} ${r.author} ${r.description}`.toLowerCase().includes(search.toLowerCase())) {
      return false;
    }
    return true;
  });

  const openResource = (res: LibraryResource) => {
    setSelectedResource(res);
    setHistoryIds((prev) => [res.id, ...prev.filter((id) => id !== res.id)].slice(0, 6));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        kicker="SOUL Digital Library"
        title="Open & Authorized Reference Library"
        description="Search open-licensed notes, diagrams, and study guides organized by board, class, and subject."
      />

      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-4 dark:border-slate-800 dark:bg-slate-900">
        <input
          type="search"
          aria-label="Search library"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search books, PDFs, diagrams..."
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
        />
        <select
          aria-label="Filter library by board"
          value={board}
          onChange={(e) => setBoard(e.target.value as BoardType | 'ALL')}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
        >
          <option value="ALL">All Boards</option>
          {BOARDS.map((b) => (
            <option key={b} value={b}>{b}</option>
          ))}
        </select>
        <select
          aria-label="Filter library by class"
          value={classLevel}
          onChange={(e) => setClassLevel(e.target.value === 'ALL' ? 'ALL' : Number(e.target.value))}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
        >
          <option value="ALL">All Classes</option>
          {CLASS_LEVELS.map((c) => (
            <option key={c} value={c}>Class {c}</option>
          ))}
        </select>
        <select
          aria-label="Filter library by type"
          value={fileType}
          onChange={(e) => setFileType(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
        >
          <option value="ALL">All Types</option>
          <option value="PDF">PDF</option>
          <option value="Book">Book</option>
          <option value="Notes">Notes</option>
          <option value="Diagram">Diagram</option>
          <option value="Video">Video</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="No library items match" description="Try broadening your search filters." />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
                  {item.fileType} · {item.board} · Class {item.classLevel} · {item.subject}
                </p>
                <h2 className="mt-1 text-base font-bold text-slate-900 dark:text-white">{item.title}</h2>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{item.description}</p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-3 text-xs text-slate-500 dark:border-slate-800">
                <span>{item.author} · {item.licenseType}</span>
                <button
                  type="button"
                  onClick={() => openResource(item)}
                  className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:underline dark:text-blue-400"
                >
                  <BookOpen className="h-3.5 w-3.5" /> Open Reader
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {selectedResource && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
              {selectedResource.fileType} · {selectedResource.board} · Class {selectedResource.classLevel}
            </p>
            <h2 className="mt-1 text-xl font-bold text-slate-900 dark:text-white">{selectedResource.title}</h2>
            <p className="mt-1 text-xs text-slate-500">
              Author: {selectedResource.author} · License: {selectedResource.licenseType}
            </p>
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
              {selectedResource.previewContent}
            </div>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedResource(null)}
                className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white dark:bg-blue-600"
              >
                Close Reader
              </button>
            </div>
          </div>
        </div>
      )}

      {historyIds.length > 0 && (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Recently opened: {historyIds.map((id) => libraryResources.find((r) => r.id === id)?.title).filter(Boolean).join(' · ')}
        </p>
      )}
    </div>
  );
}
