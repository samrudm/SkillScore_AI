import React, { useState, useEffect } from 'react';
import {
  Database,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  UploadCloud,
  DownloadCloud,
  Copy,
  FileCode2,
  Loader2,
  ShieldCheck,
  ExternalLink,
} from 'lucide-react';
import { useCourse } from '../../context/CourseContext';
import {
  checkSupabaseDatabaseStatus,
  syncAllLocalToSupabase,
  hydrateFromSupabase,
  DatabaseDiagnosticResult,
  isSupabaseConfigured,
} from '../../lib/supabase';
import fullSchemaSql from '../../../supabase/migrations/20261202000000_full_skillscore_schema.sql?raw';

export const DatabaseSyncPage: React.FC = () => {
  const { reloadAllData } = useCourse();

  const [diagnostic, setDiagnostic] = useState<DatabaseDiagnosticResult | null>(null);
  const [isChecking, setIsChecking] = useState<boolean>(false);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [isPulling, setIsPulling] = useState<boolean>(false);
  const [copiedSql, setCopiedSql] = useState<boolean>(false);
  const [showSqlModal, setShowSqlModal] = useState<boolean>(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const runCheck = async () => {
    setIsChecking(true);
    setErrorMsg(null);
    const result = await checkSupabaseDatabaseStatus();
    setDiagnostic(result);
    setIsChecking(false);
  };

  useEffect(() => {
    runCheck();
  }, []);

  const handlePushAllToDatabase = async () => {
    setIsSyncing(true);
    setNotice(null);
    setErrorMsg(null);
    const result = await syncAllLocalToSupabase();
    setDiagnostic(result);
    reloadAllData();
    setIsSyncing(false);

    if (result.missingTables.length > 0) {
      setErrorMsg(
        `Some tables failed (${result.missingTables.join(', ')}). Run Step 1 SQL in your Supabase SQL Editor first, then click Push Everything again.`
      );
    } else if (!result.configured) {
      setErrorMsg(
        'Supabase environment variables (VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY) are not configured in .env.'
      );
    } else {
      const totalPushed = result.tables.reduce((sum, t) => sum + t.pushedCount, 0);
      setNotice(`Synced all 17 tables to Supabase PostgreSQL (${totalPushed} local records pushed & verified).`);
    }
  };

  const handlePullFromDatabase = async () => {
    setIsPulling(true);
    setNotice(null);
    setErrorMsg(null);
    const ok = await hydrateFromSupabase();
    const result = await checkSupabaseDatabaseStatus();
    setDiagnostic(result);
    reloadAllData();
    setIsPulling(false);

    if (ok) {
      setNotice('Pulled latest records from Supabase PostgreSQL into the active session.');
    } else {
      setErrorMsg(result.error || 'Could not pull from Supabase. Verify Step 1 schema is created.');
    }
  };

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(fullSchemaSql);
      setCopiedSql(true);
      setTimeout(() => setCopiedSql(false), 2500);
    } catch {
      setShowSqlModal(true);
    }
  };

  const handleDownloadSql = () => {
    const blob = new Blob([fullSchemaSql], { type: 'text/sql;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'skillscore_full_schema.sql';
    a.click();
    URL.revokeObjectURL(url);
  };

  const totalLocal = diagnostic?.tables.reduce((s, t) => s + t.localCount, 0) || 0;
  const totalRemote = diagnostic?.tables.reduce((s, t) => s + t.remoteCount, 0) || 0;
  const healthyTables = diagnostic?.tables.filter((t) => t.ok).length || 0;

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12 font-mono">
      {/* Header */}
      <div className="cyber-glass rounded-3xl p-6 sm:p-8 border border-cyan-500/30 bg-gradient-to-r from-slate-950 via-slate-900 to-cyan-950/30 relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center space-x-2 text-xs font-bold uppercase tracking-widest text-cyan-400">
              <Database className="w-4 h-4" />
              <span>SUPABASE POSTGRESQL // CLOUD DATABASE SYNC</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white">
              Database Setup &amp; Full Cloud Sync
            </h1>
            <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
              Push every Department, Teaching Staff &amp; HOD credential, Student roster &amp; login, Course, Syllabus Unit, Attendance session, Allocation, Challenge, Attempt, and Evaluation directly to your Supabase database.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={runCheck}
              disabled={isChecking || isSyncing}
              className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold disabled:opacity-50"
            >
              {isChecking ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4 text-cyan-400" />}
              <span>Check Tables</span>
            </button>

            <button
              type="button"
              onClick={handlePullFromDatabase}
              disabled={!isSupabaseConfigured || isPulling || isSyncing}
              className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-indigo-500/40 text-indigo-300 text-xs font-bold disabled:opacity-50"
            >
              {isPulling ? <Loader2 className="w-4 h-4 animate-spin" /> : <DownloadCloud className="w-4 h-4" />}
              <span>Pull from DB</span>
            </button>

            <button
              type="button"
              onClick={handlePushAllToDatabase}
              disabled={!isSupabaseConfigured || isSyncing}
              className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 text-xs font-black shadow-[0_0_20px_rgba(16,185,129,0.35)] disabled:opacity-50"
            >
              {isSyncing ? <Loader2 className="w-4 h-4 animate-spin" /> : <UploadCloud className="w-4 h-4" />}
              <span>{isSyncing ? 'PUSHING ALL TABLES...' : 'PUSH EVERYTHING TO DATABASE'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
        <div className="cyber-glass p-4 rounded-2xl border border-slate-800">
          <div className="text-[11px] uppercase text-slate-400 font-bold mb-1">Environment Config</div>
          {isSupabaseConfigured ? (
            <div className="flex items-center space-x-2 text-emerald-300 font-bold">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Supabase Keys Loaded</span>
            </div>
          ) : (
            <div className="flex items-center space-x-2 text-amber-300 font-bold">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>Not Configured (.env)</span>
            </div>
          )}
          <div className="text-[10px] text-slate-500 mt-1 truncate">
            {diagnostic?.projectHost || 'Add VITE_SUPABASE_URL & KEY'}
          </div>
        </div>

        <div className="cyber-glass p-4 rounded-2xl border border-slate-800">
          <div className="text-[11px] uppercase text-slate-400 font-bold mb-1">Schema Tables Ready</div>
          <div className="text-xl font-black text-cyan-300">
            {healthyTables} / {diagnostic?.tables.length || 17}
          </div>
          <div className="text-[10px] text-slate-500 mt-1">
            {diagnostic?.missingTables.length ? `${diagnostic.missingTables.length} missing/pending` : 'All tables accessible'}
          </div>
        </div>

        <div className="cyber-glass p-4 rounded-2xl border border-slate-800">
          <div className="text-[11px] uppercase text-slate-400 font-bold mb-1">Local Browser Records</div>
          <div className="text-xl font-black text-white">{totalLocal}</div>
          <div className="text-[10px] text-slate-500 mt-1">Ready to sync across 17 tables</div>
        </div>

        <div className="cyber-glass p-4 rounded-2xl border border-slate-800">
          <div className="text-[11px] uppercase text-slate-400 font-bold mb-1">Live Supabase DB Rows</div>
          <div className="text-xl font-black text-emerald-300">{totalRemote}</div>
          <div className="text-[10px] text-slate-500 mt-1">Verified in PostgreSQL cloud</div>
        </div>
      </div>

      {notice && (
        <div className="p-4 rounded-2xl bg-emerald-950/70 border border-emerald-500/40 text-xs text-emerald-200 flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-950/70 border border-rose-500/40 text-xs text-rose-200 flex items-center space-x-2">
          <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* 2-Step Instructions Card */}
      <div className="cyber-glass rounded-2xl border border-amber-500/30 p-6 space-y-4 text-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div>
            <h2 className="text-sm font-black text-amber-300 flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4" />
              <span>How to Add Everything to Your Supabase Database (2 Steps)</span>
            </h2>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Once tables are created in Supabase, every save/edit in the app auto-syncs live — use this page anytime to push existing local records.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopySql}
              className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copiedSql ? 'Copied Full SQL!' : 'Copy Schema SQL'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadSql}
              className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-cyan-300 font-bold"
            >
              <FileCode2 className="w-3.5 h-3.5" />
              <span>Download .sql</span>
            </button>
            <button
              type="button"
              onClick={() => setShowSqlModal((p) => !p)}
              className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 font-bold"
            >
              <span>{showSqlModal ? 'Hide SQL' : 'Preview SQL'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1.5">
            <div className="text-[11px] font-black text-cyan-400 uppercase">Step 1: Run Schema SQL in Supabase</div>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              Click <strong>Copy Schema SQL</strong> above, open your Supabase Dashboard →{' '}
              <span className="text-cyan-300 inline-flex items-center space-x-1">
                <span>SQL Editor</span>
                <ExternalLink className="w-3 h-3" />
              </span>{' '}
              → <strong>New Query</strong>, paste the SQL, and click <strong>Run</strong>. This safely creates/updates all 17 tables &amp; columns.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1.5">
            <div className="text-[11px] font-black text-emerald-400 uppercase">Step 2: Push Everything to Database</div>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              Click <strong>Check Tables</strong> to verify all 17 tables show green, then click{' '}
              <strong>PUSH EVERYTHING TO DATABASE</strong> at the top right to upload all Staff, HOD, Students, Rosters, Attendance &amp; Courses.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1.5">
            <div className="text-[11px] font-black text-purple-400 uppercase">Step 3: Automatic Real-Time Sync</div>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              From then on, every new teacher/HOD provisioning, student roster upload, faculty allocation, and attendance session saves automatically to PostgreSQL!
            </p>
          </div>
        </div>

        {showSqlModal && (
          <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-cyan-200 max-h-72 overflow-auto whitespace-pre-wrap">
            {fullSchemaSql}
          </pre>
        )}
      </div>

      {/* Per-Table Status Table */}
      <div className="cyber-glass rounded-2xl border border-slate-800 overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-200">
            17-Table Synchronization Matrix
          </h3>
          <span className="text-[11px] text-slate-400">
            Comparing active browser state vs live Supabase PostgreSQL
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-bold border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">PostgreSQL Table</th>
                <th className="py-3 px-4">Module / Entity</th>
                <th className="py-3 px-4 text-right">Local Count</th>
                <th className="py-3 px-4 text-right">Database Count</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {(diagnostic?.tables || []).map((row) => (
                <tr key={row.table} className="hover:bg-slate-900/50">
                  <td className="py-2.5 px-4 font-bold text-cyan-300">{row.table}</td>
                  <td className="py-2.5 px-4 text-slate-300">{row.label}</td>
                  <td className="py-2.5 px-4 text-right font-bold text-white">{row.localCount}</td>
                  <td className="py-2.5 px-4 text-right font-bold text-emerald-300">{row.remoteCount}</td>
                  <td className="py-2.5 px-4">
                    {row.ok ? (
                      <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-[10px] font-bold">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Synced Ready</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-rose-950/80 border border-rose-500/40 text-rose-300 text-[10px] font-bold">
                        <AlertTriangle className="w-3 h-3" />
                        <span>{row.error || 'Unavailable'}</span>
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
