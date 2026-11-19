import { Course } from '../types';

export interface LabDefinition {
  id: string;
  labNumber: number;
  title: string;
  unit: string;
  unitNumber: number;
  co: string;
  bloom: string;
  scenarioTitle: string;
  scenarioDescription: string;
  interactiveTools: string[];
  challengeType: string;
  defaultChallengeId: string;
  iconName:
    | 'Layers'
    | 'GitBranch'
    | 'Zap'
    | 'BookOpen'
    | 'Bug'
    | 'ShieldAlert'
    | 'Calculator'
    | 'Radio'
    | 'Activity'
    | 'Sliders'
    | 'Cpu'
    | 'Sparkles'
    | 'Scale'
    | 'Target'
    | 'Database'
    | 'Lock'
    | 'Search'
    | 'Network'
    | 'Wifi'
    | 'Share2'
    | 'ShieldCheck'
    | 'Flame'
    | 'Gauge'
    | 'Wind'
    | 'BrainCircuit';
  color: string;
}

export function getVirtualLabsForCourse(course: Course): LabDefinition[] {
  const code = (course.course_code || '').toUpperCase();
  const cName = (course.course_name || '').toLowerCase();
  const cid = course.id;

  // 1. Digital Signal Processing (ECE - P22EC501)
  if (code.includes('EC501') || cName.includes('signal processing')) {
    return [
      {
        id: `lab-${cid}-1`,
        labNumber: 1,
        title: 'Discrete-Time FIR/IIR Filter Design & 50Hz ECG Notch Lab',
        unit: 'Unit II — Digital Filter Design Techniques',
        unitNumber: 2,
        co: 'CO2',
        bloom: 'Apply (L3)',
        scenarioTitle: 'Biomedical ICU Telemetry: 50Hz AC Mains Hum FIR Notch Filter',
        scenarioDescription:
          'Design an equiripple/windowed discrete-time FIR bandstop filter operating at 500 Hz sampling. Interactively tune cutoff frequencies, adjust filter order, select window functions (Hamming/Blackman), and observe real-time suppression of 50Hz noise with zero ST-segment phase distortion.',
        interactiveTools: [
          'Interactive Cutoff Frequency ($f_0$) & Order Slider',
          'Live Window Function Selector (Hamming, Hanning, Blackman)',
          'Real-time Magnitude Response Curve |H(f)| (dB)',
          'Complex Z-Plane Pole-Zero Stability Unit Circle',
          'Simulated Biomedical Corrupted ECG Telemetry Signal',
        ],
        challengeType: 'DSP Filter',
        defaultChallengeId: `ch-${cid}-dsp-001`,
        iconName: 'Radio',
        color: 'cyan',
      },
      {
        id: `lab-${cid}-2`,
        labNumber: 2,
        title: 'Radar Doppler FFT Windowing & Spectral Leakage Lab',
        unit: 'Unit III — Discrete Fourier Transform & FFT Algorithms',
        unitNumber: 3,
        co: 'CO3',
        bloom: 'Analyze (L4)',
        scenarioTitle: 'Coastal Doppler Radar Surveillance: Sidelobe Leakage & Target Detection',
        scenarioDescription:
          'Analyze spectral resolution vs dynamic range. Apply Rectangular, Hanning, and Blackman windows to dual synthetic radar tones separated by 1.5 bins. Observe sidelobe suppression and detect weak fishing vessels masked by cargo ship reflections.',
        interactiveTools: [
          'FFT Window Function Benchmark Selector',
          'Dual-Tone Synthetic Radar Signal Generator',
          'Live FFT Magnitude Spectrum Analyzer',
          'Sidelobe Attenuation vs Mainlobe Width Comparator',
          'CFAR Detection Threshold Configurator',
        ],
        challengeType: 'DSP Filter',
        defaultChallengeId: `ch-${cid}-dsp-002`,
        iconName: 'Activity',
        color: 'blue',
      },
      {
        id: `lab-${cid}-3`,
        labNumber: 3,
        title: 'Audio ADC Quantization Noise & SQNR Optimization Lab',
        unit: 'Unit I — Discrete-Time Signals & Systems',
        unitNumber: 1,
        co: 'CO1',
        bloom: 'Apply (L3)',
        scenarioTitle: 'Hi-Fi Audio Telemetry: 8-Bit vs 16-Bit vs 24-Bit Dynamic Range Verification',
        scenarioDescription:
          'Simulate uniform quantization of high-resolution acoustic signals. Verify 6.02N + 1.76 dB rule, inject dither to eliminate harmonic distortion spikes, and measure Signal-to-Quantization-Noise Ratio.',
        interactiveTools: [
          'Bit-Depth Quantization Slider (8-bit to 24-bit)',
          'Live Triangular/Gaussian Dither Injector',
          'Quantization Error Waveform Visualizer',
          'SQNR Dynamic Range Gauge',
        ],
        challengeType: 'DSP Filter',
        defaultChallengeId: `ch-${cid}-dsp-003`,
        iconName: 'Sliders',
        color: 'indigo',
      },
      {
        id: `lab-${cid}-4`,
        labNumber: 4,
        title: 'Multirate DSP Decimation & Interpolation Lab',
        unit: 'Unit IV — Multirate Digital Signal Processing',
        unitNumber: 4,
        co: 'CO4',
        bloom: 'Apply (L3)',
        scenarioTitle: 'Software-Defined Radio: Sample Rate Conversion & Polyphase Anti-Aliasing',
        scenarioDescription:
          'Downsample broadband RF baseband signals using polyphase FIR decimation. Analyze anti-aliasing pre-filter requirements and observe spectral fold-over anomalies in real-time frequency domains.',
        interactiveTools: [
          'Integer Decimation (M) & Interpolation (L) Controls',
          'Anti-Aliasing Polyphase Filter Bank Selector',
          'Spectral Fold-over & Imaging Visualizer',
          'Computational Complexity (MACs/sec) Monitor',
        ],
        challengeType: 'DSP Filter',
        defaultChallengeId: `ch-${cid}-dsp-004`,
        iconName: 'Cpu',
        color: 'purple',
      },
    ];
  }

  // 2. Machine Learning & Deep Learning (AIML - P22AI501)
  if (code.includes('AI501') || cName.includes('machine learning')) {
    return [
      {
        id: `lab-${cid}-1`,
        labNumber: 1,
        title: 'FinTech Credit Risk: Class Imbalance & Cost-Sensitive Calibration Lab',
        unit: 'Unit II — Supervised Learning & Cost-Sensitive Methods',
        unitNumber: 2,
        co: 'CO2',
        bloom: 'Apply (L3)',
        scenarioTitle: 'Bangalore Micro-Lending: 1.4% Default Rate Decision Optimization',
        scenarioDescription:
          'Tackle severe class imbalance where 98.6% accuracy is deceptive. Interactively adjust decision thresholds, tune SMOTE synthetic oversampling ratios, select Focal Loss vs BCE, observe live Confusion Matrix transitions, and minimize portfolio dollar default loss.',
        interactiveTools: [
          'Real-time Decision Threshold Slider ($\tau \in [0.05, 0.85]$)',
          'SMOTE Synthetic Oversampling Ratio Slider (0-100%)',
          'Live 2x2 Confusion Matrix (TP, FP, TN, FN)',
          'Interactive ROC Curve with Animated Operating Point',
          'Cost-Sensitive Dollar Loss Portfolio Gauge',
          'Feature Importance Sensitivity Matrix',
        ],
        challengeType: 'Machine Learning Imbalance',
        defaultChallengeId: `ch-${cid}-ml-001`,
        iconName: 'BrainCircuit',
        color: 'purple',
      },
      {
        id: `lab-${cid}-2`,
        labNumber: 2,
        title: 'Oncology Diagnostic Vision: Patient Group-K-Fold & Uncertainty Lab',
        unit: 'Unit III — Model Evaluation, Cross-Validation & Calibration',
        unitNumber: 3,
        co: 'CO3',
        bloom: 'Analyze (L4)',
        scenarioTitle: 'Hospital Melanoma Screening: Eliminating Patient-Level Data Leakage',
        scenarioDescription:
          'Audit dermatoscopic dataset for patient cross-slice leakage. Configure Stratified Group-K-Fold partitioning, apply Monte-Carlo Dropout uncertainty quantification, and design automated rejection gates for ambiguous clinical biopsies.',
        interactiveTools: [
          'Patient Slice Dependency Auditor',
          'Stratified Group-K-Fold Partition Builder',
          'Epistemic vs Aleatoric Uncertainty Gauge',
          'Perturbation & Scanner Noise Robustness Testbed',
        ],
        challengeType: 'Machine Learning Imbalance',
        defaultChallengeId: `ch-${cid}-ml-002`,
        iconName: 'Target',
        color: 'rose',
      },
      {
        id: `lab-${cid}-3`,
        labNumber: 3,
        title: 'Deep Neural Network Backpropagation & Learning Rate Tuner Lab',
        unit: 'Unit IV — Deep Neural Architectures & Optimization',
        unitNumber: 4,
        co: 'CO4',
        bloom: 'Apply (L3)',
        scenarioTitle: 'Gradient Vanishing & Exploding in Deep Residual Networks',
        scenarioDescription:
          'Adjust learning rate schedules (Cosine Annealing vs Warmup), configure optimizer momentum (AdamW vs SGD), and observe real-time loss surface convergence and gradient norm distributions.',
        interactiveTools: [
          'Optimizer Selector (SGD, Adam, AdamW, RMSProp)',
          'Interactive Learning Rate & Batch Size Sliders',
          'Live 2D Loss Contour & Trajectory Animator',
          'Gradient Norm Vanishing / Exploding Alert Bar',
        ],
        challengeType: 'Machine Learning Imbalance',
        defaultChallengeId: `ch-${cid}-ml-003`,
        iconName: 'Sparkles',
        color: 'indigo',
      },
      {
        id: `lab-${cid}-4`,
        labNumber: 4,
        title: 'Model Fairness & Production Concept Drift Simulator',
        unit: 'Unit V — AI Governance, Fairness & MLOps',
        unitNumber: 5,
        co: 'CO5',
        bloom: 'Evaluate (L5)',
        scenarioTitle: 'Demographic Parity & Post-Pandemic Economic Shift Detection',
        scenarioDescription:
          'Monitor production streaming predictions. Detect population distribution drift using Kolmogorov-Smirnov statistical tests and enforce equalized odds across demographic applicant cohorts.',
        interactiveTools: [
          'Demographic Parity & Equalized Odds Matrix',
          'Population Stability Index (PSI) Drift Monitor',
          'Production Telemetry Canary Deployer',
        ],
        challengeType: 'Machine Learning Imbalance',
        defaultChallengeId: `ch-${cid}-ml-004`,
        iconName: 'Scale',
        color: 'amber',
      },
    ];
  }

  // 3. Database Management Systems (CSE - P22CS502)
  if (code.includes('CS502') || cName.includes('database')) {
    return [
      {
        id: `lab-${cid}-1`,
        labNumber: 1,
        title: 'ACID Concurrency Control & Deadlock Resolution Lab',
        unit: 'Unit II — Transaction Management & Concurrency Control',
        unitNumber: 2,
        co: 'CO2',
        bloom: 'Apply (L3)',
        scenarioTitle: 'E-Commerce Diwali Flash Sale: ACID Concurrency & Two-Phase Locking',
        scenarioDescription:
          'Step concurrent transactions step-by-step. Discover circular wait-for locks on inventory and payment ledgers, trigger interactive deadlock cycle alarms, and implement SELECT FOR UPDATE SKIP LOCKED to eliminate overselling.',
        interactiveTools: [
          'Two-Transaction Concurrent Interactive Stepper (Tx1 & Tx2)',
          'ANSI SQL Isolation Level Selector (Read Committed to Serializable)',
          'Live Lock Table & Wait-For Graph (Cycle Detector)',
          'Deadlock Alarm & Victim Rollback Engine',
          'High-Concurrency Inventory Reservation Protocol Builder',
        ],
        challengeType: 'DBMS Concurrency',
        defaultChallengeId: `ch-${cid}-db-001`,
        iconName: 'Database',
        color: 'blue',
      },
      {
        id: `lab-${cid}-2`,
        labNumber: 2,
        title: 'Query Optimizer: B-Tree Index vs Sequential Scan Lab',
        unit: 'Unit III — Indexing, Hashing & Query Optimization',
        unitNumber: 3,
        co: 'CO3',
        bloom: 'Analyze (L4)',
        scenarioTitle: 'Karnataka Land Registry: 5-Million Record Query Cost Optimization',
        scenarioDescription:
          'Benchmark query execution plans using EXPLAIN ANALYZE. Toggle balanced B-Tree indices, inspect disk page block I/O reads (14,280 pages down to 4 pages), and optimize composite index column ordering.',
        interactiveTools: [
          'B-Tree Balanced Tree Index Toggle Button',
          'EXPLAIN ANALYZE Cost Plan Comparator',
          'Disk Block Buffer Cache Hit Ratio Gauge',
          'Composite Key Leftmost Prefix Validator',
        ],
        challengeType: 'DBMS Concurrency',
        defaultChallengeId: `ch-${cid}-db-002`,
        iconName: 'Search',
        color: 'emerald',
      },
      {
        id: `lab-${cid}-3`,
        labNumber: 3,
        title: 'Relational Normalization & Functional Dependency Lab',
        unit: 'Unit I — Relational Model & Normalization Theory',
        unitNumber: 1,
        co: 'CO1',
        bloom: 'Apply (L3)',
        scenarioTitle: 'University Examination Management: 1NF to BCNF Decomposition',
        scenarioDescription:
          'Decompose anomalous universal relations with update, insertion, and deletion anomalies into lossless join, dependency-preserving 3NF and BCNF schema architectures.',
        interactiveTools: [
          'Functional Dependency (FD) Graph Builder',
          'Anomaly Detection Matrix (Insertion / Deletion)',
          'Lossless Join & Dependency Preservation Checker',
          'Decomposed Table Schema Inspector',
        ],
        challengeType: 'DBMS Concurrency',
        defaultChallengeId: `ch-${cid}-db-003`,
        iconName: 'Lock',
        color: 'indigo',
      },
      {
        id: `lab-${cid}-4`,
        labNumber: 4,
        title: 'Distributed Sharding & Horizontal Partitioning Lab',
        unit: 'Unit IV — Distributed & NoSQL Database Architectures',
        unitNumber: 4,
        co: 'CO4',
        bloom: 'Apply (L3)',
        scenarioTitle: 'UPI Payment Switch: Hash-Based vs Range-Based Partition Key Sizing',
        scenarioDescription:
          'Distribute banking ledger tables across 8 storage shards. Identify data hot-spots caused by timestamp keys and re-balance partitions using consistent hashing with virtual nodes.',
        interactiveTools: [
          'Partition Key Sizing & Consistent Hash Ring',
          'Shard Balance & Hot-Spot Distribution Radar',
          'Cross-Shard Two-Phase Commit Latency Monitor',
        ],
        challengeType: 'DBMS Concurrency',
        defaultChallengeId: `ch-${cid}-db-004`,
        iconName: 'Database',
        color: 'purple',
      },
    ];
  }

  // 4. Computer Networks & Protocols (CSE - P22CS503)
  if (code.includes('CS503') || cName.includes('network')) {
    return [
      {
        id: `lab-${cid}-1`,
        labNumber: 1,
        title: 'Campus Network VLSM Subnetting & CIDR Lab',
        unit: 'Unit II — Network Layer: IP Addressing & Subnetting',
        unitNumber: 2,
        co: 'CO2',
        bloom: 'Apply (L3)',
        scenarioTitle: 'PESCE Campus LAN: Multi-Department Variable Length Subnet Masking',
        scenarioDescription:
          'Design an optimal subnet plan from base block 10.50.0.0/16. Use the interactive CIDR slider (/24 to /30) to compute network addresses, broadcast boundaries, and usable host pools with zero IP address wastage.',
        interactiveTools: [
          'Interactive CIDR Prefix Length Slider (/24 to /30)',
          'Live Subnet Mask & Usable IP Range Calculator',
          'Broadcast Boundary & Host Capacity Counter',
          'Multi-Department VLSM Address Allocation Table',
        ],
        challengeType: 'Network Topology',
        defaultChallengeId: `ch-${cid}-net-001`,
        iconName: 'Network',
        color: 'blue',
      },
      {
        id: `lab-${cid}-2`,
        labNumber: 2,
        title: '802.1Q Multi-VLAN Segmentation & Firewall ACL Lab',
        unit: 'Unit II — VLANs, Trunking & Access Control Lists',
        unitNumber: 2,
        co: 'CO2',
        bloom: 'Apply (L3)',
        scenarioTitle: 'Institutional Security: Isolating Student Labs from Exam Grading Servers',
        scenarioDescription:
          'Configure isolated 802.1Q VLANs. Build stateless Access Control Lists on the Core Router, send simulated ICMP ping packets, and observe real-time packet filtering preventing student probes on port 5432.',
        interactiveTools: [
          'Interactive Campus Network Canvas with Visual Nodes',
          'Live ICMP Ping / Packet Traversal Simulator',
          'Router-on-a-Stick Extended ACL Rule Builder',
          'Real-time Packet Dropped / Delivered Indicator',
        ],
        challengeType: 'Network Topology',
        defaultChallengeId: `ch-${cid}-net-002`,
        iconName: 'ShieldCheck',
        color: 'emerald',
      },
      {
        id: `lab-${cid}-3`,
        labNumber: 3,
        title: 'TCP Sliding Window, Flow Control & AIMD Congestion Lab',
        unit: 'Unit III — Transport Layer Protocols: TCP vs UDP',
        unitNumber: 3,
        co: 'CO3',
        bloom: 'Analyze (L4)',
        scenarioTitle: 'Trans-Oceanic Fiber Link: TCP Reno / Cubic Congestion Window Simulation',
        scenarioDescription:
          'Simulate TCP Slow Start, Congestion Avoidance, Fast Retransmit, and Additive Increase Multiplicative Decrease (AIMD). Tune receiver window (rwnd) to prevent buffer overflow.',
        interactiveTools: [
          'Packet Loss Rate & Round-Trip Time (RTT) Sliders',
          'Live Congestion Window (cwnd) Sawtooth Graph',
          'Receiver Buffer Occupancy & Flow Control Gauge',
          'Selective Acknowledgment (SACK) Toggle',
        ],
        challengeType: 'Network Topology',
        defaultChallengeId: `ch-${cid}-net-003`,
        iconName: 'Wifi',
        color: 'purple',
      },
      {
        id: `lab-${cid}-4`,
        labNumber: 4,
        title: 'OSPF Dynamic Routing & Link-State Convergence Lab',
        unit: 'Unit IV — Routing Algorithms: Distance Vector vs Link State',
        unitNumber: 4,
        co: 'CO4',
        bloom: 'Apply (L3)',
        scenarioTitle: 'State-Wide ISP Backbone: Dijkstra SPF Shortest Path & Link Failure',
        scenarioDescription:
          'Construct an OSPF single-area network. Inject simulated fiber cut link failures, inspect Link-State Advertisements (LSAs), and measure Dijkstra shortest path convergence times.',
        interactiveTools: [
          'Dijkstra Shortest Path First (SPF) Visual Graph',
          'Fiber Cut Link Failure Injector',
          'Link Cost Metric Tuning (100 Mbps vs 10 Gbps)',
          'OSPF Convergence Latency Stopwatch',
        ],
        challengeType: 'Network Topology',
        defaultChallengeId: `ch-${cid}-net-004`,
        iconName: 'Share2',
        color: 'cyan',
      },
    ];
  }

  // 5. Applied Thermodynamics & Energy Engineering (Mechanical - P22ME501)
  if (code.includes('ME501') || cName.includes('thermodynamics')) {
    return [
      {
        id: `lab-${cid}-1`,
        labNumber: 1,
        title: 'Rankine Reheat-Regenerative Thermal Power Plant Lab',
        unit: 'Unit II — Vapor Power Cycles & Steam Turbines',
        unitNumber: 2,
        co: 'CO2',
        bloom: 'Apply (L3)',
        scenarioTitle: 'Raichur 500 MW Supercritical Power Station: Cycle Efficiency Optimization',
        scenarioDescription:
          'Analyze real Rankine cycle state points. Adjust boiler pressure (8-24 MPa), superheat temperature (420-620°C), and reheat pressure ratio. Plot the dynamic T-s Mollier diagram, optimize thermal efficiency, and keep LP turbine moisture below 12% to prevent blade erosion.',
        interactiveTools: [
          'Boiler Pressure ($P_1$) & Superheat Temp ($T_1$) Sliders',
          'Reheat Pressure Ratio ($P_{rh}/P_b$) Optimizer',
          'Interactive Temperature-Entropy (T-s) Vapor Dome SVG Diagram',
          'Turbine Exit Steam Quality ($x_4$) Erosion Alarm',
          'Closed Feedwater Heater Stage Selectors (0-3 stages)',
          'Plant Net Thermal Efficiency & Heat Rate Gauge',
        ],
        challengeType: 'Thermodynamics Cycle',
        defaultChallengeId: `ch-${cid}-thermo-001`,
        iconName: 'Flame',
        color: 'amber',
      },
      {
        id: `lab-${cid}-2`,
        labNumber: 2,
        title: 'Shell & Tube Heat Exchanger LMTD & NTU Lab',
        unit: 'Unit III — Heat Transfer & Heat Exchangers',
        unitNumber: 3,
        co: 'CO3',
        bloom: 'Apply (L3)',
        scenarioTitle: 'Chemical Refinery: Counter-Flow vs Parallel-Flow Condenser Sizing',
        scenarioDescription:
          'Model counter-flow heat exchange. Adjust mass flow rates of cooling water, calculate Logarithmic Mean Temperature Difference (LMTD) and Number of Transfer Units (NTU), and analyze fouling factor penalties.',
        interactiveTools: [
          'Parallel vs Counter-Flow Flow Arrangement Toggle',
          'Fluid Mass Flow Rate & Specific Heat Sliders',
          'Live Temperature Profile Along Tube Length',
          'Effectiveness (ε-NTU) Performance Radar',
        ],
        challengeType: 'Thermodynamics Cycle',
        defaultChallengeId: `ch-${cid}-thermo-002`,
        iconName: 'Wind',
        color: 'cyan',
      },
      {
        id: `lab-${cid}-3`,
        labNumber: 3,
        title: 'Internal Combustion Engine Air-Standard Otto & Diesel Lab',
        unit: 'Unit I — Gas Power Cycles: Otto, Diesel & Dual',
        unitNumber: 1,
        co: 'CO1',
        bloom: 'Analyze (L4)',
        scenarioTitle: 'Automotive Engine: Compression Ratio & Engine Knock Mitigation',
        scenarioDescription:
          'Simulate 4-stroke spark ignition engine. Adjust compression ratio (r=8 to r=14), observe P-v indicator diagram changes, compute Mean Effective Pressure (MEP), and identify auto-ignition knock limits.',
        interactiveTools: [
          'Compression Ratio (r) & Cut-off Ratio Sliders',
          'Pressure-Volume (P-v) Dynamic Indicator Diagram',
          'Mean Effective Pressure (MEP) & Indicated Power Gauge',
          'Knock / Detonation Boundary Threshold',
        ],
        challengeType: 'Thermodynamics Cycle',
        defaultChallengeId: `ch-${cid}-thermo-003`,
        iconName: 'Gauge',
        color: 'rose',
      },
      {
        id: `lab-${cid}-4`,
        labNumber: 4,
        title: 'Vapor Compression Refrigeration (VCR) & Heat Pump COP Lab',
        unit: 'Unit IV — Refrigeration Systems & Psychrometrics',
        unitNumber: 4,
        co: 'CO4',
        bloom: 'Apply (L3)',
        scenarioTitle: 'Cold Storage Facility: R134a Coefficient of Performance (COP) Tuning',
        scenarioDescription:
          'Evaluate eco-friendly refrigerants. Adjust evaporator and condenser saturation temperatures, observe sub-cooling and superheating benefits on p-h diagrams, and maximize energy efficiency ratio.',
        interactiveTools: [
          'Refrigerant Selector (R134a, R410A, R290 Propane)',
          'Evaporator & Condenser Saturation Pressure Sliders',
          'Pressure-Enthalpy (p-h) Cycle Visualizer',
          'Coefficient of Performance (COP) Real-time Indicator',
        ],
        challengeType: 'Thermodynamics Cycle',
        defaultChallengeId: `ch-${cid}-thermo-004`,
        iconName: 'Activity',
        color: 'blue',
      },
    ];
  }

  // 6. Default: Software Engineering & Management (CSE - P22CS501)
  if (code.includes('CS501') || cName.includes('software engineering')) {
    return [
      {
        id: 'lab-1',
        labNumber: 1,
        title: 'Requirements Engineering Lab',
        unit: 'Unit I — Overview & Software Processes',
        unitNumber: 1,
        co: 'CO3',
        bloom: 'Apply (L3)',
        scenarioTitle: 'College Student Management System: Stakeholder Conflict & Metric Disambiguation',
        scenarioDescription:
          'Examine conflicting, incomplete, and ambiguous stakeholder requirements. Classify functional vs non-functional items, apply MoSCoW prioritization, resolve metrics into IEEE 830 SLAs, and synthesize trade-off resolutions.',
        interactiveTools: [
          'Stakeholder Influence Mapping',
          'Functional / NFR Classification Board',
          'Ambiguity Resolution SLA Rewriter',
          'Conflict Identification Matrix',
          'Live Compiled SRS Document Preview',
        ],
        challengeType: 'Requirements Analysis',
        defaultChallengeId: 'ch-req-001',
        iconName: 'Layers',
        color: 'blue',
      },
      {
        id: 'lab-2',
        labNumber: 2,
        title: 'Software Process Model Simulator',
        unit: 'Unit I — Software Processes & Coping with Change',
        unitNumber: 1,
        co: 'CO2',
        bloom: 'Apply (L3)',
        scenarioTitle: 'Software Development Company: Lifecycle Model Stress Simulation',
        scenarioDescription:
          'Analyze project conditions (volatility, team scale, regulatory compliance). Select and configure Waterfall, Incremental, Spiral, Agile, or Lean models. Inject mid-project regulatory and scope shocks to observe real-time schedule and budget impacts.',
        interactiveTools: [
          'Interactive Lifecycle Model Selector',
          'Phase & Review Gate Configurator',
          'Mid-Project Shock Injector Engine',
          'Real-time Schedule & Budget Radar',
          'Model Trade-off Comparison Matrix',
        ],
        challengeType: 'Process Model Selection',
        defaultChallengeId: 'ch-process-002',
        iconName: 'GitBranch',
        color: 'indigo',
      },
      {
        id: 'lab-3',
        labNumber: 3,
        title: 'Agile Sprint Management Lab',
        unit: 'Unit II — Agile and Lean Software Development',
        unitNumber: 2,
        co: 'CO2',
        bloom: 'Apply (L3)',
        scenarioTitle: 'E-Commerce Sandbox UPI Checkout: Bi-Weekly Sprint & Backlog Execution',
        scenarioDescription:
          'Formulate INVEST-compliant user stories with Fibonacci story points. Move tasks across an interactive 3-column Kanban board, track progress against an automated Sprint Burndown chart, and manage mid-sprint customer scope change requests.',
        interactiveTools: [
          'Interactive 3-Column Kanban Board (To Do / In Progress / Done)',
          'Fibonacci Story Point Estimator',
          'Automated 10-Day Burndown Chart',
          'Simulated Customer Scope Change Request',
          'Sprint Velocity Indicator',
        ],
        challengeType: 'Agile Decision Making',
        defaultChallengeId: 'ch-agile-002',
        iconName: 'Zap',
        color: 'purple',
      },
      {
        id: 'lab-4',
        labNumber: 4,
        title: 'UML and Object-Oriented Design Lab',
        unit: 'Unit III — Design and Implementation',
        unitNumber: 3,
        co: 'CO3',
        bloom: 'Apply (L3)',
        scenarioTitle: 'College Library Management System: OO Architecture & Pattern Synthesis',
        scenarioDescription:
          'Identify classes (Book, Member, LoanTransaction), configure attributes with visibility, define operations, and link classes with Association, Inheritance, and Composition relationships. Validates cohesion and coupling in real time.',
        interactiveTools: [
          'Interactive UML Class Diagram Canvas',
          'Attribute & Method Specifier with Stereotypes',
          'Relationship & Multiplicity Linker (1..1, 1..*)',
          'Live OO Diagnostic Architecture Validator',
          'Design Pattern Justification Engine',
        ],
        challengeType: 'Software Design',
        defaultChallengeId: 'ch-uml-004',
        iconName: 'BookOpen',
        color: 'cyan',
      },
      {
        id: 'lab-5',
        labNumber: 5,
        title: 'Software Testing & Defect Simulation Lab',
        unit: 'Unit III — Software Testing & Quality Assurance',
        unitNumber: 3,
        co: 'CO3',
        bloom: 'Apply (L3)',
        scenarioTitle: 'Online Banking & Payment Microservice: Live Interactive Defect Discovery',
        scenarioDescription:
          'Interact directly with a live simulated web application featuring Login, Registration, and Payment Gateway endpoints. Discover hidden functional, boundary, and SQL-like security defects, execute automated test cases, and log verified bugs.',
        interactiveTools: [
          'Simulated Live Application (Login, Register, Payment)',
          'Server Telemetry Console (HTTP Responses)',
          'Defect & Vulnerability Discovery Tracker',
          'Formal Bug Reporting Registry',
          'Boundary Value & Negative Test Case Suite',
        ],
        challengeType: 'Software Testing',
        defaultChallengeId: 'ch-test-003',
        iconName: 'Bug',
        color: 'rose',
      },
      {
        id: 'lab-6',
        labNumber: 6,
        title: 'Risk & Team Conflict Management Lab',
        unit: 'Unit IV — Software Project Management',
        unitNumber: 4,
        co: 'CO4',
        bloom: 'Analyze (L4)',
        scenarioTitle: 'Autonomous Airspace Telemetry: Schedule Slip & Architecture Clash',
        scenarioDescription:
          'Evaluate project risks on a 5x5 Probability-Impact matrix, compute numerical risk exposures, and formulate mitigation plans. Analyze cross-functional developer conflicts using Thomas-Kilmann styles (Collaborating vs Competing) to restore team morale.',
        interactiveTools: [
          '5x5 Probability-Impact Risk Matrix',
          'Risk Exposure (PxI) Calculation Table',
          'Mitigation & Contingency Plan Builder',
          'Team Member Conflict Scenario Cards',
          'Conflict Style Response Simulator',
        ],
        challengeType: 'Risk Management',
        defaultChallengeId: 'ch-risk-004',
        iconName: 'ShieldAlert',
        color: 'amber',
      },
      {
        id: 'lab-7',
        labNumber: 7,
        title: 'Earned Value Management (EVM) Lab',
        unit: 'Unit V — Earned Value Project Management',
        unitNumber: 5,
        co: 'CO5',
        bloom: 'Apply (L3)',
        scenarioTitle: 'Enterprise Health ERP: Mid-Milestone Financial Performance Assessment',
        scenarioDescription:
          'Extract Planned Value (PV), Earned Value (EV), and Actual Cost (AC) from contract milestones. Calculate Cost Variance (CV), Schedule Variance (SV), CPI, and SPI using safe deterministic formulas. Interpret project health and chart performance indices.',
        interactiveTools: [
          'Deterministic EVM Formula Calculator',
          'Automatic Index Verification (CV, SV, CPI, SPI)',
          'Project Status Diagnostic (Over/Under Budget)',
          'Performance Trend & Cost/Schedule Health Chart',
          'Root Cause & Corrective Action Submission',
        ],
        challengeType: 'Earned Value Management',
        defaultChallengeId: 'ch-evm-005',
        iconName: 'Calculator',
        color: 'emerald',
      },
    ];
  }

  // 7. Dynamic Fallback for ANY Other Subject (or newly created course)
  return [
    {
      id: `lab-${cid}-core-1`,
      labNumber: 1,
      title: `${course.course_name} Foundations & Systems Analysis Lab`,
      unit: 'Unit I — Systems Modeling & Theoretical Foundations',
      unitNumber: 1,
      co: 'CO1',
      bloom: 'Apply (L3)',
      scenarioTitle: `${course.institution}: Domain System Architecture & Constraint Modeling`,
      scenarioDescription:
        `Formulate engineering specifications for ${course.course_name}. Disambiguate technical parameters, prioritize operational constraints, and evaluate architectural trade-offs.`,
      interactiveTools: [
        'Domain Parameter Disambiguation Board',
        'Functional vs Constraint Classification',
        'Engineering Trade-off Decision Matrix',
        'Acceptance Criteria Verification Suite',
      ],
      challengeType: 'Requirements Analysis',
      defaultChallengeId: `ch-${cid}-core-001`,
      iconName: 'Layers',
      color: 'blue',
    },
    {
      id: `lab-${cid}-core-2`,
      labNumber: 2,
      title: `${course.course_name} Verification & Quality Assurance Lab`,
      unit: 'Unit III — Verification, Testing & Quality Standards',
      unitNumber: 3,
      co: 'CO3',
      bloom: 'Analyze (L4)',
      scenarioTitle: 'Operational Stress Simulation & Anomaly Detection',
      scenarioDescription:
        `Test practical systems under simulated edge conditions. Identify vulnerabilities, benchmark operational margins, and document corrective engineering interventions.`,
      interactiveTools: [
        'Interactive Edge Case Generator',
        'System Telemetry & Metric Monitor',
        'Defect & Deviation Discovery Registry',
        'Corrective Action Formulation Canvas',
      ],
      challengeType: 'Software Testing',
      defaultChallengeId: `ch-${cid}-core-002`,
      iconName: 'Bug',
      color: 'rose',
    },
    {
      id: `lab-${cid}-core-3`,
      labNumber: 3,
      title: `${course.course_name} Performance Optimization Lab`,
      unit: 'Unit IV — System Performance & Lifecycle Optimization',
      unitNumber: 4,
      co: 'CO4',
      bloom: 'Evaluate (L5)',
      scenarioTitle: 'Resource Efficiency & Operational Trade-off Evaluation',
      scenarioDescription:
        `Balance competing technical constraints to maximize throughput, efficiency, and reliability across the operational lifecycle of ${course.course_name}.`,
      interactiveTools: [
        'Resource Allocation & Trade-off Sliders',
        'Performance Radar & Efficiency Gauge',
        'Lifecycle Cost & Reliability Analyzer',
      ],
      challengeType: 'Risk Management',
      defaultChallengeId: `ch-${cid}-core-003`,
      iconName: 'Sliders',
      color: 'emerald',
    },
  ];
}
