import { Course, CourseOutcome, SyllabusUnit, Department } from '../types';

export const INITIAL_DEPARTMENTS: Department[] = [
  {
    id: 'dept-cse',
    code: 'CSE',
    name: 'Computer Science and Engineering',
    hod_name: 'Dr. M. C. Padma',
    description: 'Focuses on computing theory, software engineering, intelligent systems, distributed architectures, and cybersecurity.',
    icon: 'Terminal',
    created_at: new Date('2026-01-01').toISOString(),
  },
  {
    id: 'dept-ise',
    code: 'ISE',
    name: 'Information Science and Engineering',
    hod_name: 'Dr. P. S. Putswamy',
    description: 'Encompasses information systems, data science, web intelligence, cloud virtualization, and enterprise networking.',
    icon: 'Layers',
    created_at: new Date('2026-01-01').toISOString(),
  },
  {
    id: 'dept-ece',
    code: 'ECE',
    name: 'Electronics and Communication Engineering',
    hod_name: 'Dr. K. A. Radhakrishna Rao',
    description: 'Covers semiconductor devices, signal processing, VLSI design, wireless communications, and embedded IoT systems.',
    icon: 'Cpu',
    created_at: new Date('2026-01-01').toISOString(),
  },
  {
    id: 'dept-aiml',
    code: 'AIML',
    name: 'Artificial Intelligence & Machine Learning',
    hod_name: 'Dr. B. Umadevi',
    description: 'Specializes in deep neural networks, computer vision, natural language processing, cognitive computing, and robotics.',
    icon: 'Sparkles',
    created_at: new Date('2026-01-01').toISOString(),
  },
  {
    id: 'dept-me',
    code: 'ME',
    name: 'Mechanical Engineering',
    hod_name: 'Dr. H. V. Ravish Aradhya',
    description: 'Instruction in thermodynamics, mechanics of solids, additive manufacturing, CAD/CAM, and automotive dynamics.',
    icon: 'Cog',
    created_at: new Date('2026-01-01').toISOString(),
  },
  {
    id: 'dept-eee',
    code: 'EEE',
    name: 'Electrical and Electronics Engineering',
    hod_name: 'Dr. G. M. Satyanarayana',
    description: 'Power systems, smart grid technologies, electric vehicle propulsion, industrial automation, and control theory.',
    icon: 'Zap',
    created_at: new Date('2026-01-01').toISOString(),
  },
  {
    id: 'dept-cv',
    code: 'CV',
    name: 'Civil Engineering',
    hod_name: 'Dr. H. S. Prasanna',
    description: 'Structural mechanics, geotechnical engineering, sustainable environmental infrastructure, and transportation systems.',
    icon: 'Building2',
    created_at: new Date('2026-01-01').toISOString(),
  },
];

export const PES_COURSE: Course = {
  id: 'course-p22cs501',
  course_code: 'P22CS501',
  course_name: 'Software Engineering and Management',
  institution: 'P.E.S. College of Engineering, Mandya',
  department: 'Computer Science and Engineering',
  department_id: 'dept-cse',
  semester: 'V',
  credits: 3,
  teaching_hours: 40,
  cie_marks: 50,
  see_marks: 50,
  textbooks: [
    'Software Engineering — Ian Sommerville, 10th Edition, 2016, Pearson.',
    'Earned Value Project Management — Quentin W. Fleming and Joel M. Koppelman, 4th Edition, 2010, PMI.',
  ],
  reference_books: [
    'Agile and Iterative Development — Craig Larman, 2003.',
    'Software Engineering: A Practitioner Approach — Roger S. Pressman, 7th Edition, McGraw-Hill, 2007.',
    'Software Engineering Theory and Practice — Shari Lawrence Pfleeger and Joanne M. Atlee, 3rd Edition, Pearson Education, 2006.',
    'Software Engineering Principles and Practice — Waman S. Jawadekar, Tata McGraw Hill, 2004.',
    'Software Engineering — Pankaj Jalote, Tata McGraw Hill.',
  ],
  syllabus_filename: 'P22CS501_Syllabus_Scheme2022.pdf',
  syllabus_url: 'https://pesce.ac.in/academics/syllabus/2022/P22CS501.pdf',
  syllabus_content: `P.E.S. College of Engineering, Mandya - Department of Computer Science & Engineering
Course Code: P22CS501 | Course Name: Software Engineering and Management
Syllabus Outline:
Unit 1: Introduction to Software Engineering, Professional Ethics, Software Lifecycle Models, Functional and Non-Functional Requirements, Requirements Engineering, Stakeholder Disambiguation and Prioritization (MoSCoW).
Unit 2: Software Process Models: Waterfall, Incremental, Spiral, Agile Methodologies, Scrum Framework, Kanban Boards, User Stories, Story Point Estimation, Sprint Planning, Lean Software Development.
Unit 3: Object-Oriented Analysis & Design: UML Class Diagrams, Associations, Multiplicities, Inheritance, Aggregation, State Transition Diagrams, Component Diagrams, Design Patterns.
Unit 4: Verification and Validation: Software Testing Strategies, Black-box testing, Equivalence Class Partitioning, Boundary Value Analysis (BVA), White-box testing, Basis Path Testing, Defect Tracking, CI/CD Automated Pipelines.
Unit 5: Project Management and Governance: Risk Identification, Probability and Impact Assessment, Risk Exposure Matrix, Conflict Resolution (Collaborative/Mediation), Earned Value Management (PV, EV, AC, CV, SV, CPI, SPI), Project Forecasting.`,
  textbook_filename: 'Sommerville_Software_Engineering_10thEd.pdf',
  textbook_url: 'https://www.pearson.com/en-us/subject-catalog/p/software-engineering/P200000003263',
  textbook_content: `Key Prescribed Reference Texts:
1. Ian Sommerville, "Software Engineering", 10th Edition, Pearson Education, 2016.
- Chapter 2: Software Processes (Waterfall, Incremental, Reuse-oriented, Process improvement)
- Chapter 4: Requirements Engineering (Requirements elicitation, specification, validation, and management)
- Chapter 5: System Modeling (Context, interaction, structural, and behavioral models)
- Chapter 8: Software Testing (Development testing, test-driven development, release testing, user testing)
2. Quentin W. Fleming and Joel M. Koppelman, "Earned Value Project Management", 4th Edition, PMI, 2010.
- Planned Value (PV), Earned Value (EV), Actual Cost (AC)
- Schedule Variance (SV = EV - PV) and Cost Variance (CV = EV - AC)
- Performance Indices: CPI = EV / AC, SPI = EV / PV
- Critical formulas for Estimate at Completion (EAC) and Estimate to Complete (ETC)`,
};

