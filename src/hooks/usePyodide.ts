import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type {
  ExecutionResult,
  ExerciseTest,
  PyodideStatus,
} from '../types/lesson';

const WATCHDOG_TIMEOUT_MS = 5000;

interface RunRequest {
  code: string;
  inputs?: string;
  tests?: ExerciseTest[];
}

interface PyodideContextValue {
  status: PyodideStatus;
  errorDetail: string | null;
  runCode: (req: RunRequest) => Promise<ExecutionResult>;
  stopExecution: () => void;
  retryInit: () => void;
}

const PyodideContext = createContext<PyodideContextValue | null>(null);

interface PendingRun {
  runId: number;
  resolve: (res: ExecutionResult) => void;
  timer: ReturnType<typeof setTimeout>;
  startedAt: number;
}

export function PyodideProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<PyodideStatus>('loading');
  const [errorDetail, setErrorDetail] = useState<string | null>(null);

  const workerRef = useRef<Worker | null>(null);
  const pendingRef = useRef<PendingRun | null>(null);
  const runCounterRef = useRef(0);

  const spawnWorker = useCallback(() => {
    if (workerRef.current) {
      workerRef.current.terminate();
      workerRef.current = null;
    }

    setStatus('loading');
    setErrorDetail(null);

    const worker = new Worker(
      new URL('../workers/pyodideWorker.ts', import.meta.url),
      { type: 'module' }
    );

    worker.onmessage = (event: MessageEvent) => {
      const data = event.data;
      if (data.type === 'status') {
        if (data.status === 'ready') {
          setStatus((prev) => (prev === 'running' ? prev : 'ready'));
          setErrorDetail(null);
        } else if (data.status === 'loading') {
          setStatus((prev) => (prev === 'running' ? prev : 'loading'));
        } else if (data.status === 'error') {
          setStatus('error');
          setErrorDetail(data.error || 'Failed to initialize Pyodide');
        }
        return;
      }

      if (data.type === 'result') {
        const pending = pendingRef.current;
        if (pending && pending.runId === data.runId) {
          clearTimeout(pending.timer);
          pendingRef.current = null;
          setStatus('ready');
          pending.resolve(data.result as ExecutionResult);
        }
      }
    };

    worker.onerror = (err) => {
      const pending = pendingRef.current;
      if (pending) {
        clearTimeout(pending.timer);
        pendingRef.current = null;
        pending.resolve({
          ok: false,
          stdout: '',
          stderr: err.message || 'Worker crashed while executing Python.',
          errorType: 'RuntimeError',
          errorMessage: err.message || 'Worker crashed',
          errorLine: null,
          durationMs: Math.round(performance.now() - pending.startedAt),
          events: [],
          truncatedEventsCount: 0,
        });
      }
      setStatus('error');
      setErrorDetail(err.message || 'Worker error');
    };

    workerRef.current = worker;
    worker.postMessage({ type: 'init' });
  }, []);

  // Preload Pyodide immediately on app boot (including `/` Home Hub)
  useEffect(() => {
    spawnWorker();
    return () => {
      if (pendingRef.current) {
        clearTimeout(pendingRef.current.timer);
        pendingRef.current = null;
      }
      workerRef.current?.terminate();
      workerRef.current = null;
    };
  }, [spawnWorker]);

  const terminateAndRespawn = useCallback(
    (reason: 'timeout' | 'abort') => {
      const pending = pendingRef.current;
      if (pending) {
        clearTimeout(pending.timer);
        pendingRef.current = null;
        const durationMs = Math.round(performance.now() - pending.startedAt);
        pending.resolve(
          reason === 'timeout'
            ? {
                ok: false,
                stdout: '',
                stderr:
                  'TimeoutError: Execution exceeded 5 seconds and was stopped automatically.',
                errorType: 'TimeoutError',
                errorMessage: 'Execution exceeded 5 seconds.',
                errorLine: null,
                timedOut: true,
                durationMs,
                events: [],
                truncatedEventsCount: 0,
              }
            : {
                ok: false,
                stdout: '',
                stderr: 'Execution stopped by user.',
                errorType: 'InterruptedError',
                errorMessage: 'Stopped by user',
                errorLine: null,
                aborted: true,
                durationMs,
                events: [],
                truncatedEventsCount: 0,
              }
        );
      }
      spawnWorker();
    },
    [spawnWorker]
  );

  const stopExecution = useCallback(() => {
    terminateAndRespawn('abort');
  }, [terminateAndRespawn]);

  const runCode = useCallback(
    (req: RunRequest): Promise<ExecutionResult> => {
      if (pendingRef.current) {
        terminateAndRespawn('abort');
      }
      if (!workerRef.current) {
        spawnWorker();
      }

      const runId = ++runCounterRef.current;
      const startedAt = performance.now();
      setStatus('running');

      return new Promise<ExecutionResult>((resolve) => {
        const timer = setTimeout(() => {
          terminateAndRespawn('timeout');
        }, WATCHDOG_TIMEOUT_MS);

        pendingRef.current = { runId, resolve, timer, startedAt };
        workerRef.current?.postMessage({
          type: 'run',
          runId,
          code: req.code,
          inputs: req.inputs ?? '',
          tests: req.tests ?? [],
        });
      });
    },
    [spawnWorker, terminateAndRespawn]
  );

  const retryInit = useCallback(() => {
    spawnWorker();
  }, [spawnWorker]);

  return createElement(
    PyodideContext.Provider,
    { value: { status, errorDetail, runCode, stopExecution, retryInit } },
    children
  );
}

export function usePyodide(): PyodideContextValue {
  const ctx = useContext(PyodideContext);
  if (!ctx) {
    throw new Error('usePyodide must be used inside <PyodideProvider>');
  }
  return ctx;
}
