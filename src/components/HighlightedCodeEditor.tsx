import { useEffect, useMemo, useRef } from 'react';
import CodeMirror, { type ReactCodeMirrorRef } from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';
import { oneDark } from '@codemirror/theme-one-dark';
import { Decoration, EditorView, keymap, type DecorationSet } from '@codemirror/view';
import { Prec, StateEffect, StateField } from '@codemirror/state';

interface LineHighlightPayload {
  line: number | null;
  kind: 'active' | 'error';
}

const setHighlightedLineEffect = StateEffect.define<LineHighlightPayload>();

const activeLineDeco = Decoration.line({ class: 'cm-pystudio-active-line' });
const errorLineDeco = Decoration.line({ class: 'cm-pystudio-error-line' });

const lineHighlightField = StateField.define<DecorationSet>({
  create() {
    return Decoration.none;
  },
  update(decorations, tr) {
    decorations = decorations.map(tr.changes);
    for (const effect of tr.effects) {
      if (effect.is(setHighlightedLineEffect)) {
        const { line, kind } = effect.value;
        if (line === null || line < 1 || line > tr.state.doc.lines) {
          return Decoration.none;
        }
        const lineInfo = tr.state.doc.line(line);
        const deco = kind === 'error' ? errorLineDeco : activeLineDeco;
        return Decoration.set([deco.range(lineInfo.from)]);
      }
    }
    return decorations;
  },
  provide: (f) => EditorView.decorations.from(f),
});

interface HighlightedCodeEditorProps {
  code: string;
  onChange: (nextCode: string) => void;
  onRun: () => void;
  theme: 'dark' | 'light';
  projectorMode: boolean;
  highlightedLine: number | null;
  highlightKind: 'active' | 'error';
  focusRequest: { line: number; token: number } | null;
}

export function HighlightedCodeEditor({
  code,
  onChange,
  onRun,
  theme,
  projectorMode,
  highlightedLine,
  highlightKind,
  focusRequest,
}: HighlightedCodeEditorProps) {
  const cmRef = useRef<ReactCodeMirrorRef>(null);

  const extensions = useMemo(() => {
    const runShortcut = Prec.highest(
      keymap.of([
        {
          key: 'Mod-Enter',
          run: () => {
            onRun();
            return true;
          },
        },
      ])
    );

    const visualTheme = EditorView.theme({
      '&': {
        fontSize: projectorMode ? '23px' : '15px',
        backgroundColor: theme === 'dark' ? '#0B0D12' : '#FFFFFF',
      },
      '.cm-content': {
        padding: '12px 0',
      },
      '.cm-gutters': {
        backgroundColor: theme === 'dark' ? '#0E111A' : '#F8FAFC',
        color: theme === 'dark' ? '#64748B' : '#94A3B8',
      },
      '.cm-pystudio-active-line': {
        backgroundColor:
          theme === 'dark'
            ? 'rgba(56, 198, 255, 0.18) !important'
            : 'rgba(110, 91, 255, 0.14) !important',
      },
      '.cm-pystudio-error-line': {
        backgroundColor:
          theme === 'dark'
            ? 'rgba(245, 158, 11, 0.22) !important'
            : 'rgba(245, 158, 11, 0.2) !important',
      },
    });

    return [python(), runShortcut, lineHighlightField, visualTheme, EditorView.lineWrapping];
  }, [onRun, projectorMode, theme]);

  // Sync line highlight decoration into CodeMirror view
  useEffect(() => {
    const view = cmRef.current?.view;
    if (!view) return;
    view.dispatch({
      effects: setHighlightedLineEffect.of({
        line: highlightedLine,
        kind: highlightKind,
      }),
    });
  }, [highlightedLine, highlightKind, code]);

  // Click-to-focus source line from Live Board entry
  useEffect(() => {
    if (!focusRequest) return;
    const view = cmRef.current?.view;
    if (!view) return;
    if (focusRequest.line < 1 || focusRequest.line > view.state.doc.lines) return;
    const lineInfo = view.state.doc.line(focusRequest.line);
    view.dispatch({
      selection: { anchor: lineInfo.from, head: lineInfo.to },
      scrollIntoView: true,
      effects: setHighlightedLineEffect.of({
        line: focusRequest.line,
        kind: 'active',
      }),
    });
    view.focus();
  }, [focusRequest]);

  return (
    <div
      data-testid="lesson-zero-editor"
      data-highlighted-line={highlightedLine ?? ''}
      data-highlight-kind={highlightedLine ? highlightKind : ''}
      className="w-full overflow-x-auto bg-[#FFFFFF] dark:bg-[#0B0D12]"
    >
      <CodeMirror
        ref={cmRef}
        value={code}
        minHeight={projectorMode ? '160px' : '136px'}
        maxHeight="280px"
        theme={theme === 'dark' ? oneDark : 'light'}
        extensions={extensions}
        onChange={onChange}
        basicSetup={{
          lineNumbers: true,
          highlightActiveLineGutter: true,
          highlightActiveLine: false,
          foldGutter: false,
          autocompletion: false,
          indentOnInput: true,
          tabSize: 4,
        }}
      />
    </div>
  );
}
