/// <reference lib="webworker" />

import type {
  ExecutionEvent,
  ExecutionResult,
  ExerciseTest,
  TestCaseResult,
} from '../types/lesson';

const PYODIDE_BASE_URL = 'https://cdn.jsdelivr.net/pyodide/v0.27.2/full/';

interface InitMessage {
  type: 'init';
}

interface RunMessage {
  type: 'run';
  runId: number;
  code: string;
  inputs: string;
  tests?: ExerciseTest[];
}

type IncomingMessage = InitMessage | RunMessage;

interface PyodideInstance {
  runPythonAsync: (code: string) => Promise<unknown>;
  globals: {
    set: (key: string, value: unknown) => void;
    get: (key: string) => unknown;
    delete: (key: string) => void;
  };
}

let pyodidePromise: Promise<PyodideInstance> | null = null;

async function ensurePyodide(): Promise<PyodideInstance> {
  if (pyodidePromise) return pyodidePromise;

  pyodidePromise = (async () => {
    self.postMessage({ type: 'status', status: 'loading' });
    const pyodideModule = (await import(
      /* @vite-ignore */ `${PYODIDE_BASE_URL}pyodide.mjs`
    )) as {
      loadPyodide: (config: { indexURL: string }) => Promise<PyodideInstance>;
    };

    const pyodide = await pyodideModule.loadPyodide({
      indexURL: PYODIDE_BASE_URL,
    });

    await pyodide.runPythonAsync(`
import sys, io, builtins, traceback, json

STUDENT_FILENAME = "<student>"
MAX_TRACE_EVENTS = 50
MAX_STDOUT_CHARS = 24000


def _find_student_lineno():
    try:
        frame = sys._getframe(1)
    except ValueError:
        return None
    while frame is not None:
        if frame.f_code.co_filename == STUDENT_FILENAME:
            return frame.f_lineno
        frame = frame.f_back
    return None


class _TracingStdout:
    def __init__(self):
        self._chunks = []
        self._total_chars = 0
        self._line_buf = []
        self._line_sources = set()
        self.events = []
        self.truncated_events = 0
        self._seq = 0

    def _emit_line(self, text, sources):
        if len(self.events) >= MAX_TRACE_EVENTS:
            self.truncated_events += 1
            return
        self._seq += 1
        valid_sources = [s for s in sources if s is not None]
        if len(valid_sources) == 1:
            source_line = valid_sources[0]
            ambiguous = False
        else:
            source_line = None
            ambiguous = True
        self.events.append({
            "id": f"ev-{self._seq}",
            "sequence": self._seq,
            "kind": "output",
            "text": text,
            "sourceLine": source_line,
            "ambiguous": ambiguous,
        })

    def write(self, data):
        text = str(data)
        if not text:
            return 0
        if self._total_chars < MAX_STDOUT_CHARS:
            remaining = MAX_STDOUT_CHARS - self._total_chars
            self._chunks.append(text[:remaining])
            self._total_chars += len(text[:remaining])

        lineno = _find_student_lineno()
        parts = text.split("\\n")
        for idx, part in enumerate(parts):
            if part:
                self._line_buf.append(part)
                self._line_sources.add(lineno)
            elif idx < len(parts) - 1 and not self._line_buf:
                # Explicit empty line from print()
                self._line_sources.add(lineno)

            if idx < len(parts) - 1:
                line_text = "".join(self._line_buf)
                self._emit_line(line_text, self._line_sources)
                self._line_buf = []
                self._line_sources = set()

        return len(text)

    def flush(self):
        return None

    def finalize(self):
        if self._line_buf:
            line_text = "".join(self._line_buf)
            self._emit_line(line_text, self._line_sources)
            self._line_buf = []
            self._line_sources = set()

    def getvalue(self):
        return "".join(self._chunks)


def _format_student_traceback(exc, user_code):
    code_lines = user_code.splitlines()

    if isinstance(exc, SyntaxError):
        lineno = exc.lineno
        err_name = type(exc).__name__
        msg = exc.msg or str(exc)
        lines_out = []
        if lineno is not None:
            lines_out.append(f"Line {lineno}:")
            if 1 <= lineno <= len(code_lines):
                src = code_lines[lineno - 1]
                lines_out.append(f"  {src}")
                if exc.offset and exc.offset > 0:
                    caret_pos = min(exc.offset - 1, len(src))
                    lines_out.append("  " + (" " * caret_pos) + "^")
        lines_out.append(f"{err_name}: {msg}")
        return "\\n".join(lines_out), lineno

    extracted = traceback.extract_tb(exc.__traceback__)
    student_frames = [f for f in extracted if f.filename == STUDENT_FILENAME]
    err_name = type(exc).__name__
    msg = str(exc)

    lines_out = []
    error_lineno = None
    for frame in student_frames:
        error_lineno = frame.lineno
        fn_label = "" if frame.name == "<module>" else f" in {frame.name}()"
        lines_out.append(f"Line {frame.lineno}{fn_label}:")
        if 1 <= frame.lineno <= len(code_lines):
            lines_out.append(f"  {code_lines[frame.lineno - 1].strip()}")
    lines_out.append(f"{err_name}: {msg}" if msg else err_name)
    return "\\n".join(lines_out), error_lineno


def _pystudio_execute(user_code, raw_inputs, tests_json):
    input_lines = raw_inputs.splitlines() if raw_inputs else []
    input_idx = [0]

    stdout_tracer = _TracingStdout()
    stderr_buf = io.StringIO()

    def _custom_input(prompt=""):
        if prompt:
            stdout_tracer.write(str(prompt))
        if input_idx[0] >= len(input_lines):
            raise EOFError("input() requested a value, but no more lines were found in Test Inputs.")
        val = input_lines[input_idx[0]]
        input_idx[0] += 1
        stdout_tracer.write(val + "\\n")
        return val

    old_stdout, old_stderr, old_input = sys.stdout, sys.stderr, builtins.input
    sys.stdout = stdout_tracer
    sys.stderr = stderr_buf
    builtins.input = _custom_input

    student_ns = {"__name__": "__main__"}
    ok = True
    error_type = None
    error_message = None
    error_line = None
    clean_traceback = ""
    test_results = []

    try:
        compiled = compile(user_code, STUDENT_FILENAME, "exec")
        exec(compiled, student_ns)
    except BaseException as exc:
        ok = False
        error_type = type(exc).__name__
        error_message = exc.msg if isinstance(exc, SyntaxError) and exc.msg else str(exc)
        clean_traceback, error_line = _format_student_traceback(exc, user_code)
    finally:
        stdout_tracer.finalize()
        sys.stdout = old_stdout
        sys.stderr = old_stderr
        builtins.input = old_input

    captured_stdout = stdout_tracer.getvalue()
    captured_stderr = clean_traceback if not ok else stderr_buf.getvalue()

    tests = json.loads(tests_json) if tests_json else []
    if ok and tests:
        for t in tests:
            test_ns = dict(student_ns)
            test_ns["__stdout__"] = captured_stdout
            if "stdout" not in test_ns:
                test_ns["stdout"] = captured_stdout
            try:
                exec(compile(t["testCode"], "<test>", "exec"), test_ns)
                test_results.append({
                    "id": t["id"],
                    "passed": True,
                })
            except AssertionError as aerr:
                test_results.append({
                    "id": t["id"],
                    "passed": False,
                    "message": str(aerr) or "Assertion failed",
                })
            except Exception as terr:
                test_results.append({
                    "id": t["id"],
                    "passed": False,
                    "message": f"{type(terr).__name__}: {terr}",
                })

    return json.dumps({
        "ok": ok,
        "stdout": captured_stdout,
        "stderr": captured_stderr,
        "cleanTraceback": clean_traceback,
        "errorType": error_type,
        "errorMessage": error_message,
        "errorLine": error_line,
        "events": stdout_tracer.events,
        "truncatedEventsCount": stdout_tracer.truncated_events,
        "testResults": test_results,
    })
`);

    self.postMessage({ type: 'status', status: 'ready' });
    return pyodide;
  })();

  pyodidePromise.catch((err) => {
    pyodidePromise = null;
    self.postMessage({
      type: 'status',
      status: 'error',
      error: err instanceof Error ? err.message : String(err),
    });
  });

  return pyodidePromise;
}

