import React from 'react';

interface EditorShellProps {
  topBar: React.ReactNode;
  leftSidebar: React.ReactNode;
  canvas: React.ReactNode;
  rightSidebar: React.ReactNode;
}

export function EditorShell({ topBar, leftSidebar, canvas, rightSidebar }: EditorShellProps) {
  return (
    <div className="grid h-dvh w-full overflow-hidden grid-rows-[var(--editor-topbar-h)_1fr] grid-cols-[var(--editor-sidebar-left-w)_1fr_var(--editor-sidebar-right-w)] bg-[var(--surface-bg)] text-[var(--text-primary)]">
      {/* Top Bar */}
      <section className="col-span-3 border-b border-[var(--surface-border)] bg-[var(--surface-panel)] z-30">
        {topBar}
      </section>

      {/* Left Sidebar */}
      <aside className="border-r border-[var(--surface-border)] bg-[var(--surface-panel)] overflow-y-auto z-20">
        {leftSidebar}
      </aside>

      {/* Canvas Area */}
      <main className="relative bg-[var(--surface-bg)] overflow-hidden">
        {canvas}
      </main>

      {/* Right Sidebar */}
      <aside className="border-l border-[var(--surface-border)] bg-[var(--surface-panel)] overflow-y-auto z-20">
        {rightSidebar}
      </aside>
    </div>
  );
}