export const INITIAL_COURSES: Course[] = [
  PES_COURSE,
  {
    id: 'course-p22cs502',
    course_code: 'P22CS502',
    course_name: 'Database Management Systems',
    institution: 'P.E.S. College of Engineering, Mandya',
    department: 'Computer Science and Engineering',
    department_id: 'dept-cse',
    semester: 'V',
    credits: 4,
    teaching_hours: 45,
    cie_marks: 50,
    see_marks: 50,
    textbooks: [
      'Fundamentals of Database Systems — Elmasri and Navathe, 7th Edition, Pearson.',
      'Database System Concepts — Silberschatz, Korth, Sudarshan, 6th Edition, McGraw-Hill.',
    ],
    reference_books: [
      'Database Management Systems — Raghu Ramakrishnan, Johannes Gehrke, 3rd Edition.',
    ],
  },
  {
    id: 'course-p22cs503',
    course_code: 'P22CS503',
    course_name: 'Computer Networks & Protocols',
    institution: 'P.E.S. College of Engineering, Mandya',
    department: 'Computer Science and Engineering',
    department_id: 'dept-cse',
    semester: 'V',
    credits: 3,
    teaching_hours: 40,
    cie_marks: 50,
    see_marks: 50,
    textbooks: [
      'Computer Networking: A Top-Down Approach — Kurose and Ross, 7th Edition, Pearson.',
    ],
    reference_books: [
      'Computer Networks — Andrew S. Tanenbaum, 5th Edition.',
    ],
  },
  {
    id: 'course-p22ec501',
    course_code: 'P22EC501',
    course_name: 'Digital Signal Processing',
    institution: 'P.E.S. College of Engineering, Mandya',
    department: 'Electronics and Communication Engineering',
    department_id: 'dept-ece',
    semester: 'V',
    credits: 4,
    teaching_hours: 45,
    cie_marks: 50,
    see_marks: 50,
    textbooks: [
      'Digital Signal Processing: Principles, Algorithms & Applications — Proakis & Manolakis, 4th Edition.',
    ],
    reference_books: [
      'Discrete-Time Signal Processing — Oppenheim & Schafer, 3rd Edition.',
    ],
  },
  {
    id: 'course-p22ec502',
    course_code: 'P22EC502',
    course_name: 'Embedded Systems & IoT Architecture',
    institution: 'P.E.S. College of Engineering, Mandya',
    department: 'Electronics and Communication Engineering',
    department_id: 'dept-ece',
    semester: 'V',
    credits: 3,
    teaching_hours: 40,
    cie_marks: 50,
    see_marks: 50,
    textbooks: [
      'Embedded Systems Design: A Unified Hardware/Software Approach — Frank Vahid & Tony Givargis.',
    ],
    reference_books: [
      'Internet of Things: A Hands-On Approach — Arshdeep Bahga & Vijay Madisetti.',
    ],
  },
  {
    id: 'course-p22ai501',
    course_code: 'P22AI501',
    course_name: 'Machine Learning & Pattern Recognition',
    institution: 'P.E.S. College of Engineering, Mandya',
    department: 'Artificial Intelligence & Machine Learning',
    department_id: 'dept-aiml',
    semester: 'V',
    credits: 4,
    teaching_hours: 45,
    cie_marks: 50,
    see_marks: 50,
    textbooks: [
      'Pattern Recognition and Machine Learning — Christopher M. Bishop, Springer.',
      'Machine Learning — Tom M. Mitchell, McGraw-Hill.',
    ],
    reference_books: [
      'Deep Learning — Ian Goodfellow, Yoshua Bengio, Aaron Courville, MIT Press.',
    ],
  },
  {
    id: 'course-p22me501',
    course_code: 'P22ME501',
    course_name: 'Applied Thermodynamics & Energy Engineering',
    institution: 'P.E.S. College of Engineering, Mandya',
    department: 'Mechanical Engineering',
    department_id: 'dept-me',
    semester: 'V',
    credits: 4,
    teaching_hours: 45,
    cie_marks: 50,
    see_marks: 50,
    textbooks: [
      'Thermodynamics: An Engineering Approach — Yunus A. Cengel & Michael A. Boles, 8th Edition.',
    ],
    reference_books: [
      'Fundamentals of Classical Thermodynamics — Van Wylen & Sonntag.',
    ],
  },

  // -------------------------------------------------------------------------
  // SEMESTER 7 (VII) COURSES - Computer Science & Engineering + Allied
  // -------------------------------------------------------------------------
  {
    id: 'course-p22cs701',
    course_code: 'P22CS701',
    course_name: 'Cloud Computing & Virtualization',
    institution: 'P.E.S. College of Engineering, Mandya',
    department: 'Computer Science and Engineering',
    department_id: 'dept-cse',
    semester: '7',
    credits: 4,
    teaching_hours: 45,
    cie_marks: 50,
    see_marks: 50,
    textbooks: [
      'Cloud Computing: Principles and Paradigms — Rajkumar Buyya, Christian Vecchiola, S. Thamarai Selvi, Wiley.',
      'Mastering Cloud Computing: Foundations and Applications Programming — Buyya, Vecchiola, Selvi, McGraw Hill.',
    ],
    reference_books: [
      'Designing Distributed Systems: Patterns and Paradigms for Scalable, Reliable Services — Brendan Burns, O\'Reilly.',
      'Cloud Computing Bible — Barrie Sosinsky, Wiley Publishing.',
    ],
    syllabus_filename: 'P22CS701_Cloud_Computing_Virtualization_Syllabus.pdf',
    syllabus_url: 'https://pesce.ac.in/syllabi/cse/p22cs701.pdf',
    syllabus_content: `Unit 1: Introduction to Cloud Computing, NIST Definition, Cloud Service Models (IaaS, PaaS, SaaS), Deployment Models (Public, Private, Hybrid, Community). Virtualization concepts, Hypervisors (Type 1 Bare-Metal and Type 2 Hosted), Hardware-assisted virtualization, CPU/Memory/IO virtualization, Live Virtual Machine Migration overheads.
Unit 2: Containerization & Cloud Native Orchestration: Docker architecture, Dockerfiles, Layer caching, Container Networking, Kubernetes Architecture (Control Plane, Worker Nodes, Kubelet, Etcd, Pods, ClusterIP/NodePort/LoadBalancer Services, Ingress, Deployments, Horizontal Pod Autoscaling).
Unit 3: Cloud Infrastructure & Serverless Engineering: Infrastructure as Code (Terraform, AWS CloudFormation), Multi-Region VPC Architecture, CIDR Subnetting, Security Groups, IAM Roles & Principle of Least Privilege, Serverless Computing (AWS Lambda, Google Cloud Functions), API Gateway routing.
Unit 4: Distributed Cloud Storage & Data Consistency: Object Storage (S3), Block Storage (EBS), Shared Distributed File Systems (EFS), CAP Theorem trade-offs, Eventual Consistency, Multi-Zone Replication, RPO/RTO Disaster Recovery strategies.
Unit 5: Cloud Security, Compliance & Observability: Cloud Security Alliance (CSA) Top Threats, Zero Trust Architecture, Cloud FinOps & Cost Optimization, Observability & Telemetry (Prometheus metrics, Grafana dashboards, OpenTelemetry distributed tracing), High Availability SLA calculations.`,
    textbook_filename: 'Buyya_Cloud_Computing_Principles_Paradigms.pdf',
    textbook_url: 'https://www.wiley.com/en-us/Cloud+Computing%3A+Principles+and+Paradigms-p-9780470887998',
    textbook_content: `Key Prescribed Reference Texts:
1. Rajkumar Buyya, Christian Vecchiola, S. Thamarai Selvi, "Cloud Computing: Principles and Paradigms", John Wiley & Sons, 2013.
- Chapter 3: Virtual Machine Technologies & Hypervisor Overhead
- Chapter 5: Resource Management and Scheduling in Clouds
- Chapter 9: Cloud Security, Privacy, and Trust Management
2. Brendan Burns, "Designing Distributed Systems: Patterns and Paradigms for Scalable, Reliable Services", O'Reilly Media, 2018.
- Single-Node Patterns: Sidecar, Ambassador, Adapter
- Multi-Node Serving Patterns: Replicated Load-Balanced Services, Sharded Services
- Batch Computational Patterns: Work Queue, Event-Driven Processing`,
  },
  {
    id: 'course-p22cs702',
    course_code: 'P22CS702',
    course_name: 'Big Data Analytics & Distributed Systems',
    institution: 'P.E.S. College of Engineering, Mandya',
    department: 'Computer Science and Engineering',
    department_id: 'dept-cse',
    semester: '7',
    credits: 4,
    teaching_hours: 45,
    cie_marks: 50,
    see_marks: 50,
    textbooks: [
      'Big Data: Principles and best practices of scalable realtime data systems — Nathan Marz, James Warren, Manning.',
      'Learning Spark: Lightning-Fast Data Analytics — Holden Karau, Andy Konwinski, Patrick Wendell, Matei Zaharia, O\'Reilly.',
    ],
    reference_books: [
      'Hadoop: The Definitive Guide — Tom White, 4th Edition, O\'Reilly.',
      'Designing Data-Intensive Applications — Martin Kleppmann, O\'Reilly.',
    ],
    syllabus_filename: 'P22CS702_Big_Data_Analytics_Syllabus.pdf',
    syllabus_content: `Unit 1: Big Data Fundamentals & Distributed Storage: V's of Big Data, HDFS Architecture, NameNode High Availability, DataNode Heartbeats, Block Replication, MapReduce computation model.
Unit 2: Apache Spark Ecosystem: Resilient Distributed Datasets (RDDs), Spark DataFrames and Spark SQL, Catalyst Optimizer, DAG execution engine, In-memory caching strategies.
Unit 3: Streaming Telemetry & Event Ingestion: Apache Kafka architecture (Topics, Partitions, Consumer Groups, Offsets), Exactly-once processing semantics, Spark Structured Streaming.
Unit 4: NoSQL Distributed Databases: Key-Value, Columnar (Cassandra), Document (MongoDB), Graph databases. CAP Theorem trade-offs, Tunable Consistency (Quorum Read/Write).
Unit 5: Big Data Governance & Machine Learning Pipelines: Feature Stores, Distributed ML with Spark MLlib, Data Lakes vs Lakehouses, Data Lineage & Schema Evolution.`,
    textbook_filename: 'Marz_Big_Data_Scalable_Realtime_Systems.pdf',
    textbook_content: `Key Prescribed Reference Texts:
1. Nathan Marz and James Warren, "Big Data: Principles and best practices of scalable realtime data systems", Manning Publications, 2015.
- Lambda Architecture: Batch Layer, Serving Layer, Speed Layer
- Immutable Data Storage & Recomputation
2. Martin Kleppmann, "Designing Data-Intensive Applications", O'Reilly Media, 2017.
- Reliable, Scalable, and Maintainable Systems
- Replication, Partitioning, Transactions, and Distributed Consensus`,
  },
  {
    id: 'course-p22cs703',
    course_code: 'P22CS703',
    course_name: 'Cryptography & Network Security',
    institution: 'P.E.S. College of Engineering, Mandya',
    department: 'Computer Science and Engineering',
    department_id: 'dept-cse',
    semester: '7',
    credits: 3,
    teaching_hours: 40,
    cie_marks: 50,
    see_marks: 50,
    textbooks: [
      'Cryptography and Network Security: Principles and Practice — William Stallings, 7th Edition, Pearson.',
    ],
    reference_books: [
      'Applied Cryptography: Protocols, Algorithms, and Source Code in C — Bruce Schneier, Wiley.',
      'Network Security Essentials: Applications and Standards — William Stallings.',
    ],
    syllabus_filename: 'P22CS703_Cryptography_Network_Security_Syllabus.pdf',
    syllabus_content: `Unit 1: Classical Ciphers, Symmetric Encryption, DES, Advanced Encryption Standard (AES), Galois/Counter Mode (GCM).
Unit 2: Asymmetric Cryptography: Number Theory, RSA, Diffie-Hellman Key Exchange, Elliptic Curve Cryptography (ECC).
Unit 3: Cryptographic Hash Functions & Integrity: SHA-256/SHA-3, HMAC, Digital Signatures, PKI & X.509 Certificates.
Unit 4: Transport Layer Security & Protocols: TLS 1.3 Handshake, IPsec (AH and ESP), VPN Tunneling, Kerberos Authentication.
Unit 5: Network Defense & System Security: Firewalls (Stateful & Next-Gen), Intrusion Detection/Prevention (IDS/IPS), Zero Trust, DDoS Mitigation.`,
    textbook_filename: 'Stallings_Cryptography_Network_Security_7thEd.pdf',
    textbook_content: `Key Prescribed Reference Texts:
1. William Stallings, "Cryptography and Network Security: Principles and Practice", 7th Edition, Pearson.
- Symmetric block ciphers and AES encryption standard
- Public-key cryptography, Diffie-Hellman, and RSA
- Digital signatures and authentication protocols`,
  },
  {
    id: 'course-p22ai701',
    course_code: 'P22AI701',
    course_name: 'Deep Learning & Neural Architectures',
    institution: 'P.E.S. College of Engineering, Mandya',
    department: 'Artificial Intelligence & Machine Learning',
    department_id: 'dept-aiml',
    semester: '7',
    credits: 4,
    teaching_hours: 45,
    cie_marks: 50,
    see_marks: 50,
    textbooks: [
      'Deep Learning — Ian Goodfellow, Yoshua Bengio, Aaron Courville, MIT Press.',
    ],
    reference_books: [
      'Hands-On Machine Learning with Scikit-Learn, Keras, and TensorFlow — Aurelien Geron, O\'Reilly.',
    ],
    syllabus_filename: 'P22AI701_Deep_Learning_Syllabus.pdf',
    syllabus_content: `Unit 1: Deep Feedforward Networks, Backpropagation, Gradient vanishing/exploding, Regularization (Dropout, Batch Normalization).
Unit 2: Convolutional Neural Networks (CNNs): Feature extraction, Convolutions, Pooling, ResNet, Inception, Transfer Learning.
Unit 3: Sequence Modeling: RNNs, LSTMs, GRUs, Bidirectional RNNs, Attention Mechanisms.
Unit 4: Transformer Models: Self-Attention, Multi-Head Attention, Positional Encoding, BERT and GPT architectures.
Unit 5: Generative Models & Deployment: GANs, Variational Autoencoders, Model Quantization, TensorRT edge deployment.`,
    textbook_filename: 'Goodfellow_Deep_Learning_MIT_Press.pdf',
    textbook_content: `Key Prescribed Reference Texts:
1. Ian Goodfellow, Yoshua Bengio, and Aaron Courville, "Deep Learning", MIT Press, 2016.
- Chapter 6: Deep Feedforward Networks
- Chapter 9: Convolutional Networks
- Chapter 10: Sequence Modeling: Recurrent and Recursive Nets`,
  },

  // -------------------------------------------------------------------------
  // COURSES ACROSS OTHER SEMESTERS (1 to 8)
  // -------------------------------------------------------------------------
  {
    id: 'course-p22ma101',
    course_code: 'P22MA101',
    course_name: 'Applied Engineering Mathematics I',
    institution: 'P.E.S. College of Engineering, Mandya',
    department: 'Computer Science and Engineering',
    department_id: 'dept-cse',
    semester: '1',
    credits: 4,
    teaching_hours: 45,
    cie_marks: 50,
    see_marks: 50,
    textbooks: ['Higher Engineering Mathematics — B. S. Grewal, 44th Edition.'],
    reference_books: ['Advanced Engineering Mathematics — Erwin Kreyszig.'],
    syllabus_content: `Unit 1: Differential Calculus, Polar coordinates, Curvature and Radius of curvature.
Unit 2: Linear Algebra, Rank of a matrix, Consistency of linear equations, Eigenvalues and Eigenvectors.
Unit 3: Vector Calculus, Gradient, Divergence, Curl and Vector integration.
Unit 4: Partial Differentiation, Total derivative, Jacobians, Taylor series in two variables.
Unit 5: First-order Ordinary Differential Equations, Exact equations, Orthogonal trajectories.`,
  },
  {
    id: 'course-p22cs201',
    course_code: 'P22CS201',
    course_name: 'Problem Solving & C Programming',
    institution: 'P.E.S. College of Engineering, Mandya',
    department: 'Computer Science and Engineering',
    department_id: 'dept-cse',
    semester: '2',
    credits: 4,
    teaching_hours: 45,
    cie_marks: 50,
    see_marks: 50,
    textbooks: ['The C Programming Language — Brian W. Kernighan, Dennis M. Ritchie, 2nd Edition.'],
    reference_books: ['Programming in ANSI C — E. Balagurusamy.'],
    syllabus_content: `Unit 1: Algorithms, Flowcharts, C fundamentals, Data types, Operators and Expressions.
Unit 2: Decision making, Branching, Looping, Iteration control structures.
Unit 3: Arrays, Strings, String handling library functions, Two-dimensional arrays.
Unit 4: Modular programming, User-defined functions, Recursion, Parameter passing mechanisms.
Unit 5: Pointers, Memory allocation, Structures, Unions, File handling in C.`,
  },
  {
    id: 'course-p22cs301',
    course_code: 'P22CS301',
    course_name: 'Data Structures & Applications',
    institution: 'P.E.S. College of Engineering, Mandya',
    department: 'Computer Science and Engineering',
    department_id: 'dept-cse',
    semester: '3',
    credits: 4,
    teaching_hours: 45,
    cie_marks: 50,
    see_marks: 50,
    textbooks: ['Data Structures Using C — Reema Thareja, 2nd Edition, Oxford.'],
    reference_books: ['Fundamentals of Data Structures in C — Horowitz, Sahni, Anderson-Freed.'],
    syllabus_content: `Unit 1: Linear Data Structures, Stacks, Queue variations (Circular, Priority, Double-ended).
Unit 2: Linked Lists, Singly, Doubly, and Circular Linked Lists, Polynomial representation.
Unit 3: Trees, Binary Trees, Binary Search Trees (BST), AVL Trees, Tree traversals.
Unit 4: Graphs, Representation (Adjacency Matrix/List), BFS, DFS, Minimum Spanning Trees (Prim, Kruskal).
Unit 5: Hashing, Collision resolution techniques, Hash tables, File organization.`,
  },
  {
    id: 'course-p22cs401',
    course_code: 'P22CS401',
    course_name: 'Design & Analysis of Algorithms',
    institution: 'P.E.S. College of Engineering, Mandya',
    department: 'Computer Science and Engineering',
    department_id: 'dept-cse',
    semester: '4',
    credits: 4,
    teaching_hours: 45,
    cie_marks: 50,
    see_marks: 50,
    textbooks: ['Introduction to Algorithms — Cormen, Leiserson, Rivest, Stein (CLRS), 3rd Edition.'],
    reference_books: ['Fundamentals of Computer Algorithms — Ellis Horowitz, Sartaj Sahni.'],
    syllabus_content: `Unit 1: Asymptotic notations, Recurrence relations, Divide and Conquer (MergeSort, QuickSort).
Unit 2: Greedy Strategy: Fractional Knapsack, Huffman coding, Dijkstra single-source shortest path.
Unit 3: Dynamic Programming: 0/1 Knapsack, Floyd-Warshall, Matrix Chain Multiplication, Longest Common Subsequence.
Unit 4: Backtracking and Branch & Bound: N-Queens problem, Subset sum, Traveling Salesperson Problem.
Unit 5: NP-Completeness: P, NP, NP-Hard, NP-Complete classes, Reductions.`,
  },
  {
    id: 'course-p22cs601',
    course_code: 'P22CS601',
    course_name: 'Compiler Design & Automata Theory',
    institution: 'P.E.S. College of Engineering, Mandya',
    department: 'Computer Science and Engineering',
    department_id: 'dept-cse',
    semester: '6',
    credits: 4,
    teaching_hours: 45,
    cie_marks: 50,
    see_marks: 50,
    textbooks: ['Compilers: Principles, Techniques, and Tools — Aho, Lam, Sethi, Ullman (Dragon Book), 2nd Edition.'],
    reference_books: ['Engineering a Compiler — Keith Cooper and Linda Torczon.'],
    syllabus_content: `Unit 1: Phases of a Compiler, Lexical Analysis, Regular expressions, Lex/Flex tools.
Unit 2: Syntax Analysis, Context-Free Grammars, LL(1) Parsing, LR Parsers (SLR, CLR, LALR).
Unit 3: Syntax-Directed Translation, Intermediate Code Generation, Three-address code, Quadruples/Triples.
Unit 4: Code Optimization, Basic Blocks, Flow graphs, Loop optimization, Data-flow analysis.
Unit 5: Target Code Generation, Register allocation, Instruction selection, Machine architectures.`,
  },
  {
    id: 'course-p22cs801',
    course_code: 'P22CS801',
    course_name: 'Distributed Storage & Capstone Project',
    institution: 'P.E.S. College of Engineering, Mandya',
    department: 'Computer Science and Engineering',
    department_id: 'dept-cse',
    semester: '8',
    credits: 6,
    teaching_hours: 30,
    cie_marks: 50,
    see_marks: 50,
    textbooks: ['Information Storage and Management — EMC Education Services, 2nd Edition, Wiley.'],
    reference_books: ['Storage Area Network Essentials — Richard Barker.'],
    syllabus_content: `Unit 1: Storage Architectures, Direct Attached Storage (DAS), Storage Area Networks (SAN), Network Attached Storage (NAS).
Unit 2: Fiber Channel Architecture, iSCSI, RAID levels (RAID 0, 1, 5, 6, 10), Storage Virtualization.
Unit 3: Business Continuity, Disaster Recovery, Backup topologies, Local and Remote replication.
Unit 4: Capstone Engineering Implementation: End-to-end industry solution development, system architecture verification.
Unit 5: Capstone Verification: Telemetry integration, code quality audit, performance benchmarking, defense review.`,
  },
];