self.onmessage = async (event: MessageEvent<IncomingMessage>) => {
  const msg = event.data;

  if (msg.type === 'init') {
    try {
      await ensurePyodide();
    } catch {
      // Status error already posted in catch handler
    }
    return;
  }

  if (msg.type === 'run') {
    const start = performance.now();
    try {
      const pyodide = await ensurePyodide();
      pyodide.globals.set('_ps_user_code', msg.code);
      pyodide.globals.set('_ps_raw_inputs', msg.inputs ?? '');
      pyodide.globals.set(
        '_ps_tests_json',
        JSON.stringify(
          (msg.tests ?? []).map((t) => ({ id: t.id, testCode: t.testCode }))
        )
      );

      const rawJson = (await pyodide.runPythonAsync(
        '_pystudio_execute(_ps_user_code, _ps_raw_inputs, _ps_tests_json)'
      )) as string;

      const parsed = JSON.parse(rawJson) as {
        ok: boolean;
        stdout: string;
        stderr: string;
        cleanTraceback?: string;
        errorType?: string | null;
        errorMessage?: string | null;
        errorLine?: number | null;
        events?: ExecutionEvent[];
        truncatedEventsCount?: number;
        testResults?: TestCaseResult[];
      };

      const result: ExecutionResult = {
        ok: parsed.ok,
        stdout: parsed.stdout,
        stderr: parsed.stderr,
        cleanTraceback: parsed.cleanTraceback || undefined,
        errorType: parsed.errorType ?? undefined,
        errorMessage: parsed.errorMessage ?? undefined,
        errorLine: parsed.errorLine ?? null,
        durationMs: Math.round(performance.now() - start),
        events: parsed.events ?? [],
        truncatedEventsCount: parsed.truncatedEventsCount ?? 0,
        testResults:
          msg.tests && msg.tests.length > 0 ? parsed.testResults : undefined,
      };

      self.postMessage({ type: 'result', runId: msg.runId, result });
    } catch (err) {
      const result: ExecutionResult = {
        ok: false,
        stdout: '',
        stderr: err instanceof Error ? err.message : String(err),
        errorType: 'RuntimeError',
        errorMessage: err instanceof Error ? err.message : String(err),
        errorLine: null,
        durationMs: Math.round(performance.now() - start),
        events: [],
        truncatedEventsCount: 0,
      };
      self.postMessage({ type: 'result', runId: msg.runId, result });
    }
  }
};
