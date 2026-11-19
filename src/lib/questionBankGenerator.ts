import {
  AssessmentQuestion,
  AssessmentQuestionFormatMode,
  DifficultyLevel,
} from '../types';

export interface QuestionGeneratorContext {
  courseCode: string;
  courseName: string;
  unitTitle: string;
  topicName: string;
  primaryTextbook: string;
  syllabusCopy?: string;
  textbookCopy?: string;
  difficulty: DifficultyLevel;
  formatMode: AssessmentQuestionFormatMode;
  questionCount?: number;
  globalRegion: string;
  organization: string;
  domainContext: string;
  compliance: string;
  scale: string;
  batchIndex?: number;
}

type SubjectDomain =
  | 'cloud'
  | 'bigdata'
  | 'crypto'
  | 'ml'
  | 'dbms'
  | 'networks'
  | 'se'
  | 'dsp'
  | 'thermo'
  | 'general';

const USED_QUESTIONS_KEY = 'skillscore_used_questions_v1';

function getUsedQuestionIds(): string[] {
  try {
    const raw = localStorage.getItem(USED_QUESTIONS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function recordUsedQuestionIds(ids: string[]): void {
  try {
    const existing = getUsedQuestionIds();
    const updated = [...ids, ...existing.filter((id) => !ids.includes(id))].slice(0, 150);
    localStorage.setItem(USED_QUESTIONS_KEY, JSON.stringify(updated));
  } catch {
    // ignore storage errors
  }
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function roundTo(num: number, decimals: number = 2): number {
  const factor = Math.pow(10, decimals);
  return Math.round(num * factor) / factor;
}

function modPow(base: number, exp: number, mod: number): number {
  let result = 1;
  let b = base % mod;
  let e = exp;
  while (e > 0) {
    if (e % 2 === 1) result = (result * b) % mod;
    e = Math.floor(e / 2);
    b = (b * b) % mod;
  }
  return result;
}

function detectSubjectDomain(ctx: QuestionGeneratorContext): SubjectDomain {
  const text = `${ctx.courseCode} ${ctx.courseName} ${ctx.unitTitle} ${ctx.topicName}`.toLowerCase();
  if (/(p22cs701|cloud|virtualization|hypervisor|kubernetes|docker|serverless|iaas|paas|saas)/.test(text)) {
    return 'cloud';
  }
  if (/(p22cs702|big data|hadoop|hdfs|mapreduce|spark|nosql|distributed data|streaming)/.test(text)) {
    return 'bigdata';
  }
  if (/(p22cs703|cryptography|cipher|rsa|aes|diffie|tls|ssl|hash|network security|firewall|pki)/.test(text)) {
    return 'crypto';
  }
  if (/(p22ai|deep learning|machine learning|neural|cnn|rnn|transformer|backprop|smote|imbalance|classification)/.test(text)) {
    return 'ml';
  }
  if (/(p22cs502|database|dbms|sql|acid|concurrency|b-tree|b\+ tree|normalization|transaction|lock)/.test(text)) {
    return 'dbms';
  }
  if (/(p22cs503|computer network|vlsm|subnet|vlan|ospf|bgp|tcp|routing|osi|ip address)/.test(text)) {
    return 'networks';
  }
  if (/(p22ec501|dsp|signal processing|fourier|fft|fir|iir|nyquist|z-transform|filter)/.test(text)) {
    return 'dsp';
  }
  if (/(p22me501|thermo|rankine|carnot|entropy|enthalpy|steam|turbine|boiler)/.test(text)) {
    return 'thermo';
  }
  if (/(p22cs501|software engineering|agile|scrum|requirement|testing|bva|evm|earned value|risk|uml|cocomo|configuration)/.test(text)) {
    return 'se';
  }
  return 'general';
}

interface RawMCQ {
  seedId: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface RawTrueFalse {
  seedId: string;
  prompt: string;
  answer: boolean;
  explanation: string;
}

// =========================================================================
// DOMAIN MCQ POOLS (TEXTBOOK-ALIGNED)
// =========================================================================
const DOMAIN_MCQS: Record<SubjectDomain, RawMCQ[]> = {
  cloud: [
    {
      seedId: 'cloud-mcq-1',
      prompt: 'Which architectural distinction separates a Type-1 (Bare-Metal) hypervisor from a Type-2 (Hosted) hypervisor?',
      options: [
        'Type-1 runs directly on host hardware without an underlying OS, minimizing virtualization latency',
        'Type-1 requires a host Linux/Windows kernel to schedule guest VM instructions',
        'Type-2 hypervisors cannot support hardware-assisted virtualization (Intel VT-x / AMD-V)',
        'Type-1 hypervisors only run container workloads rather than full guest OS kernels',
      ],
      correctIndex: 0,
      explanation: 'Bare-metal (Type-1) hypervisors like ESXi, Xen, and KVM execute directly on physical hardware, avoiding host-OS context switching overhead.',
    },
    {
      seedId: 'cloud-mcq-2',
      prompt: 'In Kubernetes orchestration, which Control Plane component serves as the consistent distributed key-value store persisting all cluster state?',
      options: ['kube-proxy', 'etcd', 'kubelet', 'kube-scheduler'],
      correctIndex: 1,
      explanation: 'etcd uses the Raft consensus protocol to reliably store all Kubernetes cluster configuration, pod states, and secrets.',
    },
    {
      seedId: 'cloud-mcq-3',
      prompt: 'According to the CAP Theorem for distributed cloud storage, during a network partition (P), a datastore must trade off between:',
      options: [
        'Latency and Encryption',
        'Consistency (C) and Availability (A)',
        'Durability and Compression',
        'Replication and Sharding',
      ],
      correctIndex: 1,
      explanation: 'When a network partition occurs, nodes cannot synchronize synchronously without rejecting requests, forcing a CP vs AP design choice.',
    },
    {
      seedId: 'cloud-mcq-4',
      prompt: 'Which cloud service model gives the engineering team full control over the guest OS and runtime while the provider manages physical servers and virtualization?',
      options: ['SaaS (Software as a Service)', 'FaaS (Function as a Service)', 'IaaS (Infrastructure as a Service)', 'DaaS (Desktop as a Service)'],
      correctIndex: 2,
      explanation: 'IaaS provisions virtualized compute, storage, and networking resources while leaving OS patching, middleware, and applications to the tenant.',
    },
    {
      seedId: 'cloud-mcq-5',
      prompt: 'During Live Virtual Machine Migration using pre-copy memory transfer, what causes migration convergence time to spike?',
      options: [
        'A high memory page dirtying rate exceeding the network transfer bandwidth',
        'Enabling read-only container image layers',
        'Using SSD storage instead of spinning disks',
        'Static IP address assignment inside a VPC subnet',
      ],
      correctIndex: 0,
      explanation: 'If the VM modifies ("dirties") RAM pages faster than the migration link copies them, pre-copy iterations stall until stop-and-copy is forced.',
    },
    {
      seedId: 'cloud-mcq-6',
      prompt: 'Why does Docker container startup typically finish in milliseconds compared to minutes for a traditional Virtual Machine?',
      options: [
        'Containers bypass network security checks completely',
        'Containers share the host OS kernel via namespaces and cgroups instead of booting a full guest OS',
        'Containers store all execution state exclusively in L1 CPU cache',
        'Containers do not support persistent file systems',
      ],
      correctIndex: 1,
      explanation: 'Linux namespaces provide process/network isolation and cgroups enforce resource limits directly atop the shared host kernel.',
    },
  ],
  bigdata: [
    {
      seedId: 'bigdata-mcq-1',
      prompt: 'In Apache Hadoop HDFS, what is the primary responsibility of the NameNode?',
      options: [
        'Storing actual raw user data blocks on local disks',
        'Maintaining the filesystem namespace tree and mapping file blocks to DataNodes',
        'Executing Map and Reduce JVM tasks directly',
        'Compressing Avro and Parquet files during network shuffle',
      ],
      correctIndex: 1,
      explanation: 'The NameNode holds metadata (directory tree, permissions, block-to-DataNode locations) in RAM while DataNodes store the actual blocks.',
    },
    {
      seedId: 'bigdata-mcq-2',
      prompt: 'Why does Apache Spark outperform classic Hadoop MapReduce on iterative machine learning and graph workloads?',
      options: [
        'Spark stores intermediate RDD/DataFrame datasets in distributed memory rather than writing to disk between every stage',
        'Spark eliminates the need for data partitioning across worker nodes',
        'Spark only runs on single-node vertical hardware',
        'Spark disables fault tolerance and lineage tracking',
      ],
      correctIndex: 0,
      explanation: 'Spark builds a lazy DAG and caches working sets in RAM while preserving fault recovery through RDD lineage.',
    },
    {
      seedId: 'bigdata-mcq-3',
      prompt: 'What is the purpose of a Combiner function in a Hadoop MapReduce pipeline?',
      options: [
        'Replacing the Reducer entirely on non-associative operations',
        'Performing local mini-aggregation on Mapper output to reduce network shuffle traffic',
        'Replicating HDFS blocks across separate data centers',
        'Encrypting key-value pairs before writing to HDFS',
      ],
      correctIndex: 1,
      explanation: 'A Combiner executes locally on each Mapper node to aggregate associative/commutative keys before transmitting data over the network to Reducers.',
    },
    {
      seedId: 'bigdata-mcq-4',
      prompt: 'In big data stream processing, what property does a Bloom Filter guarantee when testing set membership?',
      options: [
        'Zero false positives, possible false negatives',
        'Zero false negatives, bounded probability of false positives',
        'Exact frequency counts for every distinct stream element',
        'Lossless reconstruction of all inserted keys',
      ],
      correctIndex: 1,
      explanation: 'If any hashed bit is 0, the element is definitely absent (zero false negatives); if all are 1, it is probably present (possible false positive).',
    },
    {
      seedId: 'bigdata-mcq-5',
      prompt: 'Which NoSQL data model is best suited for high-write time-series telemetry and wide-row analytical scans (e.g., Apache Cassandra / HBase)?',
      options: ['Column-Family Store', 'Graph Database', 'Single-Document XML Store', 'Hierarchical Flat File'],
      correctIndex: 0,
      explanation: 'Column-family stores partition data by row key and store columns contiguously on disk using LSM-trees for ultra-fast sequential writes.',
    },
  ],
  crypto: [
    {
      seedId: 'crypto-mcq-1',
      prompt: 'Why is Electronic Codebook (ECB) block cipher mode considered insecure for encrypting structured data or images?',
      options: [
        'ECB requires a 2048-bit key that slows hardware execution',
        'Identical plaintext blocks encrypt to identical ciphertext blocks, leaking structural patterns',
        'ECB cannot decrypt blocks in parallel',
        'ECB propagates a single bit error across the entire ciphertext stream',
      ],
      correctIndex: 1,
      explanation: 'Because ECB encrypts each block independently without an Initialization Vector (IV), repeating plaintext patterns remain visible in ciphertext.',
    },
    {
      seedId: 'crypto-mcq-2',
      prompt: 'In AES-128 encryption, how many rounds of transformation (SubBytes, ShiftRows, MixColumns, AddRoundKey) are executed?',
      options: ['8 rounds', '10 rounds', '12 rounds', '16 rounds'],
      correctIndex: 1,
      explanation: 'AES uses 10 rounds for 128-bit keys, 12 rounds for 192-bit keys, and 14 rounds for 256-bit keys (omitting MixColumns in the final round).',
    },
    {
      seedId: 'crypto-mcq-3',
      prompt: 'What security property does signing a message digest with the sender’s PRIVATE key provide?',
      options: [
        'Confidentiality against eavesdroppers',
        'Authentication, integrity, and non-repudiation',
        'Forward secrecy for symmetric session keys',
        'Protection against DDoS SYN floods',
      ],
      correctIndex: 1,
      explanation: 'Anyone can verify the signature using the sender’s public key, proving the message came from the holder of the private key and was not altered.',
    },
    {
      seedId: 'crypto-mcq-4',
      prompt: 'Which mathematical hardness assumption underlies the security of the RSA cryptosystem?',
      options: [
        'Difficulty of inverting SHA-256 compression rounds',
        'Computational intractability of factoring the product of two large prime numbers',
        'Solving linear equations over GF(2)',
        'Computing shortest paths in weighted graphs',
      ],
      correctIndex: 1,
      explanation: 'Recovering the private exponent d from (e, n) requires Euler’s totient φ(n) = (p-1)(q-1), which is equivalent to factoring n = p × q.',
    },
    {
      seedId: 'crypto-mcq-5',
      prompt: 'Why do modern TLS 1.3 handshakes mandate Ephemeral Diffie-Hellman (ECDHE) key exchange?',
      options: [
        'To guarantee Perfect Forward Secrecy so past sessions stay safe even if long-term private keys leak later',
        'To eliminate digital certificates completely',
        'To compress HTTP payloads without gzip',
        'To reuse the exact same symmetric key across all clients',
      ],
      correctIndex: 0,
      explanation: 'Ephemeral session key pairs are discarded after the handshake, preventing retroactive decryption of recorded traffic.',
    },
  ],
  ml: [
    {
      seedId: 'ml-mcq-1',
      prompt: 'Why does the ReLU activation function f(x) = max(0, x) help mitigate the vanishing gradient problem compared to Sigmoid in deep networks?',
      options: [
        'ReLU has a constant derivative of 1 for positive inputs instead of squashing gradients to ≤ 0.25',
        'ReLU bounds all outputs strictly between -1 and +1',
        'ReLU eliminates the need for backpropagation',
        'ReLU prevents overfitting by setting all weights to zero',
      ],
      correctIndex: 0,
      explanation: 'Sigmoid’s derivative peaks at 0.25 and vanishes in saturated tails, whereas ReLU maintains unit gradient for active positive neurons.',
    },
    {
      seedId: 'ml-mcq-2',
      prompt: 'In a Transformer architecture, why is the dot product QK^T divided by √d_k before applying Softmax in Scaled Dot-Product Attention?',
      options: [
        'To reduce the parameter count of the query matrix',
        'To prevent large dot-product magnitudes from pushing Softmax into near-zero gradient saturation regions',
        'To convert attention weights into negative values',
        'To enforce causal masking on future tokens',
      ],
      correctIndex: 1,
      explanation: 'As dimension d_k grows, dot-product variance grows proportionally to d_k; scaling by 1/√d_k stabilizes variance to 1 and keeps gradients healthy.',
    },
    {
      seedId: 'ml-mcq-3',
      prompt: 'When evaluating a fraud detection classifier on a 0.1% minority fraud dataset, which metric is MOST misleading?',
      options: ['Precision-Recall AUC (PR-AUC)', 'F1-Score', 'Overall Classification Accuracy', 'Minority Class Recall'],
      correctIndex: 2,
      explanation: 'Predicting "non-fraud" for every transaction yields 99.9% accuracy while catching 0% of actual fraud cases.',
    },
    {
      seedId: 'ml-mcq-4',
      prompt: 'What is the core architectural innovation introduced by ResNet (Residual Networks) to train 100+ layer CNNs effectively?',
      options: [
        'Removing all convolutional kernels larger than 1×1',
        'Identity skip connections y = F(x) + x enabling unimpeded gradient flow during backpropagation',
        'Replacing gradient descent with k-means clustering',
        'Training each layer with a separate uncorrelated loss function',
      ],
      correctIndex: 1,
      explanation: 'Skip connections allow layers to learn residual mappings F(x) and provide a direct highway for gradients back to early layers.',
    },
    {
      seedId: 'ml-mcq-5',
      prompt: 'How does Focal Loss improve upon standard Cross-Entropy on severely imbalanced classification datasets?',
      options: [
        'It adds a modulating factor (1 - p_t)^γ that down-weights easy well-classified examples and focuses learning on hard minority samples',
        'It duplicates minority samples randomly in RAM',
        'It converts classification into L1 regression',
        'It removes the bias term from the final Softmax layer',
      ],
      correctIndex: 0,
      explanation: 'When p_t → 1 (easy majority examples), (1 - p_t)^γ → 0, preventing easy negatives from overwhelming the total gradient.',
    },
  ],
  dbms: [
    {
      seedId: 'dbms-mcq-1',
      prompt: 'Which concurrency anomaly is still possible under ANSI SQL REPEATABLE READ (standard definition) but prevented under SERIALIZABLE?',
      options: ['Dirty Read', 'Phantom Read', 'Lost Update on same primary key', 'Syntax Deadlock'],
      correctIndex: 1,
      explanation: 'Phantom reads occur when a second transaction inserts new rows matching a range predicate between two reads; SERIALIZABLE prevents this via range/predicate locks.',
    },
    {
      seedId: 'dbms-mcq-2',
      prompt: 'Why are B+ Trees preferred over standard B-Trees for relational database table indexing?',
      options: [
        'B+ Trees store data pointers only in linked leaf nodes, maximizing internal node fanout and speeding up range scans',
        'B+ Trees do not require rebalancing on insertion',
        'B+ Trees use O(1) hashing for range predicates',
        'B+ Trees eliminate disk blocks entirely',
      ],
      correctIndex: 0,
      explanation: 'Keeping internal nodes strictly as routing keys increases branching factor (reducing tree height), and linked leaves make BETWEEN range scans sequential.',
    },
    {
      seedId: 'dbms-mcq-3',
      prompt: 'In the ARIES recovery algorithm, what does the Write-Ahead Logging (WAL) protocol mandate?',
      options: [
        'Dirty data pages must be flushed to disk before the log record is written',
        'Log records describing a change must be written to stable storage before the corresponding dirty data page is flushed to disk',
        'Transactions must release all locks before writing commit records',
        'Only UNDO records are stored; REDO is optional',
      ],
      correctIndex: 1,
      explanation: 'WAL guarantees atomicity and durability so any uncommitted change flushed early can be undone and committed changes can be redone after a crash.',
    },
    {
      seedId: 'dbms-mcq-4',
      prompt: 'A relation R is in Boyce-Codd Normal Form (BCNF) if and only if for every non-trivial functional dependency X → Y:',
      options: [
        'Y is a prime attribute',
        'X is a superkey of R',
        'R has no composite keys',
        'X contains only numeric attributes',
      ],
      correctIndex: 1,
      explanation: 'BCNF tightens 3NF by requiring every determinant X of a non-trivial functional dependency to be a superkey.',
    },
  ],
  networks: [
    {
      seedId: 'net-mcq-1',
      prompt: 'During TCP Congestion Control, what triggers the transition from Slow Start to Congestion Avoidance?',
      options: [
        'When the congestion window (cwnd) reaches the slow-start threshold (ssthresh)',
        'When the first SYN packet is acknowledged',
        'When UDP datagrams arrive out of order',
        'When the ARP cache expires',
      ],
      correctIndex: 0,
      explanation: 'Slow Start grows cwnd exponentially until cwnd ≥ ssthresh, after which Congestion Avoidance grows cwnd linearly (+1 MSS per RTT).',
    },
    {
      seedId: 'net-mcq-2',
      prompt: 'Which routing protocol uses Dijkstra’s Shortest Path First (SPF) link-state algorithm within an Autonomous System?',
      options: ['RIP (Routing Information Protocol)', 'OSPF (Open Shortest Path First)', 'BGP (Border Gateway Protocol)', 'ARP'],
      correctIndex: 1,
      explanation: 'OSPF floods Link-State Advertisements (LSAs) so every router builds an identical topology map and runs Dijkstra’s SPF algorithm.',
    },
    {
      seedId: 'net-mcq-3',
      prompt: 'What is the primary operational benefit of IEEE 802.1Q VLAN segmentation in an enterprise campus network?',
      options: [
        'Doubling the physical speed of Ethernet copper cables',
        'Partitioning a physical switch into isolated Layer-2 broadcast domains to contain broadcast traffic and enforce security boundaries',
        'Replacing IPv4 routing with Layer-1 repeaters',
        'Removing the need for MAC addresses',
      ],
      correctIndex: 1,
      explanation: '802.1Q inserts a 4-byte VLAN tag in Ethernet frames to logically isolate broadcast domains across shared switching hardware.',
    },
    {
      seedId: 'net-mcq-4',
      prompt: 'In stateless firewall Access Control Lists (ACLs), how are packet filtering rules evaluated?',
      options: [
        'Top-down sequentially, stopping at the first matching rule with an implicit DENY ALL at the end',
        'Bottom-up starting from the most general rule',
        'Randomly to prevent timing attacks',
        'Only on outbound TCP FIN packets',
      ],
      correctIndex: 0,
      explanation: 'Stateless ACLs process entries in order until first match, so specific permit/deny rules must precede broader subnet rules.',
    },
  ],
  se: [
    {
      seedId: 'se-mcq-1',
      prompt: 'In Earned Value Management (EVM), what does a Cost Performance Index (CPI) of 0.82 and Schedule Performance Index (SPI) of 1.08 indicate?',
      options: [
        'Under budget and behind schedule',
        'Over budget and ahead of schedule',
        'Under budget and ahead of schedule',
        'Over budget and behind schedule',
      ],
      correctIndex: 1,
      explanation: 'CPI < 1.0 means cost overrun (earning ₹0.82 of value per ₹1 spent), while SPI > 1.0 means work is progressing ahead of the planned schedule.',
    },
    {
      seedId: 'se-mcq-2',
      prompt: 'Which black-box testing technique specifically targets off-by-one defects at the edges of valid and invalid input domains?',
      options: [
        'Boundary Value Analysis (BVA)',
        'Mutation Testing',
        'Basis Path White-Box Testing',
        'Static Code Profiling',
      ],
      correctIndex: 0,
      explanation: 'BVA constructs test inputs right on, just below, and just above partition limits (min-1, min, min+1, max-1, max, max+1) where bugs cluster.',
    },
    {
      seedId: 'se-mcq-3',
      prompt: 'In Software Design, what architectural combination yields the most maintainable and modular software components?',
      options: [
        'High coupling and low cohesion',
        'Low coupling and high cohesion',
        'High coupling and high cohesion',
        'Zero encapsulation with global shared state',
      ],
      correctIndex: 1,
      explanation: 'High cohesion keeps related responsibilities focused within a module, while low coupling minimizes ripple effects across module boundaries.',
    },
    {
      seedId: 'se-mcq-4',
      prompt: 'In Semantic Versioning (MAJOR.MINOR.PATCH), when MUST the MAJOR version number be incremented?',
      options: [
        'When a backward-compatible bug fix is released',
        'When backward-incompatible breaking API changes are introduced',
        'When internal unit tests are refactored without changing behavior',
        'When documentation comments are updated',
      ],
      correctIndex: 1,
      explanation: 'SemVer increments MAJOR for breaking API changes, MINOR for backward-compatible features, and PATCH for backward-compatible bug fixes.',
    },
    {
      seedId: 'se-mcq-5',
      prompt: 'Which requirement is properly quantified and testable as a verifiable Non-Functional Requirement (NFR)?',
      options: [
        'The checkout portal shall feel very fast and user-friendly',
        'The payment API shall respond within 250 ms at p99 under 2,000 concurrent requests with 99.95% uptime',
        'The database should be reasonably secure against hackers',
        'The system must scale effortlessly in the future',
      ],
      correctIndex: 1,
      explanation: 'Well-formed NFRs replace vague adjectives ("fast", "secure") with objective, measurable thresholds verifiable via testing.',
    },
  ],
  dsp: [
    {
      seedId: 'dsp-mcq-1',
      prompt: 'For a causal discrete-time LTI system with rational system function H(z), what is the necessary and sufficient condition for BIBO stability?',
      options: [
        'All zeros lie outside the unit circle',
        'All poles lie strictly inside the unit circle (|p_k| < 1)',
        'All poles lie directly on the unit circle',
        'The impulse response is infinite in duration',
      ],
      correctIndex: 1,
      explanation: 'A causal LTI system is BIBO stable if and only if the Region of Convergence (ROC) includes the unit circle, requiring every pole to satisfy |p_k| < 1.',
    },
    {
      seedId: 'dsp-mcq-2',
      prompt: 'Why is a symmetric Finite Impulse Response (FIR) filter preferred over an IIR filter in biomedical ECG waveform processing?',
      options: [
        'FIR filters guarantee exact linear phase (constant group delay), avoiding waveform phase distortion',
        'FIR filters always require fewer multiply-accumulate operations than elliptic IIR filters',
        'FIR filters have feedback poles that amplify 50 Hz interference',
        'FIR filters do not require sampling at the Nyquist rate',
      ],
      correctIndex: 0,
      explanation: 'Symmetric FIR coefficients yield exact linear phase, preserving clinically vital ECG ST-segment morphology without phase skew.',
    },
    {
      seedId: 'dsp-mcq-3',
      prompt: 'What is the computational complexity improvement of the Radix-2 Fast Fourier Transform (FFT) over direct N-point DFT computation?',
      options: [
        'Reduces O(N²) complex multiplications to O(N log₂ N)',
        'Reduces O(N³) to O(N²)',
        'Reduces O(N log₂ N) to O(1)',
        'Eliminates complex arithmetic completely',
      ],
      correctIndex: 0,
      explanation: 'Cooley-Tukey radix-2 FFT exploits periodicity and symmetry of twiddle factors W_N^(kn) to achieve O(N log₂ N) complexity.',
    },
  ],
  thermo: [
    {
      seedId: 'thermo-mcq-1',
      prompt: 'What is the primary mechanical reason for incorporating an intermediate Reheat stage in a high-pressure Rankine steam power cycle?',
      options: [
        'To reduce moisture content at the low-pressure turbine exhaust and prevent rotor blade droplet erosion',
        'To eliminate the condenser from the power plant',
        'To decrease the boiler steam temperature below saturation',
        'To increase pump work above turbine work',
      ],
      correctIndex: 0,
      explanation: 'Reheating partially expanded steam raises its entropy and exit dryness fraction (x > 0.88), protecting low-pressure turbine blades from erosion.',
    },
    {
      seedId: 'thermo-mcq-2',
      prompt: 'How does regenerative feedwater heating improve the thermal efficiency of a Rankine cycle?',
      options: [
        'By raising the average temperature at which heat is added to the working fluid in the boiler',
        'By lowering the boiler pressure below atmospheric pressure',
        'By rejecting more heat in the condenser',
        'By eliminating superheating completely',
      ],
      correctIndex: 0,
      explanation: 'Extracting bled steam to preheat feedwater reduces low-temperature heat addition in the boiler, increasing mean heat-addition temperature and cycle efficiency.',
    },
    {
      seedId: 'thermo-mcq-3',
      prompt: 'According to the Carnot Theorem, the maximum theoretical thermal efficiency of a heat engine operating between reservoirs T_H and T_C depends solely on:',
      options: [
        'The working fluid’s molecular weight',
        'The absolute temperatures T_H and T_C (η_Carnot = 1 - T_C / T_H)',
        'The turbine blade count and boiler surface area',
        'The ambient barometric pressure',
      ],
      correctIndex: 1,
      explanation: 'No heat engine operating between two thermal reservoirs can exceed the reversible Carnot efficiency 1 - T_C / T_H (with temperatures in Kelvin).',
    },
  ],
  general: [
    {
      seedId: 'gen-mcq-1',
      prompt: 'According to Amdahl’s Law, if 20% of a workload is strictly sequential and cannot be parallelized, what is the theoretical maximum speedup even with infinite processors?',
      options: ['2×', '5×', '10×', '20×'],
      correctIndex: 1,
      explanation: 'Maximum speedup S_max = 1 / (1 - P) = 1 / 0.20 = 5× regardless of how many parallel cores are added.',
    },
    {
      seedId: 'gen-mcq-2',
      prompt: 'In engineering system verification, what distinguishes Validation from Verification?',
      options: [
        'Verification checks "Are we building the system right?" against specs; Validation checks "Are we building the right system?" for real user needs',
        'Validation is automated unit testing; Verification is manual deployment',
        'Verification happens only after production release',
        'They are identical synonyms with no engineering distinction',
      ],
      correctIndex: 0,
      explanation: 'Verification confirms conformance to technical specifications and models, while Validation confirms the delivered system satisfies actual stakeholder needs.',
    },
    {
      seedId: 'gen-mcq-3',
      prompt: 'When designing fault-tolerant distributed systems, why is adding independent redundant components in parallel effective?',
      options: [
        'System failure requires ALL redundant paths to fail simultaneously, multiplying reliability exponentially',
        'Parallel components eliminate the need for monitoring and observability',
        'Parallel redundancy reduces hardware capital cost to zero',
        'It guarantees zero network latency across continents',
      ],
      correctIndex: 0,
      explanation: 'For n independent parallel components with failure probability q, combined failure probability drops to q^n.',
    },
    {
      seedId: 'gen-mcq-4',
      prompt: 'Which engineering practice best prevents performance regressions during iterative development?',
      options: [
        'Automated benchmark and boundary-condition regression suites integrated into CI/CD quality gates',
        'Deferring all testing until one day before final release',
        'Relying exclusively on subjective visual checks',
        'Disabling error logging in staging environments',
      ],
      correctIndex: 0,
      explanation: 'Automated regression benchmarks catch latency, memory, and boundary regressions immediately upon code changes.',
    },
  ],
};

// =========================================================================
// DOMAIN TRUE / FALSE POOLS
// =========================================================================
const DOMAIN_TF: Record<SubjectDomain, RawTrueFalse[]> = {
  cloud: [
    {
      seedId: 'cloud-tf-1',
      prompt: 'True or False: Horizontal Pod Autoscaling (HPA) in Kubernetes adjusts the number of pod replicas dynamically based on observed metrics such as CPU utilization or custom QPS.',
      answer: true,
      explanation: 'HPA scales deployment/StatefulSet replica counts horizontally to match real-time demand against configured target thresholds.',
    },
    {
      seedId: 'cloud-tf-2',
      prompt: 'True or False: Object Storage services (such as Amazon S3) provide POSIX-compliant low-latency random block writes suitable for hosting an OS boot volume directly.',
      answer: false,
      explanation: 'Block storage (e.g. EBS) provides POSIX block-level I/O for OS/databases, whereas Object Storage (S3) accesses immutable objects via HTTP/REST APIs.',
    },
  ],
  bigdata: [
    {
      seedId: 'bigdata-tf-1',
      prompt: 'True or False: HDFS is optimized for high-throughput streaming reads of very large files rather than low-latency random writes to millions of tiny files.',
      answer: true,
      explanation: 'Each file/block consumes NameNode RAM metadata; HDFS favors large blocks (128 MB+) and write-once, read-many sequential throughput.',
    },
    {
      seedId: 'bigdata-tf-2',
      prompt: 'True or False: In Apache Spark, transformations like map() and filter() execute immediately upon invocation rather than lazily.',
      answer: false,
      explanation: 'Spark transformations are lazy and build a DAG; computation only triggers when an Action (e.g., collect(), count(), saveAsTextFile()) is called.',
    },
  ],
  crypto: [
    {
      seedId: 'crypto-tf-1',
      prompt: 'True or False: A cryptographic hash function like SHA-256 is mathematically reversible if you know the exact hashing algorithm specification.',
      answer: false,
      explanation: 'Cryptographic hash functions are designed to be pre-image resistant (one-way); knowing the public SHA-256 algorithm does not allow inverting a digest back to input.',
    },
    {
      seedId: 'crypto-tf-2',
      prompt: 'True or False: Hybrid cryptosystems (like TLS) use asymmetric cryptography for key exchange/authentication and symmetric cryptography (e.g. AES-GCM) for bulk data encryption.',
      answer: true,
      explanation: 'Asymmetric algorithms are orders of magnitude slower than symmetric ciphers, so hybrid protocols combine asymmetric key agreement with fast symmetric bulk encryption.',
    },
  ],
  ml: [
    {
      seedId: 'ml-tf-1',
      prompt: 'True or False: Applying SMOTE oversampling BEFORE splitting the dataset into train and test folds introduces data leakage and inflates validation metrics.',
      answer: true,
      explanation: 'Synthetic neighbors generated from test records leak test information into training; resampling must ALWAYS be performed strictly inside the training fold.',
    },
    {
      seedId: 'ml-tf-2',
      prompt: 'True or False: Dropout regularization should remain active during model inference/testing to maximize deterministic prediction accuracy.',
      answer: false,
      explanation: 'Dropout randomly zeroes activations only during training; during inference all neurons remain active (with inverted scaling applied during training).',
    },
  ],
  dbms: [
    {
      seedId: 'dbms-tf-1',
      prompt: 'True or False: Strict Two-Phase Locking (Strict 2PL) holds all exclusive (write) locks until the transaction commits or aborts, preventing cascading rollbacks.',
      answer: true,
      explanation: 'Because no other transaction can read uncommitted writes before commit/abort, Strict 2PL guarantees both conflict serializability and cascadeless schedules.',
    },
    {
      seedId: 'dbms-tf-2',
      prompt: 'True or False: Adding an index on every single column of a write-heavy OLTP table always improves overall system throughput.',
      answer: false,
      explanation: 'Every INSERT, UPDATE, and DELETE must maintain all secondary indexes, causing severe write amplification and lock contention.',
    },
  ],
  networks: [
    {
      seedId: 'net-tf-1',
      prompt: 'True or False: Variable Length Subnet Masking (VLSM) allows dividing an IP address block into subnets of different sizes to minimize wasted IP addresses.',
      answer: true,
      explanation: 'VLSM matches each subnet mask tightly to host requirements rather than forcing every subnet to share the same fixed prefix length.',
    },
    {
      seedId: 'net-tf-2',
      prompt: 'True or False: UDP provides built-in congestion control, ordered delivery, and automatic packet retransmission.',
      answer: false,
      explanation: 'UDP is a lightweight connectionless best-effort transport protocol; ordering, retransmission, and congestion control are provided by TCP.',
    },
  ],
  se: [
    {
      seedId: 'se-tf-1',
      prompt: 'True or False: In Earned Value Management, a negative Schedule Variance (SV = EV - PV < 0) means the project is behind schedule.',
      answer: true,
      explanation: 'When Earned Value is less than Planned Value, less work has been completed than scheduled, yielding SV < 0 (behind schedule).',
    },
    {
      seedId: 'se-tf-2',
      prompt: 'True or False: High module coupling is desirable in object-oriented software architecture because it makes independent unit testing easier.',
      answer: false,
      explanation: 'High coupling tightly binds modules together, making isolated unit testing and maintenance difficult; engineers strive for low coupling and high cohesion.',
    },
  ],
  dsp: [
    {
      seedId: 'dsp-tf-1',
      prompt: 'True or False: Sampling a bandlimited signal strictly below twice its highest frequency component causes irreversible spectral aliasing.',
      answer: true,
      explanation: 'By the Nyquist-Shannon Sampling Theorem, Fs must exceed 2·f_max to prevent overlapping spectral replicas (aliasing).',
    },
    {
      seedId: 'dsp-tf-2',
      prompt: 'True or False: Rectangular windowing produces lower sidelobe levels (less spectral leakage) than a Blackman window of identical length.',
      answer: false,
      explanation: 'A rectangular window has the narrowest mainlobe but the highest sidelobes (-13 dB), causing heavy spectral leakage compared to Hamming (-43 dB) or Blackman (-58 dB).',
    },
  ],
  thermo: [
    {
      seedId: 'thermo-tf-1',
      prompt: 'True or False: Superheating steam entering a Rankine turbine both increases net work output and raises the steam dryness quality at the turbine exhaust.',
      answer: true,
      explanation: 'Superheating shifts expansion right on the T-s diagram, increasing enthalpy drop and keeping turbine exhaust drier.',
    },
    {
      seedId: 'thermo-tf-2',
      prompt: 'True or False: An irreversible real heat engine can achieve higher thermal efficiency than a reversible Carnot engine operating between the same two temperature reservoirs.',
      answer: false,
      explanation: 'The Carnot Corollary of the Second Law proves no engine can exceed the reversible Carnot efficiency between identical temperature limits.',
    },
  ],
  general: [
    {
      seedId: 'gen-tf-1',
      prompt: 'True or False: Replacing vague qualitative requirements with quantitative SLA thresholds enables automated deterministic verification.',
      answer: true,
      explanation: 'Measurable thresholds (latency ms, throughput req/s, accuracy %) allow objective pass/fail verification instead of subjective judgment.',
    },
    {
      seedId: 'gen-tf-2',
      prompt: 'True or False: Increasing system redundancy in series (where every stage must work for the system to function) increases overall system availability.',
      answer: false,
      explanation: 'Series components multiply availabilities (A_total = A1 × A2), which lowers overall reliability; parallel redundancy increases availability.',
    },
  ],
};

// =========================================================================
// RANDOMIZED ENGINEERING CALCULATION GENERATORS (FRESH NUMBERS EVERY TIME!)
// =========================================================================
function buildDomainCalculations(
  domain: SubjectDomain,
  ctx: QuestionGeneratorContext,
  count: number
): AssessmentQuestion[] {
  const shortBook = ctx.primaryTextbook.split('—')[0].split('-')[0].trim();
  const ref = `${shortBook} — ${ctx.unitTitle}`;
  const builders: Array<() => Omit<AssessmentQuestion, 'id' | 'question_number'>> = [];

  if (domain === 'cloud') {
    builders.push(() => {
      const zoneAvailPct = pickRandom([99.0, 99.5, 99.8, 99.9]);
      const zones = pickRandom([2, 3]);
      const failProb = 1 - zoneAvailPct / 100;
      const combinedAvail = roundTo((1 - Math.pow(failProb, zones)) * 100, 4);
      return {
        type: 'calculation',
        marks: 20,
        prompt: `[${ctx.globalRegion}] ${ctx.organization} deploys its ${ctx.topicName} service in active-active parallel configuration across ${zones} independent Cloud Availability Zones. Calculate the combined parallel system availability (%).`,
        textbook_reference: ref,
        given_data: [
          `Number of independent parallel Availability Zones (N) = ${zones}`,
          `Individual zone SLA availability (A) = ${zoneAvailPct}% (failure probability q = ${roundTo(failProb, 5)})`,
        ],
        formula_hint: 'A_parallel = [1 - (1 - A)^N] × 100%',
        expected_numeric_answer: combinedAvail,
        tolerance: 0.05,
        unit_label: '%',
        explanation: `Using parallel cloud reliability from "${shortBook}": q = 1 - ${zoneAvailPct / 100} = ${roundTo(failProb, 5)}. Combined availability = (1 - ${roundTo(failProb, 5)}^${zones}) × 100 = ${combinedAvail}%.`,
      };
    });
    builders.push(() => {
      const peakQps = pickRandom([12000, 18000, 24000, 30000, 36000]);
      const podCapacity = pickRandom([400, 500, 600, 750]);
      const headroomPct = pickRandom([20, 25]);
      const requiredPods = Math.ceil((peakQps / podCapacity) * (1 + headroomPct / 100));
      return {
        type: 'calculation',
        marks: 20,
        prompt: `[${ctx.globalRegion}] Configure Kubernetes Horizontal Pod Autoscaling (HPA) for ${ctx.organization}'s ${ctx.topicName} cluster. Calculate the minimum number of pods needed to serve peak traffic while preserving ${headroomPct}% failover headroom.`,
        textbook_reference: ref,
        given_data: [
          `Peak incoming workload = ${peakQps.toLocaleString()} requests/sec`,
          `Sustained safe capacity per pod = ${podCapacity} requests/sec`,
          `Mandatory resilience headroom = ${headroomPct}%`,
        ],
        formula_hint: 'Pods = ceil((Peak_QPS / Pod_Capacity) × (1 + Headroom%))',
        expected_numeric_answer: requiredPods,
        tolerance: 1,
        unit_label: 'pods',
        explanation: `Base pods = ${peakQps} / ${podCapacity} = ${peakQps / podCapacity}. Adding ${headroomPct}% headroom yields ceil(${roundTo((peakQps / podCapacity) * (1 + headroomPct / 100), 2)}) = ${requiredPods} pods.`,
      };
    });
  } else if (domain === 'bigdata') {
    builders.push(() => {
      const rawTb = pickRandom([12, 16, 20, 24, 32, 40]);
      const replication = pickRandom([3, 4]);
      const overheadPct = pickRandom([10, 15, 20]);
      const totalDiskTb = roundTo(rawTb * replication * (1 + overheadPct / 100), 2);
      return {
        type: 'calculation',
        marks: 20,
        prompt: `[${ctx.globalRegion}] ${ctx.organization} ingests raw telemetry into an Apache Hadoop HDFS cluster for ${ctx.topicName}. Calculate the total physical cluster disk storage required (in TB).`,
        textbook_reference: ref,
        given_data: [
          `Raw incoming dataset size = ${rawTb} TB`,
          `HDFS replication factor (R) = ${replication}`,
          `Intermediate shuffle & metadata overhead = ${overheadPct}%`,
        ],
        formula_hint: 'Total_Storage = Raw_TB × Replication_Factor × (1 + Overhead%)',
        expected_numeric_answer: totalDiskTb,
        tolerance: 0.5,
        unit_label: 'TB',
        explanation: `Replicated footprint = ${rawTb} × ${replication} = ${rawTb * replication} TB. With ${overheadPct}% shuffle/metadata headroom: ${rawTb * replication} × ${1 + overheadPct / 100} = ${totalDiskTb} TB.`,
      };
    });
    builders.push(() => {
      const parallelFrac = pickRandom([0.75, 0.8, 0.85, 0.9]);
      const nodes = pickRandom([8, 10, 16, 20]);
      const speedup = roundTo(1 / (1 - parallelFrac + parallelFrac / nodes), 2);
      return {
        type: 'calculation',
        marks: 20,
        prompt: `[${ctx.globalRegion}] Using Amdahl's Law from "${shortBook}", calculate the theoretical speedup achieved when running ${ctx.organization}'s ${ctx.topicName} Spark job across ${nodes} worker nodes.`,
        textbook_reference: ref,
        given_data: [
          `Parallelizable fraction of job (P) = ${parallelFrac * 100}% (${parallelFrac})`,
          `Number of distributed worker nodes (N) = ${nodes}`,
        ],
        formula_hint: 'Speedup S(N) = 1 / [(1 - P) + (P / N)]',
        expected_numeric_answer: speedup,
        tolerance: 0.1,
        unit_label: 'x speedup',
        explanation: `S(${nodes}) = 1 / [(1 - ${parallelFrac}) + (${parallelFrac} / ${nodes})] = 1 / ${roundTo(1 - parallelFrac + parallelFrac / nodes, 4)} ≈ ${speedup}×.`,
      };
    });
  } else if (domain === 'crypto') {
    builders.push(() => {
      const primePairs = [
        [7, 13, 5],
        [11, 13, 7],
        [7, 17, 5],
        [11, 17, 3],
        [13, 17, 5],
        [7, 19, 5],
      ];
      const [p, q, e] = pickRandom(primePairs);
      const n = p * q;
      const phi = (p - 1) * (q - 1);
      const msg = pickRandom([4, 5, 6, 8, 9]);
      const cipher = modPow(msg, e, n);
      return {
        type: 'calculation',
        marks: 20,
        prompt: `[${ctx.globalRegion}] ${ctx.organization} is auditing RSA asymmetric encryption parameters for ${ctx.topicName}. Given primes p = ${p}, q = ${q}, public exponent e = ${e}, and plaintext integer M = ${msg}, compute the resulting ciphertext C = M^e mod n.`,
        textbook_reference: ref,
        given_data: [
          `Prime p = ${p}, Prime q = ${q} (modulus n = p × q = ${n}, φ(n) = ${phi})`,
          `Public exponent e = ${e}`,
          `Plaintext message M = ${msg}`,
        ],
        formula_hint: 'n = p × q;  C = (M^e) mod n',
        expected_numeric_answer: cipher,
        tolerance: 0,
        unit_label: `(mod ${n})`,
        explanation: `Modulus n = ${p} × ${q} = ${n}. Computing ${msg}^${e} mod ${n} yields ciphertext C = ${cipher}.`,
      };
    });
    builders.push(() => {
      const dhCases = [
        { p: 23, g: 5, a: 4, b: 3 },
        { p: 23, g: 5, a: 6, b: 5 },
        { p: 19, g: 2, a: 5, b: 4 },
        { p: 29, g: 2, a: 4, b: 5 },
      ];
      const { p, g, a, b } = pickRandom(dhCases);
      const pubA = modPow(g, a, p);
      const pubB = modPow(g, b, p);
      const sharedSecret = modPow(pubB, a, p);
      return {
        type: 'calculation',
        marks: 20,
        prompt: `[${ctx.globalRegion}] Compute the Diffie-Hellman shared session secret K established between two nodes at ${ctx.organization} for ${ctx.topicName}.`,
        textbook_reference: ref,
        given_data: [
          `Public prime modulus p = ${p}, Primitive root generator g = ${g}`,
          `Node A private key a = ${a} (Node A public key A = ${pubA})`,
          `Node B private key b = ${b} (Node B public key B = ${pubB})`,
        ],
        formula_hint: 'K = B^a mod p = A^b mod p = g^(a·b) mod p',
        expected_numeric_answer: sharedSecret,
        tolerance: 0,
        unit_label: `(mod ${p})`,
        explanation: `Node B sends B = ${g}^${b} mod ${p} = ${pubB}. Shared secret K = ${pubB}^${a} mod ${p} = ${sharedSecret}.`,
      };
    });
  } else if (domain === 'ml') {
    builders.push(() => {
      const W = pickRandom([32, 64, 128, 224]);
      const K = pickRandom([3, 5]);
      const P = pickRandom([0, 1, 2]);
      const S = pickRandom([1, 2]);
      const outDim = Math.floor((W - K + 2 * P) / S) + 1;
      return {
        type: 'calculation',
        marks: 20,
        prompt: `[${ctx.globalRegion}] ${ctx.organization} is designing a 2D Convolutional Neural Network layer for ${ctx.topicName}. Calculate the output spatial feature map width/height (W_out).`,
        textbook_reference: ref,
        given_data: [
          `Square input feature map size (W) = ${W} × ${W}`,
          `Convolution kernel size (K) = ${K} × ${K}`,
          `Zero-padding (P) = ${P}, Stride (S) = ${S}`,
        ],
        formula_hint: 'W_out = floor((W - K + 2P) / S) + 1',
        expected_numeric_answer: outDim,
        tolerance: 0,
        unit_label: 'pixels',
        explanation: `Applying the textbook CNN spatial formula: floor((${W} - ${K} + 2×${P}) / ${S}) + 1 = ${outDim}.`,
      };
    });
    builders.push(() => {
      const tp = pickRandom([40, 45, 60, 72, 80]);
      const fp = pickRandom([10, 15, 20]);
      const fn = pickRandom([8, 12, 20]);
      const precision = tp / (tp + fp);
      const recall = tp / (tp + fn);
      const f1Pct = roundTo(((2 * precision * recall) / (precision + recall)) * 100, 2);
      return {
        type: 'calculation',
        marks: 20,
        prompt: `[${ctx.globalRegion}] Evaluate the minority-class F1-Score (in %) for ${ctx.organization}'s ${ctx.topicName} model using the test Confusion Matrix below.`,
        textbook_reference: ref,
        given_data: [
          `True Positives (TP) = ${tp}`,
          `False Positives (FP) = ${fp}`,
          `False Negatives (FN) = ${fn}`,
        ],
        formula_hint: 'F1 = [2·TP / (2·TP + FP + FN)] × 100%',
        expected_numeric_answer: f1Pct,
        tolerance: 0.5,
        unit_label: '%',
        explanation: `Precision = ${tp}/${tp + fp} (${roundTo(precision * 100, 2)}%), Recall = ${tp}/${tp + fn} (${roundTo(recall * 100, 2)}%). F1 = 2×${tp} / (${2 * tp + fp + fn}) × 100 = ${f1Pct}%.`,
      };
    });
  } else if (domain === 'dbms') {
    builders.push(() => {
      const blockBytes = pickRandom([4096, 8192]);
      const keyBytes = pickRandom([8, 12, 16]);
      const ptrBytes = 8;
      // p * ptrBytes + (p - 1) * keyBytes <= blockBytes  => p <= (blockBytes + keyBytes) / (ptrBytes + keyBytes)
      const orderP = Math.floor((blockBytes + keyBytes) / (ptrBytes + keyBytes));
      return {
        type: 'calculation',
        marks: 20,
        prompt: `[${ctx.globalRegion}] ${ctx.organization} is sizing a B+ Tree primary index for ${ctx.topicName}. Compute the maximum order (branching factor p, number of child pointers) of an internal B+ Tree node.`,
        textbook_reference: ref,
        given_data: [
          `Disk block size (B) = ${blockBytes} bytes`,
          `Search key size (K) = ${keyBytes} bytes`,
          `Block pointer size (P_ptr) = ${ptrBytes} bytes`,
        ],
        formula_hint: 'p·P_ptr + (p - 1)·K ≤ B  ⇒  p = floor((B + K) / (P_ptr + K))',
        expected_numeric_answer: orderP,
        tolerance: 1,
        unit_label: 'pointers',
        explanation: `Solving ${ptrBytes}p + ${keyBytes}(p - 1) ≤ ${blockBytes} gives ${ptrBytes + keyBytes}p ≤ ${blockBytes + keyBytes}, so maximum order p = ${orderP}.`,
      };
    });
    builders.push(() => {
      const seqPages = pickRandom([20000, 50000, 80000, 100000]);
      const treeHeight = pickRandom([3, 4]);
      const speedupFactor = roundTo(seqPages / (treeHeight + 1), 1);
      return {
        type: 'calculation',
        marks: 20,
        prompt: `[${ctx.globalRegion}] Compare disk I/O cost for a point-lookup query in ${ctx.organization}'s ${ctx.topicName} table: a full sequential scan reads ${seqPages.toLocaleString()} pages, whereas a B+ Tree index of height ${treeHeight} reads (${treeHeight} + 1) pages. Compute the I/O speedup factor.`,
        textbook_reference: ref,
        given_data: [
          `Full sequential scan I/O = ${seqPages.toLocaleString()} disk pages`,
          `B+ Tree index lookup I/O = ${treeHeight} index levels + 1 data page = ${treeHeight + 1} pages`,
        ],
        formula_hint: 'Speedup = Sequential_Pages / (B+_Tree_Height + 1)',
        expected_numeric_answer: speedupFactor,
        tolerance: 1,
        unit_label: 'x faster',
        explanation: `I/O Speedup = ${seqPages} / ${treeHeight + 1} = ${speedupFactor}× fewer disk page reads.`,
      };
    });
  } else if (domain === 'networks') {
    builders.push(() => {
      const prefix = pickRandom([25, 26, 27, 28, 29]);
      const hostBits = 32 - prefix;
      const usableHosts = Math.pow(2, hostBits) - 2;
      return {
        type: 'calculation',
        marks: 20,
        prompt: `[${ctx.globalRegion}] ${ctx.organization} allocates a CIDR IPv4 block with prefix /${prefix} for its ${ctx.topicName} subnet. Calculate the exact number of usable host IP addresses available in this subnet.`,
        textbook_reference: ref,
        given_data: [
          `CIDR Subnet Prefix = /${prefix}`,
          `Host bits available = 32 - ${prefix} = ${hostBits} bits`,
          `Reserve 1 network ID address and 1 broadcast address`,
        ],
        formula_hint: 'Usable_Hosts = 2^(32 - prefix) - 2',
        expected_numeric_answer: usableHosts,
        tolerance: 0,
        unit_label: 'hosts',
        explanation: `With ${hostBits} host bits, total addresses = 2^${hostBits} = ${Math.pow(2, hostBits)}. Subtracting network & broadcast IDs leaves ${usableHosts} usable hosts.`,
      };
    });
    builders.push(() => {
      const packetBytes = pickRandom([1000, 1250, 1500]);
      const bandwidthMbps = pickRandom([10, 20, 50, 100]);
      const distanceKm = pickRandom([200, 400, 1000, 2000]);
      const speedKmPerMs = 200; // 2×10^8 m/s = 200 km/ms in fiber
      const transMs = (packetBytes * 8) / (bandwidthMbps * 1000);
      const propMs = distanceKm / speedKmPerMs;
      const totalMs = roundTo(transMs + propMs, 2);
      return {
        type: 'calculation',
        marks: 20,
        prompt: `[${ctx.globalRegion}] Calculate the total one-way packet delivery delay (Transmission + Propagation delay, in ms) across ${ctx.organization}'s fiber link for ${ctx.topicName}.`,
        textbook_reference: ref,
        given_data: [
          `Packet size (L) = ${packetBytes} bytes (${packetBytes * 8} bits)`,
          `Link bandwidth (R) = ${bandwidthMbps} Mbps`,
          `Fiber link length (d) = ${distanceKm} km, propagation speed (s) = 2 × 10⁸ m/s (200 km/ms)`,
        ],
        formula_hint: 'Total_Delay = (L_bits / R_bps) + (d / s)  [convert to ms]',
        expected_numeric_answer: totalMs,
        tolerance: 0.2,
        unit_label: 'ms',
        explanation: `Transmission delay = ${packetBytes * 8} / (${bandwidthMbps}×10³) = ${roundTo(transMs, 3)} ms. Propagation delay = ${distanceKm} / 200 = ${propMs} ms. Total = ${totalMs} ms.`,
      };
    });
  } else if (domain === 'dsp') {
    builders.push(() => {
      const fMax = pickRandom([150, 250, 400, 600, 1200, 2500]);
      const nyquist = 2 * fMax;
      return {
        type: 'calculation',
        marks: 20,
        prompt: `[${ctx.globalRegion}] ${ctx.organization}'s biomedical/telemetry sensor for ${ctx.topicName} captures an analog signal bandlimited to f_max = ${fMax} Hz. Calculate the minimum Nyquist sampling frequency (Fs) required to avoid aliasing.`,
        textbook_reference: ref,
        given_data: [`Maximum analog signal frequency component (f_max) = ${fMax} Hz`],
        formula_hint: 'F_nyquist = 2 × f_max',
        expected_numeric_answer: nyquist,
        tolerance: 0,
        unit_label: 'Hz',
        explanation: `By the Nyquist-Shannon Sampling Theorem, Fs ≥ 2 × ${fMax} Hz = ${nyquist} Hz.`,
      };
    });
    builders.push(() => {
      const fs = pickRandom([1024, 2048, 4096, 8192]);
      const fftN = pickRandom([256, 512, 1024]);
      const deltaF = roundTo(fs / fftN, 2);
      return {
        type: 'calculation',
        marks: 20,
        prompt: `[${ctx.globalRegion}] Calculate the frequency bin resolution (Δf in Hz) of a ${fftN}-point FFT analyzer deployed by ${ctx.organization} for ${ctx.topicName}.`,
        textbook_reference: ref,
        given_data: [
          `Sampling frequency (Fs) = ${fs} Hz`,
          `FFT length (N) = ${fftN} samples`,
        ],
        formula_hint: 'Δf = Fs / N',
        expected_numeric_answer: deltaF,
        tolerance: 0.1,
        unit_label: 'Hz',
        explanation: `DFT frequency resolution Δf = ${fs} / ${fftN} = ${deltaF} Hz per frequency bin.`,
      };
    });
  } else if (domain === 'thermo') {
    builders.push(() => {
      const tHigh = pickRandom([800, 900, 1000, 1200]);
      const tLow = pickRandom([300, 320, 350]);
      const effPct = roundTo((1 - tLow / tHigh) * 100, 2);
      return {
        type: 'calculation',
        marks: 20,
        prompt: `[${ctx.globalRegion}] ${ctx.organization} is benchmarking a power cycle for ${ctx.topicName}. Calculate the maximum theoretical Carnot thermal efficiency (in %) between the source and sink temperatures.`,
        textbook_reference: ref,
        given_data: [
          `High-temperature heat source (T_H) = ${tHigh} K`,
          `Low-temperature heat sink (T_C) = ${tLow} K`,
        ],
        formula_hint: 'η_Carnot = (1 - T_C / T_H) × 100%',
        expected_numeric_answer: effPct,
        tolerance: 0.3,
        unit_label: '%',
        explanation: `η_Carnot = (1 - ${tLow}/${tHigh}) × 100% = ${effPct}%.`,
      };
    });
    builders.push(() => {
      const wt = pickRandom([1100, 1250, 1400]);
      const wp = pickRandom([10, 15, 20]);
      const qIn = pickRandom([2800, 3000, 3200]);
      const effPct = roundTo(((wt - wp) / qIn) * 100, 2);
      return {
        type: 'calculation',
        marks: 20,
        prompt: `[${ctx.globalRegion}] Compute the net Rankine cycle thermal efficiency (in %) for ${ctx.organization}'s steam plant (${ctx.topicName}).`,
        textbook_reference: ref,
        given_data: [
          `Turbine specific work output (W_t) = ${wt} kJ/kg`,
          `Feedwater pump work input (W_p) = ${wp} kJ/kg`,
          `Boiler heat addition (Q_in) = ${qIn} kJ/kg`,
        ],
        formula_hint: 'η_th = [(W_t - W_p) / Q_in] × 100%',
        expected_numeric_answer: effPct,
        tolerance: 0.3,
        unit_label: '%',
        explanation: `W_net = ${wt} - ${wp} = ${wt - wp} kJ/kg. Thermal efficiency η = (${wt - wp} / ${qIn}) × 100% = ${effPct}%.`,
      };
    });
  } else {
    // Software Engineering & General Engineering calculations
    builders.push(() => {
      const bac = pickRandom([400000, 500000, 600000, 800000, 1000000]);
      const pctDone = pickRandom([40, 45, 50, 60]);
      const ev = (bac * pctDone) / 100;
      const ac = Math.round(ev * pickRandom([1.15, 1.2, 1.25, 0.9]));
      const cpi = roundTo(ev / ac, 2);
      return {
        type: 'calculation',
        marks: 20,
        prompt: `[${ctx.globalRegion}] ${ctx.organization} is auditing project health for its ${ctx.topicName} initiative. Compute the Cost Performance Index (CPI) to 2 decimal places.`,
        textbook_reference: ref,
        given_data: [
          `Budget at Completion (BAC) = $${bac.toLocaleString()}`,
          `Actual work completed = ${pctDone}% (Earned Value EV = $${ev.toLocaleString()})`,
          `Actual Cost incurred to date (AC) = $${ac.toLocaleString()}`,
        ],
        formula_hint: 'EV = BAC × (% Completed);  CPI = EV / AC',
        expected_numeric_answer: cpi,
        tolerance: 0.03,
        unit_label: 'CPI ratio',
        explanation: `EV = $${bac.toLocaleString()} × ${pctDone / 100} = $${ev.toLocaleString()}. CPI = ${ev} / ${ac} = ${cpi}.`,
      };
    });
    builders.push(() => {
      const nodes = pickRandom([8, 10, 12, 14]);
      const extraEdges = pickRandom([3, 4, 5, 6]);
      const edges = nodes + extraEdges;
      const complexity = edges - nodes + 2;
      return {
        type: 'calculation',
        marks: 20,
        prompt: `[${ctx.globalRegion}] Compute McCabe's Cyclomatic Complexity V(G) — the minimum number of linearly independent test paths — for ${ctx.organization}'s critical ${ctx.topicName} control module.`,
        textbook_reference: ref,
        given_data: [
          `Control Flow Graph edges (E) = ${edges}`,
          `Control Flow Graph nodes (N) = ${nodes}`,
          `Connected components (P) = 1`,
        ],
        formula_hint: 'V(G) = E - N + 2P',
        expected_numeric_answer: complexity,
        tolerance: 0,
        unit_label: 'independent paths',
        explanation: `Using McCabe's formula from "${shortBook}": V(G) = ${edges} - ${nodes} + 2(1) = ${complexity} independent basis paths.`,
      };
    });
  }

  // Add general parameterized engineering calculation builders so large batches (up to 50) never repeat
  builders.push(() => {
    const pFrac = pickRandom([0.6, 0.7, 0.75, 0.8, 0.85, 0.9, 0.92, 0.95]);
    const cores = pickRandom([4, 6, 8, 12, 16, 24, 32, 64]);
    const speedup = roundTo(1 / (1 - pFrac + pFrac / cores), 2);
    return {
      type: 'calculation',
      marks: 1,
      prompt: `[${ctx.globalRegion}] Using Amdahl's Law for ${ctx.topicName}, compute the speedup achieved on ${cores} parallel compute cores when ${Math.round(pFrac * 100)}% of the workload is parallelizable.`,
      textbook_reference: ref,
      given_data: [
        `Parallelizable fraction (P) = ${pFrac} (${Math.round(pFrac * 100)}%)`,
        `Number of parallel cores (N) = ${cores}`,
      ],
      formula_hint: 'S(N) = 1 / [(1 - P) + (P / N)]',
      expected_numeric_answer: speedup,
      tolerance: 0.08,
      unit_label: 'x speedup',
      explanation: `S(${cores}) = 1 / [(1 - ${pFrac}) + ${pFrac}/${cores}] = ${speedup}×.`,
    };
  });
  builders.push(() => {
    const reqPerSec = pickRandom([500, 800, 1200, 1500, 2000, 2500, 3200, 4000, 5000]);
    const avgServiceMs = pickRandom([10, 15, 20, 25, 40, 50, 80, 100]);
    const concurrency = roundTo((reqPerSec * avgServiceMs) / 1000, 2);
    return {
      type: 'calculation',
      marks: 1,
      prompt: `[${ctx.globalRegion}] Apply Little's Law (L = λ·W) to ${ctx.organization}'s ${ctx.topicName} pipeline to calculate the average number of concurrent in-flight requests (L).`,
      textbook_reference: ref,
      given_data: [
        `Mean arrival rate (λ) = ${reqPerSec.toLocaleString()} requests/sec`,
        `Average service residence time (W) = ${avgServiceMs} ms (${avgServiceMs / 1000} sec)`,
      ],
      formula_hint: 'L = λ × W  (with W in seconds)',
      expected_numeric_answer: concurrency,
      tolerance: 0.5,
      unit_label: 'requests',
      explanation: `By Little's Law: L = ${reqPerSec} × (${avgServiceMs} / 1000) = ${concurrency} concurrent requests.`,
    };
  });
  builders.push(() => {
    const baseLatencyMs = pickRandom([40, 60, 80, 100, 120, 150, 200]);
    const hitRate = pickRandom([0.7, 0.75, 0.8, 0.85, 0.9, 0.95]);
    const cacheLatencyMs = pickRandom([2, 4, 5, 8, 10]);
    const effectiveMs = roundTo(hitRate * cacheLatencyMs + (1 - hitRate) * baseLatencyMs, 2);
    return {
      type: 'calculation',
      marks: 1,
      prompt: `[${ctx.globalRegion}] Compute the Effective Average Access Latency (in ms) for ${ctx.organization}'s ${ctx.topicName} caching tier.`,
      textbook_reference: ref,
      given_data: [
        `Cache hit rate (h) = ${Math.round(hitRate * 100)}% (${hitRate})`,
        `Cache hit latency = ${cacheLatencyMs} ms`,
        `Backend miss latency = ${baseLatencyMs} ms`,
      ],
      formula_hint: 'T_eff = h · T_cache + (1 - h) · T_backend',
      expected_numeric_answer: effectiveMs,
      tolerance: 0.3,
      unit_label: 'ms',
      explanation: `T_eff = ${hitRate}×${cacheLatencyMs} + ${roundTo(1 - hitRate, 2)}×${baseLatencyMs} = ${effectiveMs} ms.`,
    };
  });

  const chosenBuilders = shuffle(builders);
  const results: AssessmentQuestion[] = [];
  const seenKey = new Set<string>();

  for (let i = 0; i < count; i++) {
    let built = chosenBuilders[i % chosenBuilders.length]();
    // Retry up to 8 times to ensure unique randomized parameters across all questions
    for (let attempt = 0; attempt < 8; attempt++) {
      const sig = `${built.prompt}|${(built.given_data || []).join(',')}`;
      if (!seenKey.has(sig)) {
        seenKey.add(sig);
        break;
      }
      built = chosenBuilders[(i + attempt + 1) % chosenBuilders.length]();
    }
    results.push({
      ...built,
      marks: 1,
      id: `q-calc-${Date.now()}-${i}-${Math.random().toString(36).substring(2, 5)}`,
      question_number: 0,
    });
  }
  return results;
}

/**
 * Converts a freshly generated quantitative calculation into a 4-option MCQ
 * so large MCQ quizzes (up to 50 questions) always contain fresh, textbook-accurate items.
 */
function buildDynamicQuantitativeMcqs(
  domain: SubjectDomain,
  ctx: QuestionGeneratorContext,
  count: number
): AssessmentQuestion[] {
  if (count <= 0) return [];
  const calcs = buildDomainCalculations(domain, ctx, count);
  return calcs.map((c, idx) => {
    const exact = c.expected_numeric_answer ?? 10;
    const unit = c.unit_label ? ` ${c.unit_label}` : '';
    const d1 = roundTo(exact * 1.25 + (exact === 0 ? 2 : 0), 2);
    const d2 = roundTo(Math.max(0.1, exact * 0.72), 2);
    const d3 = roundTo(exact + Math.max(1, Math.round(Math.abs(exact) * 0.15)), 2);

    const uniqueDistractors = Array.from(new Set([d1, d2, d3].filter((v) => v !== exact)));
    while (uniqueDistractors.length < 3) {
      uniqueDistractors.push(roundTo(exact + uniqueDistractors.length + 2, 2));
    }

    const rawOptions = [
      { text: `${exact}${unit}`, isCorrect: true },
      { text: `${uniqueDistractors[0]}${unit}`, isCorrect: false },
      { text: `${uniqueDistractors[1]}${unit}`, isCorrect: false },
      { text: `${uniqueDistractors[2]}${unit}`, isCorrect: false },
    ];
    const shuffledOpts = shuffle(rawOptions);
    const correctIndex = shuffledOpts.findIndex((o) => o.isCorrect);

    const givenInline =
      c.given_data && c.given_data.length > 0 ? ` (${c.given_data.join('; ')})` : '';

    return {
      id: `q-qmcq-${Date.now()}-${idx}-${Math.random().toString(36).substring(2, 5)}`,
      question_number: 0,
      type: 'mcq',
      marks: 1,
      prompt: `${c.prompt}${givenInline}`,
      textbook_reference: c.textbook_reference,
      options: shuffledOpts.map((o) => o.text),
      correct_option_index: correctIndex,
      explanation: `${c.explanation}${c.formula_hint ? ` Formula: ${c.formula_hint}` : ''}`,
    };
  });
}

const EXTRA_GLOBAL_CASE_CITIES = [
  { region: 'Tokyo, Japan', org: 'East Japan High-Speed Rail Telemetry Lab', compliance: 'JIS real-time safety determinism' },
  { region: 'Zurich, Switzerland', org: 'Alpine Interbank Clearing Exchange', compliance: 'FINMA operational resilience & ISO 27001' },
  { region: 'Singapore', org: 'Tuas Autonomous Maritime Port Authority', compliance: 'MPA cyber-physical port resilience' },
  { region: 'Munich, Germany', org: 'Bavarian Connected EV Digital-Twin Center', compliance: 'UNECE R155 & GDPR residency' },
  { region: 'Bengaluru, India', org: 'National Real-Time UPI Settlement Hub', compliance: 'RBI data localization & PCI-DSS' },
  { region: 'London, UK', org: 'Thames Clinical ICU Diagnostics Network', compliance: 'NHS DSPT clinical safety' },
  { region: 'Stockholm, Sweden', org: 'Nordic Clean-Energy Microgrid Authority', compliance: 'EU NIS2 critical infrastructure' },
  { region: 'Silicon Valley, USA', org: 'Pacific Multi-Region Cloud Platform', compliance: 'SOC 2 Type II & FedRAMP High' },
  { region: 'Seoul, South Korea', org: 'Han River 5G Smart Metro Operations', compliance: 'K-ISMS smart-city security' },
  { region: 'Toronto, Canada', org: 'Ontario Precision Genomics Cluster', compliance: 'PHIPA clinical data provenance' },
  { region: 'Dubai, UAE', org: 'Emirates Smart Airspace Command', compliance: 'ICAO zero-downtime continuity' },
  { region: 'Amsterdam, Netherlands', org: 'North Sea Flood-Barrier SCADA Grid', compliance: 'IEC 62443 industrial security' },
  { region: 'Sydney, Australia', org: 'Tasman Subsea Cable Observatory', compliance: 'SOCI Act telecom continuity' },
  { region: 'Helsinki, Finland', org: 'Nordic Polar Satellite Ground Network', compliance: 'ESA delay-tolerant link integrity' },
  { region: 'Paris, France', org: 'European Avionics Verification Center', compliance: 'DO-178C Level A traceability' },
  { region: 'Nairobi, Kenya', org: 'East Africa Mobile Micro-Finance Mesh', compliance: 'Central Bank offline settlement integrity' },
];

const CASE_ANGLES = [
  'peak-load bottleneck diagnosis & architectural redesign',
  'security vulnerability & compliance hardening audit',
  'zero-downtime legacy migration & rollback strategy',
  'multi-region failover & disaster recovery drill (RPO < 30s)',
  'p99 tail-latency optimization & resource cost reduction',
  'boundary-value fault injection & edge-case resilience defense',
];

// =========================================================================
// MAIN MULTI-FORMAT QUESTION PAPER BUILDER (5 TO 50 QUESTIONS • 1 MARK EACH)
// =========================================================================
export function generateStructuredQuestionPaper(
  ctx: QuestionGeneratorContext
): AssessmentQuestion[] {
  const domain = detectSubjectDomain(ctx);
  const shortBook = ctx.primaryTextbook.split('—')[0].split('-')[0].trim();
  const textbookRef = `${shortBook} (${ctx.courseCode} — ${ctx.unitTitle})`;

  // Enforce requested question count strictly between 5 and 50
  const targetCount = Math.max(5, Math.min(50, Math.floor(ctx.questionCount || 5)));

  const usedIds = new Set(getUsedQuestionIds());
  const newlyUsedIds: string[] = [];

  // Build ordered non-repeating MCQ pool (primary domain first, then general + related CS domains)
  const primaryMcqs = DOMAIN_MCQS[domain];
  const otherDomains = (Object.keys(DOMAIN_MCQS) as SubjectDomain[]).filter((d) => d !== domain);
  const supplementalMcqs = otherDomains.flatMap((d) => DOMAIN_MCQS[d]);

  const freshPrimary = shuffle(primaryMcqs.filter((m) => !usedIds.has(m.seedId)));
  const remainingPrimary = shuffle(primaryMcqs.filter((m) => usedIds.has(m.seedId)));
  const orderedPrimaryMcqs = [...freshPrimary, ...remainingPrimary];

  // Build ordered True/False pool
  const primaryTf = DOMAIN_TF[domain];
  const supplementalTf = otherDomains.flatMap((d) => DOMAIN_TF[d]);
  const orderedTf = [
    ...shuffle(primaryTf.filter((t) => !usedIds.has(t.seedId))),
    ...shuffle(primaryTf.filter((t) => usedIds.has(t.seedId))),
    ...shuffle(supplementalTf),
  ];

  // Calculate exact question type distribution summing strictly to targetCount
  let mcqCount = 0;
  let calcCount = 0;
  let tfCount = 0;
  let analyticalCount = 0;

  if (ctx.formatMode === 'mcq_only') {
    tfCount = Math.max(1, Math.round(targetCount * 0.2));
    mcqCount = targetCount - tfCount;
  } else if (ctx.formatMode === 'calculations_focus') {
    calcCount = Math.max(3, Math.round(targetCount * 0.7));
    analyticalCount = Math.max(1, Math.round(targetCount * 0.15));
    mcqCount = Math.max(0, targetCount - calcCount - analyticalCount);
  } else if (ctx.formatMode === 'analytical_focus') {
    analyticalCount = Math.max(2, Math.round(targetCount * 0.6));
    calcCount = Math.max(1, Math.round(targetCount * 0.2));
    mcqCount = Math.max(0, targetCount - analyticalCount - calcCount);
  } else {
    // Mixed Paper: MCQs + Numerical Calculations + True/False + Case Studies
    calcCount = Math.max(1, Math.round(targetCount * 0.25));
    tfCount = Math.max(1, Math.round(targetCount * 0.15));
    analyticalCount = Math.max(1, Math.round(targetCount * 0.15));
    mcqCount = Math.max(1, targetCount - calcCount - tfCount - analyticalCount);
  }

  const questions: AssessmentQuestion[] = [];

  // 1. Add Conceptual MCQs (primary textbook domain first) + Dynamic Quantitative MCQs to reach exact mcqCount
  const conceptualTake = Math.min(mcqCount, orderedPrimaryMcqs.length);
  for (let i = 0; i < conceptualTake; i++) {
    const item = orderedPrimaryMcqs[i];
    newlyUsedIds.push(item.seedId);
    questions.push({
      id: `q-mcq-${Date.now()}-${i}-${Math.random().toString(36).substring(2, 5)}`,
      question_number: 0,
      type: 'mcq',
      marks: 1,
      prompt: item.prompt,
      textbook_reference: textbookRef,
      options: item.options,
      correct_option_index: item.correctIndex,
      explanation: `${item.explanation} [Ref: ${shortBook}]`,
    });
  }

  const remainingMcqsNeeded = mcqCount - conceptualTake;
  if (remainingMcqsNeeded > 0) {
    // Mix dynamic domain-specific quantitative MCQs + cross-engineering conceptual MCQs so all up to 50 are unique
    const dynamicQuantCount = Math.ceil(remainingMcqsNeeded * 0.6);
    const dynamicQuantMcqs = buildDynamicQuantitativeMcqs(domain, ctx, dynamicQuantCount);
    questions.push(...dynamicQuantMcqs);

    const extraConceptualNeeded = remainingMcqsNeeded - dynamicQuantMcqs.length;
    const shuffledSupp = shuffle(supplementalMcqs);
    for (let i = 0; i < extraConceptualNeeded; i++) {
      if (i < shuffledSupp.length) {
        const item = shuffledSupp[i];
        questions.push({
          id: `q-mcq-ext-${Date.now()}-${i}-${Math.random().toString(36).substring(2, 5)}`,
          question_number: 0,
          type: 'mcq',
          marks: 1,
          prompt: item.prompt,
          textbook_reference: textbookRef,
          options: item.options,
          correct_option_index: item.correctIndex,
          explanation: `${item.explanation} [Ref: ${shortBook}]`,
        });
      } else {
        const fallbackQuant = buildDynamicQuantitativeMcqs(domain, ctx, 1);
        questions.push(...fallbackQuant);
      }
    }
  }

  // 2. Add Numerical / Engineering Calculation Questions (always fresh random values!)
  if (calcCount > 0) {
    const calcs = buildDomainCalculations(domain, ctx, calcCount);
    questions.push(...calcs);
  }

  // 3. Add True/False Concept Verification Questions
  for (let i = 0; i < tfCount; i++) {
    if (i < orderedTf.length) {
      const tf = orderedTf[i];
      newlyUsedIds.push(tf.seedId);
      questions.push({
        id: `q-tf-${Date.now()}-${i}-${Math.random().toString(36).substring(2, 5)}`,
        question_number: 0,
        type: 'true_false',
        marks: 1,
        prompt: tf.prompt,
        textbook_reference: textbookRef,
        correct_boolean: tf.answer,
        explanation: `${tf.explanation} [Ref: ${shortBook}]`,
      });
    } else {
      // Dynamic quantitative True/False check for very large 40-50 question papers
      const zones = pickRandom([2, 3]);
      const avail = pickRandom([99.0, 99.5]);
      const actual = roundTo((1 - Math.pow(1 - avail / 100, zones)) * 100, 4);
      const claimHigher = Math.random() > 0.5;
      const threshold = claimHigher ? roundTo(actual - 0.01, 2) : roundTo(actual + 0.009, 4);
      const isTrue = actual >= threshold;
      questions.push({
        id: `q-tf-dyn-${Date.now()}-${i}-${Math.random().toString(36).substring(2, 5)}`,
        question_number: 0,
        type: 'true_false',
        marks: 1,
        prompt: `True or False: Deploying ${zones} independent parallel nodes each rated at ${avail}% availability yields a combined availability of at least ${threshold}%.`,
        textbook_reference: textbookRef,
        correct_boolean: isTrue,
        explanation: `Combined parallel availability = [1 - (1 - ${avail / 100})^${zones}] × 100 = ${actual}%, which is ${isTrue ? 'greater than or equal to' : 'less than'} ${threshold}%.`,
      });
    }
  }

  // 4. Add Global Case-Study Analytical / Problem-Solving Questions
  const topicKeywords = `${ctx.topicName} ${ctx.unitTitle} ${ctx.courseName}`
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 3)
    .slice(0, 6);

  const shuffledCities = shuffle(EXTRA_GLOBAL_CASE_CITIES);
  const shuffledAngles = shuffle(CASE_ANGLES);

  for (let i = 0; i < analyticalCount; i++) {
    const cityInfo =
      i === 0
        ? { region: ctx.globalRegion, org: ctx.organization, compliance: ctx.compliance }
        : shuffledCities[i % shuffledCities.length];
    const angle = shuffledAngles[i % shuffledAngles.length];
    const slaMs = pickRandom([50, 80, 100, 120, 150, 200]);

    questions.push({
      id: `q-short-${Date.now()}-${i}-${Math.random().toString(36).substring(2, 5)}`,
      question_number: 0,
      type: 'short_answer',
      marks: 1,
      prompt: `[${cityInfo.region} Case #${i + 1}] ${cityInfo.org} requires a ${angle} for its ${ctx.topicName} subsystem (target latency < ${slaMs} ms, compliance: ${cityInfo.compliance}). Using "${shortBook}" (${ctx.unitTitle}), justify your technical design choice, key trade-offs, and verification criteria.`,
      textbook_reference: textbookRef,
      expected_keywords: [
        ...topicKeywords,
        'trade-off',
        'latency',
        'reliability',
        'verification',
        'architecture',
      ],
      model_answer: `Apply ${ctx.topicName} methodology from "${shortBook}" to ${cityInfo.org}: address ${angle}, satisfy ${cityInfo.compliance}, meet <${slaMs}ms target, and define objective verification metrics.`,
      explanation: `Strong responses explicitly apply ${ctx.topicName} principles from "${shortBook}" to ${cityInfo.org}'s ${angle} under ${cityInfo.compliance}.`,
    });
  }

  if (newlyUsedIds.length > 0) {
    recordUsedQuestionIds(newlyUsedIds);
  }

  // Strictly assign 1 mark per question (total marks = total questions) & sequential numbering 1..targetCount
  return questions.slice(0, targetCount).map((q, idx) => ({
    ...q,
    question_number: idx + 1,
    marks: 1,
  }));
}