export const COURSE_OUTCOMES: CourseOutcome[] = [
  {
    id: 'CO1',
    course_id: 'course-p22cs501',
    co_code: 'CO1',
    description: 'Show the given project in various phases of a lifecycle.',
    bloom_level: 'Understand',
    level_indicator: 'L2',
  },
  {
    id: 'CO2',
    course_id: 'course-p22cs501',
    co_code: 'CO2',
    description: 'Build appropriate process model depending on the user requirements.',
    bloom_level: 'Apply',
    level_indicator: 'L3',
  },
  {
    id: 'CO3',
    course_id: 'course-p22cs501',
    co_code: 'CO3',
    description: 'Make use of various life cycle activities like Analysis, Design, Implementation, Testing and Maintenance.',
    bloom_level: 'Apply',
    level_indicator: 'L3',
  },
  {
    id: 'CO4',
    course_id: 'course-p22cs501',
    co_code: 'CO4',
    description: 'Analyze Software project management conflict.',
    bloom_level: 'Analyze',
    level_indicator: 'L4',
  },
  {
    id: 'CO5',
    course_id: 'course-p22cs501',
    co_code: 'CO5',
    description: 'Apply the knowledge, techniques, and skills to solve various Earned Value Management techniques.',
    bloom_level: 'Apply',
    level_indicator: 'L3',
  },
];

