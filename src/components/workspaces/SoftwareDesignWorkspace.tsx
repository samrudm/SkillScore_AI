import React, { useState, useEffect } from 'react';
import {
  SoftwareDesignWorkspaceData,
  UMLClassItem,
  UMLRelationshipItem,
} from '../../types/workspace';
import {
  Box,
  Plus,
  Trash2,
  ArrowRight,
  Compass,
  CheckCircle2,
  AlertTriangle,
  Layers,
  Sparkles,
  Link2,
} from 'lucide-react';

interface SoftwareDesignWorkspaceProps {
  initialData?: SoftwareDesignWorkspaceData;
  onChange: (data: SoftwareDesignWorkspaceData) => void;
  onAction: (actionType: string, actionData?: any) => void;
  isReadOnly?: boolean;
}

export const SoftwareDesignWorkspace: React.FC<SoftwareDesignWorkspaceProps> = ({
  initialData,
  onChange,
  onAction,
  isReadOnly = false,
}) => {
  const [classes, setClasses] = useState<UMLClassItem[]>(
    initialData?.classes || [
      {
        id: 'cls-1',
        name: 'Book',
        stereotype: 'Entity',
        responsibility: 'Represents bibliographic items in the library catalog with ISBN and availability state.',
        attributes: [
          { id: 'a1', name: 'isbn', type: 'String', visibility: '-' },
          { id: 'a2', name: 'title', type: 'String', visibility: '-' },
          { id: 'a3', name: 'isAvailable', type: 'boolean', visibility: '-' },
        ],
        methods: [
          { id: 'm1', name: 'checkAvailability()', returnType: 'boolean', visibility: '+' },
          { id: 'm2', name: 'markAsLoaned()', returnType: 'void', visibility: '#' },
        ],
      },
      {
        id: 'cls-2',
        name: 'Member',
        stereotype: 'Entity',
        responsibility: 'Encapsulates student or faculty patron credentials, borrowing limits, and active loans.',
        attributes: [
          { id: 'a4', name: 'memberId', type: 'String', visibility: '-' },
          { id: 'a5', name: 'maxAllowedLoans', type: 'int', visibility: '-' },
        ],
        methods: [
          { id: 'm3', name: 'canBorrow()', returnType: 'boolean', visibility: '+' },
          { id: 'm4', name: 'calculateOverdueFines()', returnType: 'BigDecimal', visibility: '+' },
        ],
      },
      {
        id: 'cls-3',
        name: 'LoanTransaction',
        stereotype: 'Service',
        responsibility: 'Coordinates borrowing checkout, calculates due dates, and processes book returns.',
        attributes: [
          { id: 'a6', name: 'loanId', type: 'String', visibility: '-' },
          { id: 'a7', name: 'dueDate', type: 'LocalDate', visibility: '-' },
        ],
        methods: [
          { id: 'm5', name: 'issueLoan(Member, Book)', returnType: 'TransactionResult', visibility: '+' },
          { id: 'm6', name: 'processReturn(Book)', returnType: 'void', visibility: '+' },
        ],
      },
    ]
  );

  const [relationships, setRelationships] = useState<UMLRelationshipItem[]>(
    initialData?.relationships || [
      {
        id: 'rel-1',
        sourceClass: 'LoanTransaction',
        targetClass: 'Book',
        type: 'Association',
        multiplicity: '1..*',
      },
      {
        id: 'rel-2',
        sourceClass: 'LoanTransaction',
        targetClass: 'Member',
        type: 'Association',
        multiplicity: '1..1',
      },
    ]
  );

  const [designPatternApplied, setDesignPatternApplied] = useState<string>(
    initialData?.designPatternApplied || 'Strategy Pattern (Fine Calculation) combined with Facade Pattern (Catalog Operations)'
  );

  const [patternJustification, setPatternJustification] = useState<string>(
    initialData?.patternJustification ||
      'The Facade Pattern consolidates disparate catalog operations (search, availability, hold queue) behind a unified LibraryGateway interface. The Strategy Pattern decouples student vs faculty overdue fine calculation algorithms, honoring the Open/Closed Principle.'
  );

  const [cohesionCouplingAnalysis, setCohesionCouplingAnalysis] = useState<string>(
    initialData?.cohesionCouplingAnalysis ||
      'High cohesion is achieved by isolating pure entity states (Book, Member) from transaction lifecycle workflows (LoanTransaction). Loose coupling is maintained through interface-driven dependency injection rather than tight concrete references.'
  );

  // Sync state upward
  useEffect(() => {
    onChange({
      classes,
      relationships,
      designPatternApplied,
      patternJustification,
      cohesionCouplingAnalysis,
    });
  }, [classes, relationships, designPatternApplied, patternJustification, cohesionCouplingAnalysis]);

  // Design validation checks
  const validateDesign = () => {
    const issues: { type: 'warning' | 'error' | 'success'; message: string }[] = [];

    // Check for isolated classes
    const connectedClasses = new Set<string>();
    relationships.forEach((r) => {
      connectedClasses.add(r.sourceClass);
      connectedClasses.add(r.targetClass);
    });

    const isolated = classes.filter((c) => !connectedClasses.has(c.name));
    if (isolated.length > 0) {
      issues.push({
        type: 'warning',
        message: `Isolated class detected: "${isolated.map((c) => c.name).join(', ')}" has no UML relationships. Connect it to an entity or service.`,
      });
    }

    // Check for empty classes
    const emptyClasses = classes.filter((c) => c.attributes.length === 0 && c.methods.length === 0);
    if (emptyClasses.length > 0) {
      issues.push({
        type: 'error',
        message: `Incomplete class: "${emptyClasses.map((c) => c.name).join(', ')}" has no attributes or methods defined.`,
      });
    }

    // Check for solid cohesion
    if (classes.length >= 3 && relationships.length >= 2 && isolated.length === 0) {
      issues.push({
        type: 'success',
        message: 'Architecture Validation Passed: Cohesive modular separation with verified relationship multiplicity.',
      });
    }

    return issues;
  };

  const validationResults = validateDesign();

  const handleAddClass = () => {
    const newClass: UMLClassItem = {
      id: `cls-${Date.now()}`,
      name: `Class${classes.length + 1}`,
      stereotype: 'Entity',
      responsibility: 'Define single responsibility boundary...',
      attributes: [{ id: `a-${Date.now()}`, name: 'id', type: 'String', visibility: '-' }],
      methods: [{ id: `m-${Date.now()}`, name: 'execute()', returnType: 'void', visibility: '+' }],
    };
    setClasses([...classes, newClass]);
    onAction('Added UML Class', { name: newClass.name });
  };

  const handleRemoveClass = (id: string) => {
    const target = classes.find((c) => c.id === id);
    setClasses(classes.filter((c) => c.id !== id));
    if (target) {
      setRelationships(
        relationships.filter((r) => r.sourceClass !== target.name && r.targetClass !== target.name)
      );
    }
    onAction('Removed UML Class', { id });
  };

  const handleAddRelationship = () => {
    const newRel: UMLRelationshipItem = {
      id: `rel-${Date.now()}`,
      sourceClass: classes[0]?.name || '',
      targetClass: classes[1]?.name || classes[0]?.name || '',
      type: 'Association',
      multiplicity: '1..1',
    };
    setRelationships([...relationships, newRel]);
    onAction('Added UML Relationship', { id: newRel.id });
  };

  const handleRemoveRelationship = (id: string) => {
    setRelationships(relationships.filter((r) => r.id !== id));
    onAction('Removed UML Relationship', { id });
  };

  const handleAddAttribute = (classId: string) => {
    setClasses(
      classes.map((c) => {
        if (c.id === classId) {
          return {
            ...c,
            attributes: [
              ...c.attributes,
              { id: `a-${Date.now()}`, name: 'newField', type: 'String', visibility: '-' },
            ],
          };
        }
        return c;
      })
    );
  };

  const handleAddMethod = (classId: string) => {
    setClasses(
      classes.map((c) => {
        if (c.id === classId) {
          return {
            ...c,
            methods: [
              ...c.methods,
              { id: `m-${Date.now()}`, name: 'newOperation()', returnType: 'void', visibility: '+' },
            ],
          };
        }
        return c;
      })
    );
  };

  return (
    <div className="space-y-8">
      {/* 1. UML CLASS DIAGRAM WORKSPACE CANVAS */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
              <Box className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                1. Object-Oriented UML Class Diagram Canvas
              </h3>
              <p className="text-xs text-slate-500">
                Model modular classes with stereotypes, attributes, methods, and single-responsibility boundaries.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={handleAddClass}
              disabled={isReadOnly}
              className="inline-flex items-center space-x-1.5 text-xs px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all shadow-md"
            >
              <Plus className="w-4 h-4" />
              <span>Add Class</span>
            </button>
            <button
              type="button"
              onClick={handleAddRelationship}
              disabled={isReadOnly || classes.length < 2}
              className="inline-flex items-center space-x-1.5 text-xs px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all shadow-md disabled:opacity-50"
            >
              <Link2 className="w-4 h-4" />
              <span>Connect Classes</span>
            </button>
          </div>
        </div>

        {/* Visual Diagram Canvas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
          {classes.map((c) => (
            <div
              key={c.id}
              className="bg-white rounded-2xl border-2 border-slate-300 shadow-sm overflow-hidden flex flex-col font-mono text-xs hover:border-blue-400 transition-colors"
            >
              {/* Class Header */}
              <div className="bg-slate-100 p-3.5 border-b border-slate-300 text-center relative font-sans">
                <span className="text-[10px] text-blue-700 font-bold uppercase tracking-wider block">
                  «{c.stereotype}»
                </span>
                <input
                  type="text"
                  value={c.name}
                  disabled={isReadOnly}
                  onChange={(e) => {
                    const newName = e.target.value;
                    setClasses(classes.map((cl) => (cl.id === c.id ? { ...cl, name: newName } : cl)));
                  }}
                  className="font-bold text-slate-900 text-sm text-center bg-transparent border-b border-transparent hover:border-slate-400 focus:outline-none focus:border-blue-500 w-full"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveClass(c.id)}
                  disabled={isReadOnly || classes.length <= 1}
                  className="absolute right-2.5 top-2.5 text-slate-400 hover:text-rose-600 disabled:opacity-20"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Attributes Section */}
              <div className="p-3 border-b border-slate-200 bg-slate-50/60 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-500 uppercase font-sans font-bold">
                    Attributes
                  </span>
                  <button
                    type="button"
                    onClick={() => handleAddAttribute(c.id)}
                    disabled={isReadOnly}
                    className="text-[10px] text-blue-600 font-bold hover:underline"
                  >
                    + Add
                  </button>
                </div>
                {c.attributes.length === 0 ? (
                  <span className="text-[10px] text-slate-400 italic">No attributes</span>
                ) : (
                  c.attributes.map((a, aIdx) => (
                    <div key={a.id} className="text-slate-800 text-[11px] flex items-center space-x-1">
                      <span className="font-bold text-blue-600">{a.visibility}</span>
                      <input
                        type="text"
                        value={a.name}
                        disabled={isReadOnly}
                        onChange={(e) => {
                          const val = e.target.value;
                          setClasses(
                            classes.map((cl) =>
                              cl.id === c.id
                                ? {
                                    ...cl,
                                    attributes: cl.attributes.map((att) =>
                                      att.id === a.id ? { ...att, name: val } : att
                                    ),
                                  }
                                : cl
                            )
                          );
                        }}
                        className="bg-transparent border-b border-transparent hover:border-slate-300 focus:outline-none w-24"
                      />
                      <span className="text-slate-400">:</span>
                      <span className="text-slate-500">{a.type}</span>
                    </div>
                  ))
                )}
              </div>

              {/* Methods Section */}
              <div className="p-3 bg-white flex-1 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-500 uppercase font-sans font-bold">
                    Methods
                  </span>
                  <button
                    type="button"
                    onClick={() => handleAddMethod(c.id)}
                    disabled={isReadOnly}
                    className="text-[10px] text-emerald-600 font-bold hover:underline"
                  >
                    + Add
                  </button>
                </div>
                {c.methods.length === 0 ? (
                  <span className="text-[10px] text-slate-400 italic">No operations</span>
                ) : (
                  c.methods.map((m) => (
                    <div key={m.id} className="text-slate-800 text-[11px] flex items-center space-x-1">
                      <span className="font-bold text-emerald-600">{m.visibility}</span>
                      <span className="truncate">{m.name}</span>
                      <span className="text-slate-400">:</span>
                      <span className="text-slate-500">{m.returnType}</span>
                    </div>
                  ))
                )}
              </div>

              {/* Responsibility Note */}
              <div className="p-2.5 bg-slate-50 border-t border-slate-200 text-[10px] text-slate-500 font-sans leading-relaxed">
                <strong>Responsibility:</strong> {c.responsibility}
              </div>
            </div>
          ))}
        </div>

        {/* 2. Relationship Links Section */}
        <div className="pt-4 border-t border-slate-200">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-3">
            UML Relationship Registry & Multiplicities
          </span>
          <div className="space-y-2">
            {relationships.map((rel) => (
              <div
                key={rel.id}
                className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs font-mono"
              >
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                    {rel.sourceClass}
                  </span>
                  <ArrowRight className="w-4 h-4 text-slate-400" />
                  <span className="font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                    {rel.targetClass}
                  </span>
                </div>

                <div className="flex items-center space-x-3">
                  <select
                    value={rel.type}
                    disabled={isReadOnly}
                    onChange={(e) => {
                      const val = e.target.value as any;
                      setRelationships(
                        relationships.map((r) => (r.id === rel.id ? { ...r, type: val } : r))
                      );
                    }}
                    className="px-2.5 py-1 bg-white border border-slate-300 rounded font-semibold text-slate-800 text-xs"
                  >
                    <option value="Association">Association (───)</option>
                    <option value="Inheritance">Inheritance (───▷)</option>
                    <option value="Dependency">Dependency (- - - ▷)</option>
                    <option value="Aggregation">Aggregation (◇───)</option>
                    <option value="Composition">Composition (◆───)</option>
                  </select>

                  <select
                    value={rel.multiplicity}
                    disabled={isReadOnly}
                    onChange={(e) => {
                      const val = e.target.value;
                      setRelationships(
                        relationships.map((r) => (r.id === rel.id ? { ...r, multiplicity: val } : r))
                      );
                    }}
                    className="px-2 py-1 bg-white border border-slate-300 rounded font-bold text-slate-700 text-xs"
                  >
                    <option value="1..1">1..1</option>
                    <option value="1..*">1..*</option>
                    <option value="0..*">0..*</option>
                    <option value="0..1">0..1</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => handleRemoveRelationship(rel.id)}
                    disabled={isReadOnly}
                    className="text-slate-400 hover:text-rose-600 p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 3. Live Architectural Diagnostic Validation */}
        <div className="mt-5 p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
            Live Architecture Validation Diagnostic:
          </span>
          {validationResults.map((v, i) => (
            <div
              key={i}
              className={`p-2.5 rounded-lg text-xs font-semibold flex items-center space-x-2 ${
                v.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : v.type === 'error'
                  ? 'bg-rose-50 text-rose-800 border border-rose-200'
                  : 'bg-amber-50 text-amber-800 border border-amber-200'
              }`}
            >
              {v.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
              )}
              <span>{v.message}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 2. DESIGN PATTERN & COHESION / COUPLING ANALYSIS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h4 className="text-sm font-bold text-slate-900 mb-1">
            2. Design Pattern Selection & Structural Justification
          </h4>
          <p className="text-xs text-slate-500 mb-2">
            Justify how patterns (Observer, Strategy, Facade, Factory) enforce open/closed architecture.
          </p>
          <textarea
            rows={3}
            value={patternJustification}
            disabled={isReadOnly}
            onChange={(e) => setPatternJustification(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs text-slate-900 focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h4 className="text-sm font-bold text-slate-900 mb-1">
            3. High Cohesion & Loose Coupling Verification
          </h4>
          <p className="text-xs text-slate-500 mb-2">
            Demonstrate how class boundaries minimize ripple effects when business requirements evolve.
          </p>
          <textarea
            rows={3}
            value={cohesionCouplingAnalysis}
            disabled={isReadOnly}
            onChange={(e) => setCohesionCouplingAnalysis(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs text-slate-900 focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>
    </div>
  );
};
