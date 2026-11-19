import React, { useState, useEffect } from 'react';
import { DBMSConcurrencyWorkspaceData } from '../../types/workspace';
import {
  Database,
  Lock,
  Unlock,
  AlertTriangle,
  CheckCircle2,
  Play,
  RotateCcw,
  Zap,
  ArrowRight,
  ShieldCheck,
  Search,
} from 'lucide-react';

interface DBMSConcurrencyWorkspaceProps {
  initialData?: DBMSConcurrencyWorkspaceData;
  onChange: (data: DBMSConcurrencyWorkspaceData) => void;
  onAction: (actionType: string, actionData?: any) => void;
  isReadOnly?: boolean;
}

interface TxStep {
  step: number;
  tx: 'Tx1' | 'Tx2';
  sql: string;
  locksRequested: string;
  explanation: string;
}

export const DBMSConcurrencyWorkspace: React.FC<DBMSConcurrencyWorkspaceProps> = ({
  initialData,
  onChange,
  onAction,
  isReadOnly = false,
}) => {
  const [isolationLevel, setIsolationLevel] = useState<DBMSConcurrencyWorkspaceData['isolationLevel']>(
    initialData?.isolationLevel || 'Repeatable Read'
  );
  const [lockingStrategy, setLockingStrategy] = useState<DBMSConcurrencyWorkspaceData['lockingStrategy']>(
    initialData?.lockingStrategy || 'SELECT FOR UPDATE SKIP LOCKED'
  );
  const [btreeIndexed, setBtreeIndexed] = useState<boolean>(
    initialData?.btreeIndexed !== undefined ? initialData.btreeIndexed : true
  );

  // Stepping execution state
  const [tx1CurrentStep, setTx1CurrentStep] = useState<number>(0);
  const [tx2CurrentStep, setTx2CurrentStep] = useState<number>(0);
  const [executionLog, setExecutionLog] = useState<string[]>([
    'PostgreSQL 16 Engine Initialized. Ready for concurrent transactions.',
  ]);
  const [architecturalJustification, setArchitecturalJustification] = useState<string>(
    initialData?.architecturalJustification ||
      'Enforce strict lock acquisition ordering (Item first, Account second) and SELECT FOR UPDATE SKIP LOCKED to prevent deadlocks and eliminate race conditions during high-volume flash sales.'
  );

  // Transaction Step Definitions
  const tx1Steps: TxStep[] = [
    {
      step: 1,
      tx: 'Tx1',
      sql: 'BEGIN;',
      locksRequested: 'None',
      explanation: 'Opens transaction snapshot under selected isolation level.',
    },
    {
      step: 2,
      tx: 'Tx1',
      sql: 'SELECT stock FROM inventory WHERE item_id = 42 FOR UPDATE;',
      locksRequested: 'Exclusive Lock on Row Item#42',
      explanation: 'Acquires exclusive row-level lock on inventory item 42.',
    },
    {
      step: 3,
      tx: 'Tx1',
      sql: 'UPDATE accounts SET balance = balance - 15000 WHERE acc_id = 101;',
      locksRequested: 'Requests Lock on Row Account#101',
      explanation: 'Attempts to lock and debit customer bank account 101.',
    },
    {
      step: 4,
      tx: 'Tx1',
      sql: 'COMMIT;',
      locksRequested: 'Releases all locks',
      explanation: 'Persists changes to WAL and releases row locks.',
    },
  ];

  const tx2Steps: TxStep[] = [
    {
      step: 1,
      tx: 'Tx2',
      sql: 'BEGIN;',
      locksRequested: 'None',
      explanation: 'Opens concurrent transaction snapshot.',
    },
    {
      step: 2,
      tx: 'Tx2',
      sql: 'SELECT balance FROM accounts WHERE acc_id = 101 FOR UPDATE;',
      locksRequested: 'Exclusive Lock on Row Account#101',
      explanation: 'Acquires exclusive row-level lock on customer account 101.',
    },
    {
      step: 3,
      tx: 'Tx2',
      sql: 'UPDATE inventory SET stock = stock - 1 WHERE item_id = 42;',
      locksRequested: 'Requests Lock on Row Item#42',
      explanation: 'Attempts to lock and decrement inventory item 42.',
    },
    {
      step: 4,
      tx: 'Tx2',
      sql: 'COMMIT;',
      locksRequested: 'Releases all locks',
      explanation: 'Persists changes and releases locks.',
    },
  ];

  // Detect Deadlock Cycle:
  // Deadlock occurs if Tx1 is at step >= 2 (holds Item#42) and tries step 3 (wants Acc#101),
  // while Tx2 is at step >= 2 (holds Acc#101) and tries step 3 (wants Item#42).
  const isDeadlocked = tx1CurrentStep >= 3 && tx2CurrentStep >= 3;

  // Query performance costs based on B-Tree index toggle
  const seqScanCost = 14280; // Cost units in pages
  const indexScanCost = 4.2; // Cost units in pages

  useEffect(() => {
    const payload: DBMSConcurrencyWorkspaceData = {
      isolationLevel,
      lockingStrategy,
      txHistory: [],
      deadlockDetected: isDeadlocked,
      deadlockCycle: isDeadlocked ? ['Tx1 holds Item#42 -> waits for Account#101', 'Tx2 holds Account#101 -> waits for Item#42'] : [],
      btreeIndexed,
      seqScanCost: btreeIndexed ? indexScanCost : seqScanCost,
      indexScanCost: indexScanCost,
      oversoldPreventionVerified: !isDeadlocked && tx1CurrentStep === 4,
      architecturalJustification,
    };
    onChange(payload);
  }, [isolationLevel, lockingStrategy, tx1CurrentStep, tx2CurrentStep, btreeIndexed, isDeadlocked, architecturalJustification]);

  const stepTx1 = () => {
    if (tx1CurrentStep < tx1Steps.length) {
      const next = tx1CurrentStep + 1;
      setTx1CurrentStep(next);
      const stepObj = tx1Steps[next - 1];
      setExecutionLog((prev) => [
        `[Tx1 Step ${next}] ${stepObj.sql} -> ${stepObj.locksRequested}`,
        ...prev.slice(0, 8),
      ]);
      onAction('step_transaction_1', { step: next, sql: stepObj.sql });
    }
  };

  const stepTx2 = () => {
    if (tx2CurrentStep < tx2Steps.length) {
      const next = tx2CurrentStep + 1;
      setTx2CurrentStep(next);
      const stepObj = tx2Steps[next - 1];
      setExecutionLog((prev) => [
        `[Tx2 Step ${next}] ${stepObj.sql} -> ${stepObj.locksRequested}`,
        ...prev.slice(0, 8),
      ]);
      onAction('step_transaction_2', { step: next, sql: stepObj.sql });
    }
  };

  const handleResetSimulation = () => {
    setTx1CurrentStep(0);
    setTx2CurrentStep(0);
    setExecutionLog(['Transactions reset. Ready for concurrent execution.']);
    onAction('reset_dbms_concurrency');
  };

  return (
    <div className="space-y-6">
      {/* Console Header */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-lg border border-slate-800">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-5 mb-5">
          <div>
            <div className="flex items-center space-x-2 text-cyan-400 text-xs font-bold uppercase tracking-wider mb-1">
              <Database className="w-4 h-4" />
              <span>Database Management Systems • ACID Concurrency & Storage Lab</span>
            </div>
            <h2 className="text-xl font-bold text-white">
              E-Commerce Flash Sale: Two-Phase Locking (2PL), Deadlock Cycles & Index Optimizer
            </h2>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl">
              10,000 customers concurrently compete for the final 50 units. Step transactions interactively to discover
              mutual lock contention, observe wait-for cycles, and benchmark B-Tree query costs.
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={handleResetSimulation}
              disabled={isReadOnly}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium flex items-center space-x-1.5 transition-colors border border-slate-700"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Stepper</span>
            </button>
          </div>
        </div>

        {/* Global Controls: Isolation Level + Locking Protocol */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700/80">
            <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-2">
              ANSI SQL Transaction Isolation Level
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {(['Read Uncommitted', 'Read Committed', 'Repeatable Read', 'Serializable'] as const).map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => {
                    setIsolationLevel(lvl);
                    onAction('select_isolation_level', { level: lvl });
                  }}
                  disabled={isReadOnly}
                  className={`px-2.5 py-1.5 text-[11px] rounded font-medium transition-all ${
                    isolationLevel === lvl
                      ? 'bg-cyan-500 text-white font-bold shadow'
                      : 'bg-slate-700/60 hover:bg-slate-700 text-slate-300'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700/80">
            <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-2">
              High-Concurrency Reservation Protocol
            </label>
            <div className="space-y-1.5">
              {(
                [
                  'SELECT FOR UPDATE SKIP LOCKED',
                  'Pessimistic (SELECT FOR UPDATE)',
                  'Optimistic (Version Column)',
                ] as const
              ).map((strat) => (
                <button
                  key={strat}
                  onClick={() => {
                    setLockingStrategy(strat);
                    onAction('select_locking_strategy', { strategy: strat });
                  }}
                  disabled={isReadOnly}
                  className={`w-full text-left px-3 py-1.5 rounded text-[11px] font-medium transition-all ${
                    lockingStrategy === strat
                      ? 'bg-indigo-600 text-white font-bold shadow'
                      : 'bg-slate-700/50 hover:bg-slate-700 text-slate-300'
                  }`}
                >
                  {strat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Deadlock Detection Alert Banner */}
      {isDeadlocked && (
        <div className="bg-rose-500/10 border-2 border-rose-500/80 rounded-2xl p-4 text-white flex items-center justify-between animate-pulse">
          <div className="flex items-center space-x-3">
            <AlertTriangle className="w-6 h-6 text-rose-500 shrink-0" />
            <div>
              <h4 className="text-sm font-bold text-rose-400">
                DEADLOCK DETECTED! Directed Cycle in Wait-For Graph (WFG)
              </h4>
              <p className="text-xs text-rose-200 mt-0.5">
                Tx1 holds Item#42 and waits for Account#101. Tx2 holds Account#101 and waits for Item#42. Neither can progress!
              </p>
            </div>
          </div>
          <button
            onClick={handleResetSimulation}
            className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-all shrink-0"
          >
            Abort & Re-order Locks
          </button>
        </div>
      )}

      {/* Interactive Two-Transaction Execution Stepper */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Transaction 1 Panel */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
              <h3 className="text-sm font-bold text-slate-900">Transaction 1: Customer Checkout</h3>
            </div>
            <button
              onClick={stepTx1}
              disabled={isReadOnly || tx1CurrentStep >= tx1Steps.length || isDeadlocked}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1.5 transition-all ${
                tx1CurrentStep >= tx1Steps.length
                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-500 text-white shadow'
              }`}
            >
              <Play className="w-3 h-3 fill-current" />
              <span>Step Tx1 ({tx1CurrentStep}/4)</span>
            </button>
          </div>

          <div className="space-y-2">
            {tx1Steps.map((s, idx) => {
              const isPast = tx1CurrentStep > idx;
              const isCurrent = tx1CurrentStep === idx + 1;
              return (
                <div
                  key={s.step}
                  className={`p-3 rounded-xl border transition-all text-xs ${
                    isCurrent
                      ? 'bg-blue-50 border-blue-400 font-semibold'
                      : isPast
                      ? 'bg-slate-50 border-slate-200 text-slate-500'
                      : 'border-dashed border-slate-200 text-slate-400'
                  }`}
                >
                  <div className="flex justify-between items-center font-mono">
                    <span className="text-[11px] text-blue-700 font-bold">{s.sql}</span>
                    {isPast && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
                    {isCurrent && <span className="text-[10px] bg-blue-600 text-white px-1.5 py-0.5 rounded">Active</span>}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-1 flex items-center space-x-1">
                    <Lock className="w-3 h-3" />
                    <span>{s.locksRequested}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Transaction 2 Panel */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-500"></span>
              <h3 className="text-sm font-bold text-slate-900">Transaction 2: Ledger Audit & Rebalance</h3>
            </div>
            <button
              onClick={stepTx2}
              disabled={isReadOnly || tx2CurrentStep >= tx2Steps.length || isDeadlocked}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1.5 transition-all ${
                tx2CurrentStep >= tx2Steps.length
                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  : 'bg-purple-600 hover:bg-purple-500 text-white shadow'
              }`}
            >
              <Play className="w-3 h-3 fill-current" />
              <span>Step Tx2 ({tx2CurrentStep}/4)</span>
            </button>
          </div>

          <div className="space-y-2">
            {tx2Steps.map((s, idx) => {
              const isPast = tx2CurrentStep > idx;
              const isCurrent = tx2CurrentStep === idx + 1;
              return (
                <div
                  key={s.step}
                  className={`p-3 rounded-xl border transition-all text-xs ${
                    isCurrent
                      ? 'bg-purple-50 border-purple-400 font-semibold'
                      : isPast
                      ? 'bg-slate-50 border-slate-200 text-slate-500'
                      : 'border-dashed border-slate-200 text-slate-400'
                  }`}
                >
                  <div className="flex justify-between items-center font-mono">
                    <span className="text-[11px] text-purple-700 font-bold">{s.sql}</span>
                    {isPast && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
                    {isCurrent && <span className="text-[10px] bg-purple-600 text-white px-1.5 py-0.5 rounded">Active</span>}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-1 flex items-center space-x-1">
                    <Lock className="w-3 h-3" />
                    <span>{s.locksRequested}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Storage & Query Plan Optimizer: B-Tree Index vs Seq Scan */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <Search className="w-4 h-4 text-emerald-600" />
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Query Cost Optimizer: B-Tree Index vs Sequential Full-Table Scan
            </h3>
          </div>
          <button
            onClick={() => {
              setBtreeIndexed(!btreeIndexed);
              onAction('toggle_btree_index', { indexed: !btreeIndexed });
            }}
            disabled={isReadOnly}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 ${
              btreeIndexed
                ? 'bg-emerald-600 text-white shadow'
                : 'bg-slate-200 hover:bg-slate-300 text-slate-700'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>{btreeIndexed ? 'B-Tree Index Enabled (O(log N))' : 'Index Disabled (Seq Scan)'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className={`p-4 rounded-xl border ${btreeIndexed ? 'bg-slate-50 border-slate-200' : 'bg-amber-50 border-amber-300'}`}>
            <div className="text-xs font-bold text-slate-800">Sequential Full-Table Scan</div>
            <div className="text-xs text-slate-600 mt-1">Reads every page from disk without index pointer lookup.</div>
            <div className="mt-3 flex items-center justify-between font-mono text-xs">
              <span className="text-slate-500">I/O Cost: <strong>14,280 pages</strong></span>
              <span className="text-rose-600 font-bold">Latency: 285 ms</span>
            </div>
          </div>

          <div className={`p-4 rounded-xl border ${btreeIndexed ? 'bg-emerald-50 border-emerald-300' : 'bg-slate-50 border-slate-200'}`}>
            <div className="text-xs font-bold text-slate-800 flex items-center space-x-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>B-Tree Balanced Tree Index (idx_inventory_item_id)</span>
            </div>
            <div className="text-xs text-slate-600 mt-1">Traverses 3 tree levels directly to row tuple pointer.</div>
            <div className="mt-3 flex items-center justify-between font-mono text-xs">
              <span className="text-slate-500">I/O Cost: <strong className="text-emerald-700">4.2 pages</strong></span>
              <span className="text-emerald-600 font-bold">Latency: 0.8 ms (99.7% faster)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Engineering Architectural Justification */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm space-y-3">
        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
          ACID Architecture & Deadlock Prevention Strategy
        </h3>
        <textarea
          rows={3}
          value={architecturalJustification}
          onChange={(e) => setArchitecturalJustification(e.target.value)}
          disabled={isReadOnly}
          className="w-full p-3 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:outline-none"
          placeholder="Explain how enforcing global key lock ordering eliminates cycles in the Wait-For Graph..."
        />
      </div>
    </div>
  );
};