export const SYLLABUS_UNITS: SyllabusUnit[] = [
  {
    id: 'unit-1',
    course_id: 'course-p22cs501',
    unit_number: 1,
    title: 'Overview & Software Processes',
    hours: 8,
    topics: [
      {
        id: 'u1-t1',
        unit_id: 'unit-1',
        topic_name: 'Introduction to Software Engineering',
        subtopics: ['Nature of software', 'Software engineering principles', 'Software costs and dependability'],
        description: 'Foundations of engineering principles applied to computer software development.',
      },
      {
        id: 'u1-t2',
        unit_id: 'unit-1',
        topic_name: 'Professional Software Development',
        subtopics: ['Professional responsibilities', 'Legal and ethical obligations', 'Sociotechnical systems'],
        description: 'Professional practices, responsibilities, and system-level context of software projects.',
      },
      {
        id: 'u1-t3',
        unit_id: 'unit-1',
        topic_name: 'Software Process Models',
        subtopics: ['Waterfall model', 'Incremental development', 'Integration and configuration', 'Prototyping'],
        description: 'Abstract representations of software processes and lifecycle models.',
      },
      {
        id: 'u1-t4',
        unit_id: 'unit-1',
        topic_name: 'Process Activities',
        subtopics: ['Software specification', 'Software design and implementation', 'Software validation', 'Software evolution'],
        description: 'Core four fundamental activities common to all software engineering processes.',
      },
      {
        id: 'u1-t5',
        unit_id: 'unit-1',
        topic_name: 'Coping with Change',
        subtopics: ['System prototyping', 'Incremental delivery', 'Change avoidance and tolerance'],
        description: 'Techniques for managing requirements volatility and emerging user demands.',
      },
      {
        id: 'u1-t6',
        unit_id: 'unit-1',
        topic_name: 'The Rational Unified Process',
        subtopics: ['Phases of RUP', 'Inception, Elaboration, Construction, Transition', 'Good practice workflows'],
        description: 'Modern generic process model based on UML and iterative architecture-centric engineering.',
      },
    ],
    self_study_topics: ['Software Engineering Ethics'],
    course_outcomes: ['CO1', 'CO3'],
  },
  {
    id: 'unit-2',
    course_id: 'course-p22cs501',
    unit_number: 2,
    title: 'Agile and Lean Software Development',
    hours: 8,
    topics: [
      {
        id: 'u2-t1',
        unit_id: 'unit-2',
        topic_name: 'Agile Methods',
        subtopics: ['Agile manifesto', 'Principles of agile methods', 'User stories and rapid feedback'],
        description: 'Iterative, incremental development prioritizing working software and collaboration.',
      },
      {
        id: 'u2-t2',
        unit_id: 'unit-2',
        topic_name: 'Plan-Driven and Agile Development',
        subtopics: ['Comparing plan-driven and agile', 'Balancing formality and agility', 'Context-driven selection'],
        description: 'Decision criteria for choosing between strict specification and agile adaptation.',
      },
      {
        id: 'u2-t3',
        unit_id: 'unit-2',
        topic_name: 'Extreme Programming',
        subtopics: ['Pair programming', 'Collective ownership', 'Refactoring', 'Continuous integration'],
        description: 'Influential agile approach pushing recognized good practices to extreme levels.',
      },
      {
        id: 'u2-t4',
        unit_id: 'unit-2',
        topic_name: 'Agile Project Management',
        subtopics: ['Scrum framework', 'Sprint planning', 'Scrum master & product owner roles', 'Daily standup & retrospectives'],
        description: 'Empirical management framework for iterative software development delivery.',
      },
      {
        id: 'u2-t5',
        unit_id: 'unit-2',
        topic_name: 'Scaling Agile Methods',
        subtopics: ['Large system agile', 'Agile across distributed teams', 'Legacy system integration'],
        description: 'Adapting lightweight agile practices to multi-team, enterprise-scale environments.',
      },
      {
        id: 'u2-t6',
        unit_id: 'unit-2',
        topic_name: 'Lean Software Development',
        subtopics: [
          'Eliminating the waste',
          'Fast delivery',
          'Amplify learning',
          'Builds quality',
          'Respect teamwork',
          'Delay the commitment',
          'Optimizing the whole system',
          'Difference between Lean Software Development Model and Agile Development Model',
        ],
        description: 'Principles derived from Toyota Production System focused on value stream and waste elimination.',
      },
    ],
    self_study_topics: ['EVO function specification using planguage'],
    course_outcomes: ['CO2'],
  },
  {
    id: 'unit-3',
    course_id: 'course-p22cs501',
    unit_number: 3,
    title: 'Design, Implementation and Software Testing',
    hours: 8,
    topics: [
      {
        id: 'u3-t1',
        unit_id: 'unit-3',
        topic_name: 'Object-Oriented Design Using UML',
        subtopics: ['System context and interaction', 'Architectural design', 'Object identification', 'Design models', 'Interface specification'],
        description: 'Designing modular object-oriented software architectures using standard UML notation.',
      },
      {
        id: 'u3-t2',
        unit_id: 'unit-3',
        topic_name: 'Design Patterns',
        subtopics: ['Pattern concept', 'Observer pattern', 'Facade pattern', 'Factory pattern', 'Reusability'],
        description: 'Abstractable solutions to commonly occurring software design problems.',
      },
      {
        id: 'u3-t3',
        unit_id: 'unit-3',
        topic_name: 'Implementation Issues',
        subtopics: ['Reuse', 'Configuration management', 'Host-target development'],
        description: 'Practical challenges faced when translating architectural designs into executable code.',
      },
      {
        id: 'u3-t4',
        unit_id: 'unit-3',
        topic_name: 'Open Source Development',
        subtopics: ['Open source licensing (GPL, MIT, Apache)', 'Open source business models', 'Community collaboration'],
        description: 'Cooperative development paradigms and licensing implications in modern engineering.',
      },
      {
        id: 'u3-t5',
        unit_id: 'unit-3',
        topic_name: 'Development Testing',
        subtopics: ['Unit testing', 'Component testing', 'System testing', 'Automated test execution'],
        description: 'Defect discovery during development through comprehensive hierarchical testing.',
      },
      {
        id: 'u3-t6',
        unit_id: 'unit-3',
        topic_name: 'Test-Driven Development (TDD)',
        subtopics: ['Red-Green-Refactor cycle', 'Benefits of TDD', 'Regression test suite buildout'],
        description: 'Interleaving test writing and implementation to ensure verifiable requirements.',
      },
      {
        id: 'u3-t7',
        unit_id: 'unit-3',
        topic_name: 'Release Testing and User Testing',
        subtopics: ['Performance testing', 'Stress testing', 'Alpha and beta testing', 'Acceptance testing'],
        description: 'Evaluating system behavior before production deployment and validating user satisfaction.',
      },
    ],
    self_study_topics: ['Control styles in design'],
    course_outcomes: ['CO3'],
  },
  {
    id: 'unit-4',
    course_id: 'course-p22cs501',
    unit_number: 4,
    title: 'Software Project & Configuration Management',
    hours: 8,
    topics: [
      {
        id: 'u4-t1',
        unit_id: 'unit-4',
        topic_name: 'Conflict Management',
        subtopics: ['Sources of team conflict', 'Conflict resolution styles', 'Collaborating vs compromising', 'Managing interpersonal tension'],
        description: 'Strategies for diagnosing and resolving interpersonal and technical disputes in engineering teams.',
      },
      {
        id: 'u4-t2',
        unit_id: 'unit-4',
        topic_name: 'Risk Management',
        subtopics: ['Risk identification', 'Risk analysis (probability & impact)', 'Risk planning (avoidance, minimization)', 'Risk monitoring'],
        description: 'Anticipating potential project vulnerabilities and implementing proactive containment strategies.',
      },
      {
        id: 'u4-t3',
        unit_id: 'unit-4',
        topic_name: 'Requirement Management',
        subtopics: ['Requirements traceability', 'Change impact analysis', 'Scope creep prevention'],
        description: 'Managing evolving requirements systematically throughout the software lifecycle.',
      },
      {
        id: 'u4-t4',
        unit_id: 'unit-4',
        topic_name: 'Managing People and Teamwork',
        subtopics: ['Motivation', 'Team composition', 'Cohesion and group communications'],
        description: 'Human aspects of software engineering and fostering effective collaborative dynamics.',
      },
      {
        id: 'u4-t5',
        unit_id: 'unit-4',
        topic_name: 'Configuration Management: Change & Version Management',
        subtopics: ['Change management process', 'Change control boards (CCB)', 'Version control systems', 'Branching & merging'],
        description: 'Controlling changes to software work products and managing concurrent versions.',
      },
      {
        id: 'u4-t6',
        unit_id: 'unit-4',
        topic_name: 'System Building and Release Management',
        subtopics: ['Build automation', 'Continuous delivery', 'Release packaging', 'Deployment strategies'],
        description: 'Compiling components into executable systems and releasing software to customers reliably.',
      },
    ],
    self_study_topics: ['Software measurements and Metrics'],
    course_outcomes: ['CO4'],
  },
  {
    id: 'unit-5',
    course_id: 'course-p22cs501',
    unit_number: 5,
    title: 'Earned Value Management (EVM)',
    hours: 8,
    topics: [
      {
        id: 'u5-t1',
        unit_id: 'unit-5',
        topic_name: 'Benefits of EVM',
        subtopics: ['Objective project measurement', 'Early warning signals', 'Integrating scope, cost, and schedule'],
        description: 'Understanding how EVM establishes an objective basis for project progress and forecasting.',
      },
      {
        id: 'u5-t2',
        unit_id: 'unit-5',
        topic_name: 'Core Metrics: Planned Value (PV), Actual Costs (AC), Earned Value (EV)',
        subtopics: ['Defining baseline budget (PV)', 'Recording incurred expenditures (AC)', 'Quantifying completed work (EV)'],
        description: 'The three fundamental pillars of earned value measurement and accounting.',
      },
      {
        id: 'u5-t3',
        unit_id: 'unit-5',
        topic_name: 'Variance Analysis',
        subtopics: ['Cost Variance (CV = EV - AC)', 'Schedule Variance (SV = EV - PV)', 'Variance thresholds'],
        description: 'Calculating deviations from planned budgets and projected timeframes.',
      },
      {
        id: 'u5-t4',
        unit_id: 'unit-5',
        topic_name: 'Performance Indices',
        subtopics: ['Cost Performance Index (CPI = EV / AC)', 'Schedule Performance Index (SPI = EV / PV)', 'Estimate at Completion (EAC)'],
        description: 'Efficiency ratios used to assess productivity and forecast final project outcomes.',
      },
      {
        id: 'u5-t5',
        unit_id: 'unit-5',
        topic_name: 'Fundamentals & Implementation of EVM',
        subtopics: [
          'Organization and Scope of Project',
          'Planning, Scheduling and Budgeting',
          'Accounting for Actual Costs',
          'Analyzing and Reporting on Project Performance',
          'Reviews and Data Maintenance',
          'Finding the Best EVM Solution for Your Projects',
        ],
        description: 'Structured organizational adoption of earned value management in engineering workflows.',
      },
    ],
    self_study_topics: ['Different Earned Value formulas'],
    course_outcomes: ['CO5'],
  },
];

