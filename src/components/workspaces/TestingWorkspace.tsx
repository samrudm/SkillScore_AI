import React, { useState, useEffect } from 'react';
import {
  TestingWorkspaceData,
  TestCaseItem,
  DefectReportItem,
} from '../../types/workspace';
import {
  CheckSquare,
  Plus,
  Trash2,
  ShieldCheck,
  Activity,
  Play,
  AlertTriangle,
  CheckCircle2,
  Bug,
  Terminal,
  CreditCard,
  UserCheck,
  Lock,
  Sparkles,
} from 'lucide-react';

interface TestingWorkspaceProps {
  initialData?: TestingWorkspaceData;
  onChange: (data: TestingWorkspaceData) => void;
  onAction: (actionType: string, actionData?: any) => void;
  isReadOnly?: boolean;
}

export const TestingWorkspace: React.FC<TestingWorkspaceProps> = ({
  initialData,
  onChange,
  onAction,
  isReadOnly = false,
}) => {
  // Test Strategy
  const [testStrategySummary, setTestStrategySummary] = useState<string>(
    initialData?.testStrategySummary ||
      'Due to high financial and credential security implications in online transaction systems, testing is structured systematically: 1. Positive baseline functional tests; 2. Boundary Value Analysis (BVA) on input fields (amounts, password lengths); 3. Negative testing on malformed, null, and SQL-like payloads; 4. State verification across the simulated payment gateway pipeline.'
  );

  // Test Cases
  const [testCases, setTestCases] = useState<TestCaseItem[]>(
    initialData?.testCases || [
      {
        id: 'tc-1',
        testCaseId: 'TC-BVA-01',
        scenario: 'Verify Minimum and Negative Payment Amount Threshold Validation',
        testType: 'Boundary Value',
        preconditions: 'User authenticated, cart contains items valued at ₹1,500.',
        inputData: 'Enter amount: -500.00; valid 16-digit card number; CVV: 452.',
        executionSteps:
          '1. Navigate to simulated checkout tab.\n2. Input amount "-500".\n3. Click "Process Payment".\n4. Observe transaction result.',
        expectedResult:
          'System rejects transaction with validation error: "Amount must be greater than zero". Account is not billed.',
        actualResult: 'Defect discovered: System approves negative transaction and credits balance.',
        status: 'Fail',
      },
      {
        id: 'tc-2',
        testCaseId: 'TC-SEC-02',
        scenario: 'Verify Login Authentication Resilience Against SQL-Like Injection Payloads',
        testType: 'Security / Robustness',
        preconditions: 'User on Login screen.',
        inputData: 'Email: admin@pesce.ac.in; Password: \' OR \'1\'=\'1',
        executionSteps:
          '1. Enter email address.\n2. Enter password payload.\n3. Click Login.',
        expectedResult:
          'Login fails with "Invalid credentials" error; no authentication token emitted.',
        actualResult: 'Defect discovered: Validation bypass allows login as admin without valid hash check.',
        status: 'Fail',
      },
      {
        id: 'tc-3',
        testCaseId: 'TC-BVA-03',
        scenario: 'Verify Password Length Minimum Constraint Enforcement on Registration',
        testType: 'Boundary Value',
        preconditions: 'Registration form open.',
        inputData: 'Password: "ab" (2 characters; minimum requirement is 8 characters).',
        executionSteps:
          '1. Enter name and email.\n2. Input 2-character password.\n3. Click Create Account.',
        expectedResult:
          'Inline validation warning: "Password must be at least 8 characters long". Submission blocked.',
        actualResult: 'Pending test execution against live simulator.',
        status: 'Untested',
      },
    ]
  );

  // Defect Reports
  const [defects, setDefects] = useState<DefectReportItem[]>(
    initialData?.reportedDefects || [
      {
        id: 'bug-1',
        bugId: 'BUG-PAY-01',
        title: 'Negative Amount Checkout Approved Without Lower Bound Validation',
        module: 'Payment',
        severity: 'Critical',
        stepsToReproduce:
          '1. Open Payment tab in simulator.\n2. Enter negative amount "-1500".\n3. Click Process Payment.',
        expectedBehavior: 'HTTP 400 Bad Request with validation message "Amount must be positive".',
        actualBehavior:
          'HTTP 200 OK: Payment gateway executes debit of ₹-1500, crediting merchant ledger incorrectly.',
        status: 'Verified',
      },
    ]
  );

  const [coverageRationale, setCoverageRationale] = useState<string>(
    initialData?.coverageRationale ||
      'Applying Equivalence Partitioning: Inputs divided into valid classes (₹1 to ₹100,000) and invalid classes (negative values, non-numeric strings, zero). Applying Boundary Value Analysis: Testing exact threshold limits (₹0.00, ₹0.01, ₹99,999.99, ₹100,000.00) to detect off-by-one errors in discount calculations and currency conversions.'
  );

  const [automationRecommendations, setAutomationRecommendations] = useState<string>(
    initialData?.automationRecommendations ||
      'Adopting Test-Driven Development (TDD) ensures negative and boundary unit tests are authored prior to implementation. Writing the zero-amount rejection test first in the Red-Green-Refactor loop guarantees payment gateway regressions are caught in the CI/CD pipeline before staging deployment.'
  );

  // -------------------------------------------------------------------
  // SIMULATED APPLICATION STATE & ENGINE
  // -------------------------------------------------------------------
  const [activeSimTab, setActiveSimTab] = useState<'login' | 'register' | 'payment'>('login');

  // Login Simulator State
  const [loginEmail, setLoginEmail] = useState<string>('student@pesce.ac.in');
  const [loginPassword, setLoginPassword] = useState<string>('');
  const [loginFeedback, setLoginFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Registration Simulator State
  const [regName, setRegName] = useState<string>('Soundarya R V');
  const [regEmail, setRegEmail] = useState<string>('soundarya@pesce.ac.in');
  const [regPassword, setRegPassword] = useState<string>('');
  const [regPhone, setRegPhone] = useState<string>('9876543210');
  const [regFeedback, setRegFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Payment Simulator State
  const [payOrderId, setPayOrderId] = useState<string>('ORD-2026-9041');
  const [payAmount, setPayAmount] = useState<string>('1500');
  const [payCard, setPayCard] = useState<string>('4532890123456789');
  const [payCvv, setPayCvv] = useState<string>('342');
  const [payCoupon, setPayCoupon] = useState<string>('');
  const [payFeedback, setPayFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Simulator Console Log
  const [consoleLogs, setConsoleLogs] = useState<string[]>([
    'System Initialized: Simulated Application Target v2.4 (Port 8080 online)',
    'Ready for student automated test cases and manual boundary testing...',
  ]);

  const [discoveredBugs, setDiscoveredBugs] = useState<string[]>(
    initialData?.discoveredDefectIds || ['BUG-PAY-01']
  );

  // Sync state upward
  useEffect(() => {
    onChange({
      testStrategySummary,
      testCases,
      reportedDefects: defects,
      discoveredDefectIds: discoveredBugs,
      coverageRationale,
      automationRecommendations,
    });
  }, [testStrategySummary, testCases, defects, discoveredBugs, coverageRationale, automationRecommendations]);

  const addLog = (log: string) => {
    setConsoleLogs((prev) => [...prev.slice(-7), `[${new Date().toLocaleTimeString()}] ${log}`]);
  };

  // 1. Simulate Login Execution
  const handleSimulateLogin = (e: React.FormEvent) => {
    e.preventDefault();
    onAction('Executed Simulated Login Action', { email: loginEmail });

    // Intentionally planted defect 1: Empty password bypass or crash
    if (!loginEmail.trim() && !loginPassword.trim()) {
      setLoginFeedback({
        type: 'error',
        message: 'CRASH: Uncaught NullPointerException at AuthFilter.java:84 (Empty parameters unhandled)',
      });
      addLog('POST /api/auth/login -> 500 INTERNAL SERVER ERROR (Crash Bug Triggered!)');
      if (!discoveredBugs.includes('BUG-LOGIN-02')) {
        setDiscoveredBugs((prev) => [...prev, 'BUG-LOGIN-02']);
      }
      return;
    }

    // Intentionally planted defect 2: SQL Injection bypass
    if (loginPassword.includes("' OR '1'='1") || loginPassword.includes("' OR 1=1")) {
      setLoginFeedback({
        type: 'error',
        message: 'CRITICAL BUG: SQL Query Manipulation Succeeded! Logged in as Administrator without password check.',
      });
      addLog('POST /api/auth/login -> 200 OK (SQL Injection Vulnerability Discovered!)');
      if (!discoveredBugs.includes('BUG-SEC-SQLI')) {
        setDiscoveredBugs((prev) => [...prev, 'BUG-SEC-SQLI']);
      }
      return;
    }

    if (loginPassword === 'ValidSecret@2026') {
      setLoginFeedback({ type: 'success', message: 'Authentication Successful. Session token generated.' });
      addLog('POST /api/auth/login -> 200 OK (Valid Credentials)');
    } else {
      setLoginFeedback({ type: 'error', message: 'Invalid credentials. Please verify your email and password.' });
      addLog('POST /api/auth/login -> 401 UNAUTHORIZED (Normal Behavior)');
    }
  };

  // 2. Simulate Registration Execution
  const handleSimulateRegister = (e: React.FormEvent) => {
    e.preventDefault();
    onAction('Executed Simulated Registration Action', { email: regEmail });

    // Intentionally planted defect 3: 2-character password accepted
    if (regPassword.length > 0 && regPassword.length < 4) {
      setRegFeedback({
        type: 'error',
        message: `DEFECT FOUND: Weak password "${regPassword}" (${regPassword.length} chars) accepted without enforcing 8-character complexity rule!`,
      });
      addLog(`POST /api/auth/register -> 201 CREATED (Defect: Password length policy bypassed!)`);
      if (!discoveredBugs.includes('BUG-REG-LEN')) {
        setDiscoveredBugs((prev) => [...prev, 'BUG-REG-LEN']);
      }
      return;
    }

    // Intentionally planted defect 4: Malformed email regex
    if (regEmail.includes('@') && !regEmail.includes('.')) {
      setRegFeedback({
        type: 'error',
        message: `DEFECT FOUND: Incomplete email "${regEmail}" accepted without Top-Level Domain validation!`,
      });
      addLog(`POST /api/auth/register -> 201 CREATED (Defect: Incomplete regex flaw!)`);
      if (!discoveredBugs.includes('BUG-REG-EMAIL')) {
        setDiscoveredBugs((prev) => [...prev, 'BUG-REG-EMAIL']);
      }
      return;
    }

    setRegFeedback({ type: 'success', message: 'Student account registered successfully.' });
    addLog('POST /api/auth/register -> 201 CREATED (Normal)');
  };

  // 3. Simulate Payment Execution
  const handleSimulatePayment = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = parseFloat(payAmount);
    onAction('Executed Simulated Payment Action', { amount: numericAmount, orderId: payOrderId });

    // Intentionally planted defect 5: Negative amount allowed
    if (numericAmount < 0) {
      setPayFeedback({
        type: 'error',
        message: `CRITICAL DEFECT FOUND: Negative amount ₹${numericAmount} processed! Account was credited instead of debited.`,
      });
      addLog(`POST /api/checkout/pay -> 200 OK (CRITICAL: Negative amount ₹${numericAmount} approved!)`);
      if (!discoveredBugs.includes('BUG-PAY-01')) {
        setDiscoveredBugs((prev) => [...prev, 'BUG-PAY-01']);
      }
      return;
    }

    // Intentionally planted defect 6: Coupon overflow
    if (payCoupon.toUpperCase() === 'OVERFLOW999') {
      setPayFeedback({
        type: 'error',
        message: 'DEFECT FOUND: Coupon applied 200% discount, causing negative invoice balance (-₹1,500)!',
      });
      addLog('POST /api/checkout/coupon -> 200 OK (Defect: Uncapped coupon discount!)');
      if (!discoveredBugs.includes('BUG-COUPON-OVERFLOW')) {
        setDiscoveredBugs((prev) => [...prev, 'BUG-COUPON-OVERFLOW']);
      }
      return;
    }

    // Intentionally planted defect 7: 1-digit CVV accepted
    if (payCvv.length < 3) {
      setPayFeedback({
        type: 'error',
        message: `DEFECT FOUND: Invalid CVV "${payCvv}" accepted (PCI-DSS requires exactly 3 or 4 digits)!`,
      });
      addLog(`POST /api/checkout/pay -> 200 OK (Defect: CVV format bypass!)`);
      if (!discoveredBugs.includes('BUG-PAY-CVV')) {
        setDiscoveredBugs((prev) => [...prev, 'BUG-PAY-CVV']);
      }
      return;
    }

    setPayFeedback({
      type: 'success',
      message: `Payment of ₹${numericAmount.toLocaleString()} processed successfully for Order ${payOrderId}.`,
    });
    addLog(`POST /api/checkout/pay -> 200 OK (Payment ₹${numericAmount} Completed)`);
  };

  const handleAddTestCase = () => {
    const newTC: TestCaseItem = {
      id: `tc-${Date.now()}`,
      testCaseId: `TC-NEW-${testCases.length + 1}`,
      scenario: 'Test Scenario Description',
      testType: 'Boundary Value',
      preconditions: 'System state initialized',
      inputData: 'Boundary input values',
      executionSteps: '1. Step one\n2. Step two',
      expectedResult: 'Expected outcome',
      actualResult: '',
      status: 'Untested',
    };
    setTestCases([...testCases, newTC]);
    onAction('Created New Test Case', { id: newTC.testCaseId });
  };

  const handleUpdateTestCase = (id: string, field: keyof TestCaseItem, value: any) => {
    setTestCases(testCases.map((tc) => (tc.id === id ? { ...tc, [field]: value } : tc)));
    onAction(`Updated Test Case ${field}`, { id, value });
  };

  const handleRemoveTestCase = (id: string) => {
    setTestCases(testCases.filter((tc) => tc.id !== id));
    onAction('Removed Test Case', { id });
  };

  const handleAddDefectReport = () => {
    const newBug: DefectReportItem = {
      id: `bug-${Date.now()}`,
      bugId: `BUG-${Date.now().toString().slice(-4)}`,
      title: 'Discovered Vulnerability / Logic Discrepancy',
      module: 'Payment',
      severity: 'High',
      stepsToReproduce: '1. Enter input...\n2. Click submit...',
      expectedBehavior: 'System should reject with proper status code.',
      actualBehavior: 'System executed invalid state.',
      status: 'New',
    };
    setDefects([...defects, newBug]);
    onAction('Logged Defect in Bug Registry', { id: newBug.bugId });
  };

  const handleUpdateDefect = (id: string, field: keyof DefectReportItem, value: any) => {
    setDefects(defects.map((d) => (d.id === id ? { ...d, [field]: value } : d)));
  };

  const handleRemoveDefect = (id: string) => {
    setDefects(defects.filter((d) => d.id !== id));
  };

  return (
    <div className="space-y-8">
      {/* 1. SIMULATED APPLICATION TARGET (Interactive Virtual Lab) */}
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-7 shadow-xl border border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center space-x-2 text-xs font-bold text-cyan-400 uppercase tracking-wider mb-1">
              <Activity className="w-4 h-4" />
              <span>Interactive Virtual Application Under Test</span>
            </div>
            <h3 className="text-xl font-black text-white">
              E-Commerce & Authentication Microservice Simulator
            </h3>
            <p className="text-xs text-slate-300 mt-0.5">
              Interact with the live target application to discover hidden functional, boundary, and security defects.
            </p>
          </div>

          <div className="flex items-center space-x-2 font-mono text-xs">
            <span className="px-3 py-1.5 rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 font-bold flex items-center space-x-1.5">
              <Bug className="w-3.5 h-3.5" />
              <span>Defects Discovered: {discoveredBugs.length} / 5</span>
            </span>
          </div>
        </div>

        {/* Tab Switcher for Simulated Modules */}
        <div className="flex items-center space-x-2 mb-6 border-b border-slate-800 pb-3">
          <button
            type="button"
            onClick={() => setActiveSimTab('login')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 ${
              activeSimTab === 'login'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/30'
                : 'text-slate-400 hover:text-white bg-slate-800/60'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>1. Login Module</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSimTab('register')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 ${
              activeSimTab === 'register'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/30'
                : 'text-slate-400 hover:text-white bg-slate-800/60'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>2. Registration Module</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSimTab('payment')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 ${
              activeSimTab === 'payment'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/30'
                : 'text-slate-400 hover:text-white bg-slate-800/60'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>3. Payment Gateway</span>
          </button>
        </div>

        {/* Simulated Forms Area */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Form (7 cols) */}
          <div className="lg:col-span-7 bg-slate-900/90 rounded-2xl p-5 border border-slate-800">
            {activeSimTab === 'login' && (
              <form onSubmit={handleSimulateLogin} className="space-y-4">
                <span className="text-xs font-bold text-cyan-300 uppercase tracking-wider block">
                  Simulated Login Endpoint (/api/auth/login)
                </span>

                <div>
                  <label className="text-[11px] font-bold text-slate-300 block mb-1">Email / Username</label>
                  <input
                    type="text"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="e.g. admin@pesce.ac.in"
                    className="w-full text-xs px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white font-mono focus:ring-2 focus:ring-cyan-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-300 block mb-1">
                    Password (Try boundary strings, blanks, or injection tests)
                  </label>
                  <input
                    type="text"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter password..."
                    className="w-full text-xs px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white font-mono focus:ring-2 focus:ring-cyan-500"
                  />
                </div>

                <div className="flex items-center justify-between pt-2">
                  <span className="text-[11px] text-slate-400 italic">Valid credential: ValidSecret@2026</span>
                  <button
                    type="submit"
                    className="inline-flex items-center space-x-1.5 px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold rounded-xl transition-all shadow-md"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Execute POST Request</span>
                  </button>
                </div>

                {loginFeedback && (
                  <div
                    className={`p-3 rounded-xl text-xs font-medium border mt-3 ${
                      loginFeedback.type === 'error'
                        ? 'bg-rose-950/60 text-rose-300 border-rose-800'
                        : 'bg-emerald-950/60 text-emerald-300 border-emerald-800'
                    }`}
                  >
                    {loginFeedback.message}
                  </div>
                )}
              </form>
            )}

            {activeSimTab === 'register' && (
              <form onSubmit={handleSimulateRegister} className="space-y-4">
                <span className="text-xs font-bold text-cyan-300 uppercase tracking-wider block">
                  Simulated Registration Endpoint (/api/auth/register)
                </span>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-slate-300 block mb-1">Full Name</label>
                    <input
                      type="text"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-300 block mb-1">Email</label>
                    <input
                      type="text"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-300 block mb-1">
                    Password (Policy requires 8+ chars; test short lengths like "ab")
                  </label>
                  <input
                    type="text"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Enter password to test policy..."
                    className="w-full text-xs px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white font-mono"
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    className="inline-flex items-center space-x-1.5 px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold rounded-xl transition-all shadow-md"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Execute Registration</span>
                  </button>
                </div>

                {regFeedback && (
                  <div
                    className={`p-3 rounded-xl text-xs font-medium border mt-3 ${
                      regFeedback.type === 'error'
                        ? 'bg-rose-950/60 text-rose-300 border-rose-800'
                        : 'bg-emerald-950/60 text-emerald-300 border-emerald-800'
                    }`}
                  >
                    {regFeedback.message}
                  </div>
                )}
              </form>
            )}

            {activeSimTab === 'payment' && (
              <form onSubmit={handleSimulatePayment} className="space-y-4">
                <span className="text-xs font-bold text-cyan-300 uppercase tracking-wider block">
                  Simulated Payment Gateway Endpoint (/api/checkout/pay)
                </span>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-slate-300 block mb-1">Order Reference</label>
                    <input
                      type="text"
                      value={payOrderId}
                      onChange={(e) => setPayOrderId(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-300 block mb-1">
                      Amount in ₹ (Test negative like "-500" or 0)
                    </label>
                    <input
                      type="number"
                      value={payAmount}
                      onChange={(e) => setPayAmount(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2">
                    <label className="text-[11px] font-bold text-slate-300 block mb-1">Card Number (16 digits)</label>
                    <input
                      type="text"
                      value={payCard}
                      onChange={(e) => setPayCard(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-300 block mb-1">CVV (Test 1 digit)</label>
                    <input
                      type="text"
                      value={payCvv}
                      onChange={(e) => setPayCvv(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-300 block mb-1">
                    Coupon Code (Test "OVERFLOW999")
                  </label>
                  <input
                    type="text"
                    value={payCoupon}
                    onChange={(e) => setPayCoupon(e.target.value)}
                    placeholder="Enter coupon code..."
                    className="w-full text-xs px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white font-mono"
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    className="inline-flex items-center space-x-1.5 px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold rounded-xl transition-all shadow-md"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Process Payment</span>
                  </button>
                </div>

                {payFeedback && (
                  <div
                    className={`p-3 rounded-xl text-xs font-medium border mt-3 ${
                      payFeedback.type === 'error'
                        ? 'bg-rose-950/60 text-rose-300 border-rose-800'
                        : 'bg-emerald-950/60 text-emerald-300 border-emerald-800'
                    }`}
                  >
                    {payFeedback.message}
                  </div>
                )}
              </form>
            )}
          </div>

          {/* Right Live Terminal & Discovery Checklist (5 cols) */}
          <div className="lg:col-span-5 bg-black/60 rounded-2xl p-4 border border-slate-800 font-mono text-xs flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center space-x-2 text-slate-400 pb-2 border-b border-slate-800 mb-2">
                <Terminal className="w-4 h-4 text-cyan-400" />
                <span className="font-bold text-slate-200">Server Telemetry Log (Port 8080)</span>
              </div>
              <div className="space-y-1.5 text-[11px] text-slate-300 overflow-y-auto max-h-48">
                {consoleLogs.map((log, i) => (
                  <div
                    key={i}
                    className={`leading-relaxed ${
                      log.includes('CRITICAL') || log.includes('Defect')
                        ? 'text-rose-400 font-bold'
                        : 'text-slate-400'
                    }`}
                  >
                    {log}
                  </div>
                ))}
              </div>
            </div>

            {/* Discovered Bugs Checklist */}
            <div className="pt-3 border-t border-slate-800">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                Discovery Checklist:
              </span>
              <div className="space-y-1 text-[11px]">
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">1. Negative Amount Payment Bypass</span>
                  <span className={discoveredBugs.includes('BUG-PAY-01') ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
                    {discoveredBugs.includes('BUG-PAY-01') ? '✓ Discovered' : '○ Undiscovered'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">2. SQL Injection Authentication Bypass</span>
                  <span className={discoveredBugs.includes('BUG-SEC-SQLI') ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
                    {discoveredBugs.includes('BUG-SEC-SQLI') ? '✓ Discovered' : '○ Undiscovered'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">3. 2-Character Password Policy Flaw</span>
                  <span className={discoveredBugs.includes('BUG-REG-LEN') ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
                    {discoveredBugs.includes('BUG-REG-LEN') ? '✓ Discovered' : '○ Undiscovered'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">4. Coupon Discount Overflow Bug</span>
                  <span className={discoveredBugs.includes('BUG-COUPON-OVERFLOW') ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
                    {discoveredBugs.includes('BUG-COUPON-OVERFLOW') ? '✓ Discovered' : '○ Undiscovered'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. DEFECT REPORTING REGISTRY */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-rose-50 text-rose-600 rounded-xl">
              <Bug className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                2. Formal Defect & Bug Reporting Panel
              </h3>
              <p className="text-xs text-slate-500">
                Document discovered vulnerabilities, reproduction steps, and severity classifications.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAddDefectReport}
            disabled={isReadOnly}
            className="inline-flex items-center space-x-1.5 text-xs px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl transition-all shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>Report Defect</span>
          </button>
        </div>

        <div className="space-y-4">
          {defects.map((bug) => (
            <div
              key={bug.id}
              className="p-4 rounded-xl border border-rose-200 bg-rose-50/30 hover:border-rose-300 transition-colors space-y-3 text-xs"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center space-x-2">
                  <span className="px-2 py-0.5 rounded font-mono font-bold bg-rose-600 text-white text-[10px]">
                    {bug.bugId}
                  </span>
                  <input
                    type="text"
                    value={bug.title}
                    disabled={isReadOnly}
                    onChange={(e) => handleUpdateDefect(bug.id, 'title', e.target.value)}
                    className="font-bold text-slate-900 bg-transparent border-b border-dashed border-slate-300 focus:outline-none focus:border-rose-500 text-xs w-72"
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <select
                    value={bug.severity}
                    disabled={isReadOnly}
                    onChange={(e) => handleUpdateDefect(bug.id, 'severity', e.target.value)}
                    className="px-2 py-1 rounded bg-white border border-slate-300 text-[11px] font-bold text-slate-800"
                  >
                    <option value="Critical">Critical</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>

                  <select
                    value={bug.module}
                    disabled={isReadOnly}
                    onChange={(e) => handleUpdateDefect(bug.id, 'module', e.target.value)}
                    className="px-2 py-1 rounded bg-white border border-slate-300 text-[11px] font-bold text-slate-800"
                  >
                    <option value="Payment">Payment</option>
                    <option value="Login">Login</option>
                    <option value="Registration">Registration</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => handleRemoveDefect(bug.id)}
                    disabled={isReadOnly || defects.length <= 1}
                    className="text-slate-400 hover:text-rose-600 p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">
                    Steps to Reproduce
                  </label>
                  <textarea
                    rows={2}
                    value={bug.stepsToReproduce}
                    disabled={isReadOnly}
                    onChange={(e) => handleUpdateDefect(bug.id, 'stepsToReproduce', e.target.value)}
                    className="w-full text-xs p-2 bg-white border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">
                    Expected Behavior
                  </label>
                  <textarea
                    rows={2}
                    value={bug.expectedBehavior}
                    disabled={isReadOnly}
                    onChange={(e) => handleUpdateDefect(bug.id, 'expectedBehavior', e.target.value)}
                    className="w-full text-xs p-2 bg-white border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">
                    Actual Observed Behavior
                  </label>
                  <textarea
                    rows={2}
                    value={bug.actualBehavior}
                    disabled={isReadOnly}
                    onChange={(e) => handleUpdateDefect(bug.id, 'actualBehavior', e.target.value)}
                    className="w-full text-xs p-2 bg-white border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. TEST CASE MANAGEMENT SUITE */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
              <CheckSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                3. Comprehensive Test Case Management Suite
              </h3>
              <p className="text-xs text-slate-500">
                Define preconditions, input parameters, execution steps, expected outcomes, and actual pass/fail statuses.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAddTestCase}
            disabled={isReadOnly}
            className="inline-flex items-center space-x-1.5 text-xs px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>Add Test Case</span>
          </button>
        </div>

        <div className="space-y-4">
          {testCases.map((tc) => (
            <div
              key={tc.id}
              className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 hover:border-slate-300 transition-colors space-y-3 text-xs"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center space-x-2">
                  <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-blue-600 text-white">
                    {tc.testCaseId}
                  </span>
                  <input
                    type="text"
                    value={tc.scenario}
                    disabled={isReadOnly}
                    onChange={(e) => handleUpdateTestCase(tc.id, 'scenario', e.target.value)}
                    className="font-bold text-slate-900 bg-transparent border-b border-dashed border-slate-300 focus:outline-none focus:border-blue-500 text-xs w-80"
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <select
                    value={tc.testType}
                    disabled={isReadOnly}
                    onChange={(e) => handleUpdateTestCase(tc.id, 'testType', e.target.value)}
                    className="px-2 py-1 rounded bg-white border border-slate-300 text-[11px] font-semibold text-slate-700"
                  >
                    <option value="Boundary Value">Boundary Value</option>
                    <option value="Negative">Negative Testing</option>
                    <option value="Positive">Positive Functional</option>
                    <option value="Security / Robustness">Security / Robustness</option>
                  </select>

                  <select
                    value={tc.status}
                    disabled={isReadOnly}
                    onChange={(e) => handleUpdateTestCase(tc.id, 'status', e.target.value)}
                    className={`text-[11px] font-bold px-2.5 py-1 rounded border ${
                      tc.status === 'Pass'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                        : tc.status === 'Fail'
                        ? 'bg-rose-50 text-rose-700 border-rose-300'
                        : 'bg-slate-100 text-slate-700 border-slate-300'
                    }`}
                  >
                    <option value="Pass">Pass</option>
                    <option value="Fail">Fail</option>
                    <option value="Blocked">Blocked</option>
                    <option value="Untested">Untested</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => handleRemoveTestCase(tc.id)}
                    disabled={isReadOnly || testCases.length <= 1}
                    className="text-slate-400 hover:text-rose-600 p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                    Preconditions & Input Data
                  </label>
                  <input
                    type="text"
                    value={tc.inputData}
                    disabled={isReadOnly}
                    onChange={(e) => handleUpdateTestCase(tc.id, 'inputData', e.target.value)}
                    className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-300 rounded font-mono"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                    Expected Behavioral Result
                  </label>
                  <input
                    type="text"
                    value={tc.expectedResult}
                    disabled={isReadOnly}
                    onChange={(e) => handleUpdateTestCase(tc.id, 'expectedResult', e.target.value)}
                    className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-300 rounded"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. COVERAGE RATIONALE & TDD STRATEGY */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h4 className="text-sm font-bold text-slate-900 mb-1">
            4. Equivalence Partitioning & Boundary Coverage Rationale
          </h4>
          <p className="text-xs text-slate-500 mb-2">
            Justify how boundary values detect off-by-one errors and edge cases.
          </p>
          <textarea
            rows={3}
            value={coverageRationale}
            disabled={isReadOnly}
            onChange={(e) => setCoverageRationale(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs text-slate-900 focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h4 className="text-sm font-bold text-slate-900 mb-1">
            5. Test-Driven Development (TDD) Red-Green-Refactor Loop
          </h4>
          <p className="text-xs text-slate-500 mb-2">
            Explain how authoring failing tests prior to implementation prevents defect escapes.
          </p>
          <textarea
            rows={3}
            value={automationRecommendations}
            disabled={isReadOnly}
            onChange={(e) => setAutomationRecommendations(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs text-slate-900 focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>
    </div>
  );
};
