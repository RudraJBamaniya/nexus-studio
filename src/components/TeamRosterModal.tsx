import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useWorkspace } from '../context/WorkspaceContext';
import { TeamMember } from '../types';
import { X, Plus, Trash2, Edit3, Check, Users } from 'lucide-react';

const AVATAR_COLORS = [
  'bg-indigo-600',
  'bg-emerald-600',
  'bg-amber-600',
  'bg-rose-600',
  'bg-sky-600',
  'bg-teal-600',
  'bg-slate-700'
];

export const TeamRosterModal: React.FC = () => {
  const {
    isTeamModalOpen,
    setTeamModalOpen,
    members,
    tasks,
    activeMemberId,
    setActiveMemberId,
    addMember,
    updateMember,
    deleteMember,
    requestConfirm
  } = useWorkspace();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [email, setEmail] = useState('');
  const [avatarBg, setAvatarBg] = useState(AVATAR_COLORS[0]);
  const [isAdding, setIsAdding] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setIsAdding(false);
    setName('');
    setRole('');
    setEmail('');
    setAvatarBg(AVATAR_COLORS[0]);
  };

  useEffect(() => {
    if (!isTeamModalOpen) {
      resetForm();
    }
  }, [isTeamModalOpen]);

  const startEdit = (m: TeamMember) => {
    setIsAdding(false);
    setEditingId(m.id);
    setName(m.name);
    setRole(m.role);
    setEmail(m.email);
    setAvatarBg(m.avatarBg);
  };

  const startAdd = () => {
    setEditingId(null);
    setName('');
    setRole('');
    setEmail('');
    setAvatarBg(AVATAR_COLORS[members.length % AVATAR_COLORS.length]);
    setIsAdding(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (editingId) {
      updateMember(editingId, {
        name: name.trim(),
        role: role.trim() || 'Team Member',
        email: email.trim(),
        avatarBg
      });
    } else {
      addMember({
        name: name.trim(),
        role: role.trim() || 'Team Member',
        email: email.trim(),
        avatarBg
      });
    }
    resetForm();
  };

  const handleRemove = (m: TeamMember) => {
    const taskCount = tasks.filter((t) => t.assigneeId === m.id).length;
    requestConfirm({
      title: `Remove ${m.name}?`,
      description:
        taskCount > 0
          ? `${taskCount} assigned task${taskCount === 1 ? '' : 's'} will be reassigned automatically to another team member.`
          : 'This member will be removed from your local workspace roster.',
      confirmLabel: 'Remove Member',
      destructive: true,
      onConfirm: () => {
        if (editingId === m.id) resetForm();
        deleteMember(m.id);
      }
    });
  };

  return (
    <AnimatePresence>
      {isTeamModalOpen && (
        <motion.div
          key="team-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14 }}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setTeamModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="team-modal-title"
        >
          <motion.div
            key="team-panel"
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 6 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-md max-w-lg w-full p-6 shadow-2xl flex flex-col max-h-[85vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-hairline)]">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[var(--accent)]" />
                <div>
                  <h3
                    id="team-modal-title"
                    className="text-sm font-semibold text-[var(--ink-primary)]"
                  >
                    Team Roster
                  </h3>
                  <p className="text-[11px] text-[var(--ink-muted)]">
                    Manage local contributors and choose who you are viewing as.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setTeamModalOpen(false)}
                className="p-1 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] rounded transition-colors"
                aria-label="Close team roster"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Members List */}
            <div className="flex-1 overflow-y-auto py-3 divide-y divide-[var(--border-hairline)]">
              {members.map((m) => {
                const count = tasks.filter((t) => t.assigneeId === m.id).length;
                const isActive = activeMemberId === m.id;
                const isEditingThis = editingId === m.id;

                if (isEditingThis) {
                  return (
                    <form key={m.id} onSubmit={handleSave} className="py-3 space-y-2.5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input
                          type="text"
                          required
                          placeholder="Full name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="px-2.5 py-1.5 text-xs bg-[var(--bg-subtle)] border border-[var(--border-strong)] rounded text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
                        />
                        <input
                          type="text"
                          placeholder="Role title"
                          value={role}
                          onChange={(e) => setRole(e.target.value)}
                          className="px-2.5 py-1.5 text-xs bg-[var(--bg-subtle)] border border-[var(--border-strong)] rounded text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
                        />
                      </div>
                      <input
                        type="email"
                        placeholder="Email address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-2.5 py-1.5 text-xs bg-[var(--bg-subtle)] border border-[var(--border-strong)] rounded text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
                      />
                      <div className="flex items-center justify-between pt-1">
                        <div className="flex items-center gap-1.5">
                          {AVATAR_COLORS.map((color) => (
                            <button
                              key={color}
                              type="button"
                              onClick={() => setAvatarBg(color)}
                              className={`w-5 h-5 rounded-full ${color} transition-transform ${
                                avatarBg === color
                                  ? 'ring-2 ring-[var(--accent)] scale-110'
                                  : 'opacity-75 hover:opacity-100'
                              }`}
                              aria-label={`Select color ${color}`}
                            />
                          ))}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={resetForm}
                            className="px-2.5 py-1 text-xs text-[var(--ink-muted)] hover:bg-[var(--bg-hover)] rounded"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="px-2.5 py-1 text-xs font-medium text-[var(--accent-ink)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] rounded"
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    </form>
                  );
                }

                return (
                  <div key={m.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-8 h-8 rounded-full ${m.avatarBg} text-white flex items-center justify-center text-xs font-semibold shrink-0`}
                      >
                        {m.initials}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-[var(--ink-primary)] truncate">
                            {m.name}
                          </span>
                          {isActive && (
                            <span className="text-[10px] font-mono font-medium text-[var(--accent)]">
                              · Active
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[var(--ink-muted)] truncate">
                          {m.role} · <span className="font-mono tabular-nums">{count}</span> task{count === 1 ? '' : 's'}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {!isActive && (
                        <button
                          onClick={() => setActiveMemberId(m.id)}
                          className="px-2 py-1 text-[11px] font-medium text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)] rounded transition-colors whitespace-nowrap"
                          title="Set as active user"
                        >
                          <span className="flex items-center gap-1">
                            <Check className="w-3 h-3" />
                            Set Active
                          </span>
                        </button>
                      )}
                      <button
                        onClick={() => startEdit(m)}
                        className="p-1.5 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] rounded transition-colors"
                        title="Edit member"
                        aria-label={`Edit ${m.name}`}
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleRemove(m)}
                        disabled={members.length <= 1}
                        className="p-1.5 text-[var(--ink-muted)] hover:text-[var(--state-danger)] disabled:opacity-30 disabled:cursor-not-allowed rounded transition-colors"
                        title="Remove member"
                        aria-label={`Remove ${m.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Add Member Form */}
            {isAdding ? (
              <form
                onSubmit={handleSave}
                className="pt-3 mt-1 border-t border-[var(--border-hairline)] space-y-2.5"
              >
                <div className="text-xs font-semibold text-[var(--ink-primary)]">
                  Add Team Member
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    required
                    autoFocus
                    placeholder="Full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="px-2.5 py-1.5 text-xs bg-[var(--bg-subtle)] border border-[var(--border-strong)] rounded text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
                  />
                  <input
                    type="text"
                    placeholder="Role (e.g. QA Engineer)"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="px-2.5 py-1.5 text-xs bg-[var(--bg-subtle)] border border-[var(--border-strong)] rounded text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>
                <input
                  type="email"
                  placeholder="Email address (optional)"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs bg-[var(--bg-subtle)] border border-[var(--border-strong)] rounded text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
                />
                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-1.5">
                    {AVATAR_COLORS.map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setAvatarBg(color)}
                        className={`w-5 h-5 rounded-full ${color} transition-transform ${
                          avatarBg === color
                            ? 'ring-2 ring-[var(--accent)] scale-110'
                            : 'opacity-75 hover:opacity-100'
                        }`}
                        aria-label={`Select color ${color}`}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={resetForm}
                      className="px-3 py-1.5 text-xs text-[var(--ink-muted)] hover:bg-[var(--bg-hover)] rounded"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-3 py-1.5 text-xs font-medium text-[var(--accent-ink)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] rounded"
                    >
                      Add Member
                    </button>
                  </div>
                </div>
              </form>
            ) : (
              <div className="pt-3 mt-1 border-t border-[var(--border-hairline)] flex items-center justify-between">
                <span className="text-[11px] font-mono tabular-nums text-[var(--ink-muted)]">
                  {members.length} member{members.length === 1 ? '' : 's'} in workspace
                </span>
                <button
                  onClick={startAdd}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[var(--accent-ink)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] rounded transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Member</span>
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
