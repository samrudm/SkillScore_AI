import React, { useState, useEffect } from 'react';
import { NetworkTopologyWorkspaceData } from '../../types/workspace';
import {
  Network,
  Sliders,
  Send,
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Server,
  Laptop,
  Wifi,
  Radio,
  Share2,
} from 'lucide-react';

interface NetworkTopologyWorkspaceProps {
  initialData?: NetworkTopologyWorkspaceData;
  onChange: (data: NetworkTopologyWorkspaceData) => void;
  onAction: (actionType: string, actionData?: any) => void;
  isReadOnly?: boolean;
}

export const NetworkTopologyWorkspace: React.FC<NetworkTopologyWorkspaceProps> = ({
  initialData,
  onChange,
  onAction,
  isReadOnly = false,
}) => {
  // CIDR slider state
  const [prefixLength, setPrefixLength] = useState<number>(initialData?.subnetMaskPrefix || 26);
  // Firewall ACL rule toggles
  const [aclBlockExamDb, setAclBlockExamDb] = useState<boolean>(true);
  const [aclAllowInternet, setAclAllowInternet] = useState<boolean>(true);

  // Ping simulation state
  const [isPinging, setIsPinging] = useState<boolean>(false);
  const [pingResult, setPingResult] = useState<{
    source: string;
    target: string;
    status: 'SUCCESS' | 'DROPPED';
    latencyMs: number;
    log: string;
  } | null>(null);

  const [engineeringRationale, setEngineeringRationale] = useState<string>(
    initialData?.trafficEngineeringJustification ||
      'Segmented campus into 802.1Q isolated VLANs with VLSM subnetting. Extended stateless ACL on Core Router drops student subnet traffic to confidential exam database (port 5432) while allowing outbound web access.'
  );

  // Subnet calculations
  const calculateSubnetInfo = (cidr: number) => {
    const totalHosts = Math.pow(2, 32 - cidr);
    const usableHosts = Math.max(0, totalHosts - 2);
    const masks: Record<number, string> = {
      24: '255.255.255.0',
      25: '255.255.255.128',
      26: '255.255.255.192',
      27: '255.255.255.224',
      28: '255.255.255.240',
      29: '255.255.255.248',
      30: '255.255.255.252',
    };
    return {
      mask: masks[cidr] || '255.255.255.0',
      networkAddr: '10.50.10.0',
      broadcastAddr: `10.50.10.${totalHosts - 1}`,
      totalHosts,
      usableHosts,
    };
  };

  const subnetInfo = calculateSubnetInfo(prefixLength);

  useEffect(() => {
    const payload: NetworkTopologyWorkspaceData = {
      subnetMaskPrefix: prefixLength,
      baseNetwork: '10.50.0.0/16',
      calculatedSubnet: subnetInfo,
      vlans: [
        { id: 10, name: 'Admin Exam Server', subnet: '10.50.10.0/26', allowedAcl: 'Faculty Only' },
        { id: 20, name: 'Faculty Staff', subnet: '10.50.20.0/24', allowedAcl: 'Full Campus' },
        { id: 40, name: 'Student Computer Lab', subnet: '10.50.40.0/23', allowedAcl: 'Internet Only' },
      ],
      firewallRules: [
        {
          id: 'acl-101',
          priority: 10,
          source: '10.50.40.0/23',
          destination: '10.50.10.5',
          port: '5432 (Postgres)',
          action: aclBlockExamDb ? 'DENY' : 'ALLOW',
          hits: aclBlockExamDb ? 142 : 0,
        },
        {
          id: 'acl-102',
          priority: 20,
          source: '10.50.40.0/23',
          destination: '0.0.0.0/0',
          port: '80/443 (Web)',
          action: aclAllowInternet ? 'ALLOW' : 'DENY',
          hits: 3820,
        },
      ],
      pingSimulationResults: pingResult ? [{
        from: pingResult.source,
        to: pingResult.target,
        success: pingResult.status === 'SUCCESS',
        latencyMs: pingResult.latencyMs,
        droppedAt: pingResult.status === 'DROPPED' ? 'Core Router ACL' : undefined,
        traceHops: ['10.50.40.1 (Default Gateway)', '10.50.0.1 (Core Switch)', pingResult.target],
      }] : [],
      trafficEngineeringJustification: engineeringRationale,
    };
    onChange(payload);
  }, [prefixLength, aclBlockExamDb, aclAllowInternet, pingResult, engineeringRationale]);

  const handleRunPing = (source: 'Student' | 'Faculty', target: 'ExamDB' | 'Internet') => {
    setIsPinging(true);
    setPingResult(null);

    const isStudentToExam = source === 'Student' && target === 'ExamDB';
    const isDropped = isStudentToExam && aclBlockExamDb;

    setTimeout(() => {
      setIsPinging(false);
      setPingResult({
        source: source === 'Student' ? '10.50.40.15 (Student PC)' : '10.50.20.12 (Faculty PC)',
        target: target === 'ExamDB' ? '10.50.10.5:5432 (Exam DB)' : '8.8.8.8 (Internet Gateway)',
        status: isDropped ? 'DROPPED' : 'SUCCESS',
        latencyMs: isDropped ? 0 : source === 'Student' ? 4.2 : 2.1,
        log: isDropped
          ? 'Packet DROPPED at Core Router (VLAN 40 -> VLAN 10 blocked by ACL #101: Security Policy Enforced).'
          : `ICMP Echo Reply received from ${target === 'ExamDB' ? '10.50.10.5' : '8.8.8.8'}: bytes=64 time=${source === 'Student' ? '4.2ms' : '2.1ms'} TTL=62`,
      });
      onAction('execute_network_ping', { source, target, dropped: isDropped });
    }, 700);
  };

  return (
    <div className="space-y-6">
      {/* Console Header */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-lg border border-slate-800">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-5 mb-5">
          <div>
            <div className="flex items-center space-x-2 text-cyan-400 text-xs font-bold uppercase tracking-wider mb-1">
              <Network className="w-4 h-4" />
              <span>Computer Networks & Protocols • Virtual Infrastructure Lab</span>
            </div>
            <h2 className="text-xl font-bold text-white">
              PESCE Campus Network: Multi-VLAN Subnetting, CIDR & Firewall ACL Simulation
            </h2>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl">
              Eliminate broadcast storms and secure examination databases using Variable Length Subnet Masking (VLSM)
              and stateless Router-on-a-Stick Access Control Lists.
            </p>
          </div>

          <button
            onClick={() => {
              setPrefixLength(26);
              setAclBlockExamDb(true);
              setAclAllowInternet(true);
              setPingResult(null);
              onAction('reset_network_workspace');
            }}
            disabled={isReadOnly}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium flex items-center space-x-1.5 transition-colors border border-slate-700 self-start"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Lab</span>
          </button>
        </div>

        {/* CIDR Subnetting Interactive Slider */}
        <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700/80">
          <div className="flex items-center justify-between mb-2">
            <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              VLSM Subnet Mask Allocation (Base Block: 10.50.10.0)
            </label>
            <span className="text-cyan-400 font-mono font-bold text-sm">/{prefixLength}</span>
          </div>
          <input
            type="range"
            min="24"
            max="30"
            step="1"
            value={prefixLength}
            onChange={(e) => {
              setPrefixLength(Number(e.target.value));
              onAction('adjust_subnet_cidr', { prefix: Number(e.target.value) });
            }}
            disabled={isReadOnly}
            className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-400"
          />
          <div className="flex justify-between text-[10px] text-slate-500 mt-1 font-mono">
            <span>/24 (254 hosts)</span>
            <span>/26 (62 hosts)</span>
            <span>/28 (14 hosts)</span>
            <span>/30 (2 point-to-point hosts)</span>
          </div>

          {/* Computed Subnet Parameters */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 pt-3 border-t border-slate-700 text-xs font-mono">
            <div>
              <span className="text-slate-400 text-[10px] block">Subnet Mask:</span>
              <span className="text-white font-bold">{subnetInfo.mask}</span>
            </div>
            <div>
              <span className="text-slate-400 text-[10px] block">Usable Host Range:</span>
              <span className="text-emerald-400 font-bold">10.50.10.1 - 10.50.10.{subnetInfo.usableHosts}</span>
            </div>
            <div>
              <span className="text-slate-400 text-[10px] block">Broadcast Address:</span>
              <span className="text-amber-400 font-bold">{subnetInfo.broadcastAddr}</span>
            </div>
            <div>
              <span className="text-slate-400 text-[10px] block">Capacity:</span>
              <span className="text-cyan-300 font-bold">{subnetInfo.usableHosts} Usable IPs</span>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Network Diagram & Node Traversal */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-2">
            <Share2 className="w-4 h-4 text-blue-600" />
            <span>Interactive Campus Network Topology</span>
          </h3>
          <span className="text-[11px] text-slate-500 font-mono">802.1Q Trunk Active</span>
        </div>

        {/* Visual Topology Nodes */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 text-center text-xs">
          {/* Node 1: Student PC */}
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl flex flex-col items-center">
            <Laptop className="w-8 h-8 text-blue-600 mb-1" />
            <div className="font-bold text-slate-800">Student Lab PC</div>
            <div className="text-[10px] font-mono text-blue-700">VLAN 40 (10.50.40.15)</div>
          </div>

          {/* Node 2: Switch */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex flex-col items-center">
            <Share2 className="w-8 h-8 text-slate-600 mb-1" />
            <div className="font-bold text-slate-800">Campus Switch</div>
            <div className="text-[10px] font-mono text-slate-500">Trunk Port Fa0/24</div>
          </div>

          {/* Node 3: Core Router (Firewall) */}
          <div className={`p-3 border rounded-xl flex flex-col items-center transition-all ${
            aclBlockExamDb ? 'bg-emerald-50 border-emerald-300' : 'bg-rose-50 border-rose-300'
          }`}>
            <ShieldCheck className={`w-8 h-8 mb-1 ${aclBlockExamDb ? 'text-emerald-600' : 'text-rose-600'}`} />
            <div className="font-bold text-slate-800">Core Router & ACL</div>
            <div className="text-[10px] font-mono text-slate-600">Sub-interfaces .10, .20, .40</div>
          </div>

          {/* Node 4: Faculty PC */}
          <div className="p-3 bg-purple-50 border border-purple-200 rounded-xl flex flex-col items-center">
            <Laptop className="w-8 h-8 text-purple-600 mb-1" />
            <div className="font-bold text-slate-800">Faculty Staff PC</div>
            <div className="text-[10px] font-mono text-purple-700">VLAN 20 (10.50.20.12)</div>
          </div>

          {/* Node 5: Confidential Exam Server */}
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex flex-col items-center">
            <Server className="w-8 h-8 text-amber-600 mb-1" />
            <div className="font-bold text-slate-800">Exam Grading DB</div>
            <div className="text-[10px] font-mono text-amber-700">VLAN 10 (10.50.10.5:5432)</div>
          </div>
        </div>

        {/* Live Packet Simulation Buttons */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            onClick={() => handleRunPing('Student', 'ExamDB')}
            disabled={isReadOnly || isPinging}
            className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center space-x-1.5 shadow"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Test Ping: Student PC → Exam DB</span>
          </button>

          <button
            onClick={() => handleRunPing('Faculty', 'ExamDB')}
            disabled={isReadOnly || isPinging}
            className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center space-x-1.5 shadow"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Test Ping: Faculty PC → Exam DB</span>
          </button>

          <button
            onClick={() => handleRunPing('Student', 'Internet')}
            disabled={isReadOnly || isPinging}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold flex items-center space-x-1.5 shadow"
          >
            <Wifi className="w-3.5 h-3.5" />
            <span>Test Ping: Student PC → Internet Gateway</span>
          </button>
        </div>

        {/* Live Ping Terminal Result */}
        {pingResult && (
          <div className={`p-4 rounded-xl border text-xs font-mono transition-all ${
            pingResult.status === 'SUCCESS'
              ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
              : 'bg-rose-950 text-rose-300 border-rose-800'
          }`}>
            <div className="flex items-center space-x-2 font-bold mb-1">
              {pingResult.status === 'SUCCESS' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              ) : (
                <XCircle className="w-4 h-4 text-rose-400" />
              )}
              <span>SIMULATION PACKET {pingResult.status}: {pingResult.source} → {pingResult.target}</span>
            </div>
            <div>{pingResult.log}</div>
          </div>
        )}
      </div>

      {/* Stateless Firewall Access Control List (ACL) Rules */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm space-y-4">
        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-2">
          <ShieldAlert className="w-4 h-4 text-rose-600" />
          <span>Core Router Stateless Access Control Lists (ACL 101)</span>
        </h3>

        <div className="space-y-3">
          {/* Rule 1 */}
          <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="space-y-1 font-mono">
              <div className="font-bold text-slate-800">
                Rule 10: access-list 101 {aclBlockExamDb ? 'deny' : 'permit'} tcp 10.50.40.0 0.0.1.255 host 10.50.10.5 eq 5432
              </div>
              <div className="text-[11px] text-slate-500 font-sans">
                Blocks student lab subnet from accessing confidential PostgreSQL examination database.
              </div>
            </div>

            <button
              onClick={() => {
                setAclBlockExamDb(!aclBlockExamDb);
                onAction('toggle_acl_exam_rule', { enabled: !aclBlockExamDb });
              }}
              disabled={isReadOnly}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 ${
                aclBlockExamDb ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white animate-pulse'
              }`}
            >
              {aclBlockExamDb ? 'Policy Enforced (DENY)' : 'Rule Disabled (Vulnerable)'}
            </button>
          </div>

          {/* Rule 2 */}
          <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="space-y-1 font-mono">
              <div className="font-bold text-slate-800">
                Rule 20: access-list 101 permit tcp 10.50.40.0 0.0.1.255 any eq 443
              </div>
              <div className="text-[11px] text-slate-500 font-sans">
                Permits student lab PCs to securely browse the internet via outbound gateway.
              </div>
            </div>

            <button
              onClick={() => {
                setAclAllowInternet(!aclAllowInternet);
                onAction('toggle_acl_internet_rule', { enabled: !aclAllowInternet });
              }}
              disabled={isReadOnly}
              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-blue-600 text-white shrink-0"
            >
              {aclAllowInternet ? 'Permit Outbound (ALLOW)' : 'Block Internet'}
            </button>
          </div>
        </div>

        {/* Engineering Rationale */}
        <div className="pt-2">
          <label className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider block mb-1">
            Network Architecture & Security Justification
          </label>
          <textarea
            rows={2}
            value={engineeringRationale}
            onChange={(e) => setEngineeringRationale(e.target.value)}
            disabled={isReadOnly}
            className="w-full p-3 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
            placeholder="Explain why placing extended ACLs close to the student source interface saves trunk bandwidth..."
          />
        </div>
      </div>
    </div>
  );
};

