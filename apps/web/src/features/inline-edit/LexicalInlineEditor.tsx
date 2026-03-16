import React, { useEffect } from 'react';
import { LexicalComposer } from '@lexical/react/LexicalComposer';
import { PlainTextPlugin } from '@lexical/react/LexicalPlainTextPlugin';
import { ContentEditable } from '@lexical/react/LexicalContentEditable';
import { HistoryPlugin } from '@lexical/react/LexicalHistoryPlugin';
import { LexicalErrorBoundary } from '@lexical/react/LexicalErrorBoundary';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import { $getRoot, $createParagraphNode, $createTextNode } from 'lexical';
import { useEditorStore } from '@/shared/store/useEditorStore';

function OnBlurPlugin({ nodeId, onBlur }: { nodeId: string; onBlur: () => void }) {
  const [editor] = useLexicalComposerContext();

  useEffect(() => {
    const rootElement = editor.getRootElement();
    if (!rootElement) return;

    const flushTextToStore = () => {
      editor.getEditorState().read(() => {
        const root = $getRoot();
        const text = root.getTextContent();
        useEditorStore.getState().updateBlockProps(nodeId, { text });
      });
    };

    const handleBlur = () => {
      flushTextToStore();
      onBlur();
    };

    rootElement.addEventListener('blur', handleBlur);
    // Auto focus on mount
    requestAnimationFrame(() => {
      rootElement.focus();
    });

    return () => {
      rootElement.removeEventListener('blur', handleBlur);
      flushTextToStore();
    };
  }, [editor, nodeId, onBlur]);

  return null;
}

const theme = {};

function onError(error: Error) {
  console.error(error);
}

interface LexicalInlineEditorProps {
  nodeId: string;
  initialText: string;
  onBlur: () => void;
}

export function LexicalInlineEditor({ nodeId, initialText, onBlur }: LexicalInlineEditorProps) {
  const initialConfig = {
    namespace: 'VIVICInlineEditor',
    theme,
    onError,
    editorState: () => {
      const root = $getRoot();
      if (root.getFirstChild() === null) {
        const paragraph = $createParagraphNode();
        paragraph.append($createTextNode(initialText));
        root.append(paragraph);
      }
    },
  };

  return (
    <LexicalComposer initialConfig={initialConfig}>
      <div className="relative">
        <PlainTextPlugin
          contentEditable={<ContentEditable className="outline-none focus:outline-none focus:ring-2 focus:ring-blue-500 rounded px-1 -mx-1" />}
          placeholder={<span className="absolute left-0 top-0 pointer-events-none opacity-50">Enter text...</span>}
          ErrorBoundary={LexicalErrorBoundary}
        />
        <HistoryPlugin />
        <OnBlurPlugin nodeId={nodeId} onBlur={onBlur} />
      </div>
    </LexicalComposer>
  );
}