// Helper to generate standard units for newly added subjects if none exist
export function generateDefaultUnitsForCourse(course: Course): SyllabusUnit[] {
  // If syllabus document content is provided, attempt smart extraction
  if (course.syllabus_content && course.syllabus_content.trim().length > 30) {
    const lines = course.syllabus_content.split('\n').map((l) => l.trim()).filter(Boolean);
    const unitMatches: { title: string; text: string }[] = [];
    let currentTitle = '';
    let currentText = '';

    for (const line of lines) {
      const match = line.match(/^(?:Unit|Module)\s*([0-9IVX]+)[\s:\-–—]+(.*)/i);
      if (match) {
        if (currentTitle) {
          unitMatches.push({ title: currentTitle, text: currentText.trim() });
        }
        currentTitle = match[2]?.trim() || `Unit ${match[1]}`;
        currentText = '';
      } else if (currentTitle) {
        currentText += ' ' + line;
      }
    }
    if (currentTitle) {
      unitMatches.push({ title: currentTitle, text: currentText.trim() });
    }

    if (unitMatches.length >= 2) {
      return unitMatches.map((u, idx) => {
        const uNum = idx + 1;
        const topicSegments = u.text
          .split(/[,.;]/)
          .map((s) => s.trim())
          .filter((s) => s.length > 3 && !s.toLowerCase().startsWith('hours'));
        const topics = (topicSegments.length > 0 ? topicSegments.slice(0, 3) : [u.title]).map(
          (tName, tIdx) => ({
            id: `t-${course.id}-${uNum}-${tIdx + 1}`,
            unit_id: `unit-${course.id}-${uNum}`,
            topic_name: tName.length > 60 ? tName.substring(0, 57) + '...' : tName,
            subtopics: ['Syllabus Grounding', 'Prescribed Textbook Reference'],
            description: `Extracted from uploaded syllabus document for ${course.course_name}: ${u.title}`,
          })
        );

        return {
          id: `unit-${course.id}-${uNum}`,
          course_id: course.id,
          unit_number: uNum,
          title: u.title.length > 60 ? u.title.substring(0, 57) + '...' : u.title,
          hours: Math.round((course.teaching_hours || 40) / unitMatches.length),
          topics,
          self_study_topics: ['Independent problem analysis and research application'],
          course_outcomes: [`CO${Math.min(uNum, 5)}`],
        };
      });
    }
  }

  return [
    {
      id: `unit-${course.id}-1`,
      course_id: course.id,
      unit_number: 1,
      title: 'Foundations & Architectural Principles',
      hours: 8,
      topics: [
        {
          id: `t-${course.id}-1-1`,
          unit_id: `unit-${course.id}-1`,
          topic_name: `Core Principles of ${course.course_name}`,
          subtopics: ['Theoretical definitions', 'Industry standards', 'System boundaries'],
          description: `Fundamental grounding and core concepts of ${course.course_name}.`,
        },
        {
          id: `t-${course.id}-1-2`,
          unit_id: `unit-${course.id}-1`,
          topic_name: 'System Analysis & Mathematical Modeling',
          subtopics: ['Mathematical formulation', 'State modeling', 'Constraints analysis'],
          description: 'Analyzing performance parameters and mathematical models.',
        },
      ],
      self_study_topics: ['Emerging trends and research paradigms'],
      course_outcomes: ['CO1'],
    },
    {
      id: `unit-${course.id}-2`,
      course_id: course.id,
      unit_number: 2,
      title: 'Design Methodologies & Algorithmic Design',
      hours: 8,
      topics: [
        {
          id: `t-${course.id}-2-1`,
          unit_id: `unit-${course.id}-2`,
          topic_name: 'Structured Design & Optimization',
          subtopics: ['Component architecture', 'Trade-off analysis', 'Synthesis'],
          description: 'Practical design synthesis and optimization under real-world constraints.',
        },
      ],
      self_study_topics: ['Modern toolchains and automation'],
      course_outcomes: ['CO2'],
    },
    {
      id: `unit-${course.id}-3`,
      course_id: course.id,
      unit_number: 3,
      title: 'Implementation & Verification Frameworks',
      hours: 8,
      topics: [
        {
          id: `t-${course.id}-3-1`,
          unit_id: `unit-${course.id}-3`,
          topic_name: 'Verification, Testing & Diagnostics',
          subtopics: ['Verification criteria', 'Simulation', 'Edge cases'],
          description: 'Verification strategies, boundary diagnostics, and test case creation.',
        },
      ],
      self_study_topics: ['Benchmarking and quality metrics'],
      course_outcomes: ['CO3'],
    },
    {
      id: `unit-${course.id}-4`,
      course_id: course.id,
      unit_number: 4,
      title: 'Integration, Reliability & Security',
      hours: 8,
      topics: [
        {
          id: `t-${course.id}-4-1`,
          unit_id: `unit-${course.id}-4`,
          topic_name: 'System Integration & Fault Tolerance',
          subtopics: ['Fault tolerance', 'Fail-safe design', 'Risk mitigation'],
          description: 'Integrating subsystems and evaluating operational risks.',
        },
      ],
      self_study_topics: ['Failure mode and effects analysis (FMEA)'],
      course_outcomes: ['CO4'],
    },
    {
      id: `unit-${course.id}-5`,
      course_id: course.id,
      unit_number: 5,
      title: 'Performance Evaluation & Economic Management',
      hours: 8,
      topics: [
        {
          id: `t-${course.id}-5-1`,
          unit_id: `unit-${course.id}-5`,
          topic_name: 'Economic Metrics, EVM & Feasibility',
          subtopics: ['Cost-benefit analysis', 'Variance evaluation', 'Forecasting'],
          description: 'Evaluating project outcomes, budget tracking, and performance indices.',
        },
      ],
      self_study_topics: ['Regulatory standards and ethical compliance'],
      course_outcomes: ['CO5'],
    },
  ];
}

export function generateDefaultOutcomesForCourse(course: Course): CourseOutcome[] {
  return [
    {
      id: `co-${course.id}-1`,
      course_id: course.id,
      co_code: 'CO1',
      description: `Understand the fundamental principles, theory, and architecture of ${course.course_name}.`,
      bloom_level: 'Understand',
      level_indicator: 'L2',
    },
    {
      id: `co-${course.id}-2`,
      course_id: course.id,
      co_code: 'CO2',
      description: `Apply engineering models, algorithms, and methodologies to satisfy user requirements in ${course.course_name}.`,
      bloom_level: 'Apply',
      level_indicator: 'L3',
    },
    {
      id: `co-${course.id}-3`,
      course_id: course.id,
      co_code: 'CO3',
      description: `Analyze, design, and verify sub-systems using domain techniques and testing tools.`,
      bloom_level: 'Analyze',
      level_indicator: 'L4',
    },
    {
      id: `co-${course.id}-4`,
      course_id: course.id,
      co_code: 'CO4',
      description: `Evaluate operational trade-offs, risks, and failure scenarios in complex engineering situations.`,
      bloom_level: 'Analyze',
      level_indicator: 'L4',
    },
    {
      id: `co-${course.id}-5`,
      course_id: course.id,
      co_code: 'CO5',
      description: `Formulate practical management interventions, economic appraisals, and performance indices.`,
      bloom_level: 'Apply',
      level_indicator: 'L3',
    },
  ];
}
