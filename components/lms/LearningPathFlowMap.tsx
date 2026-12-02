import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  GitBranch,
  Lock,
  Play
} from 'lucide-react';
import { Course, LearningProgram, UserCourseProgress } from '../../types';

interface LearningPathFlowMapProps {
  courses: Course[];
  programs: LearningProgram[];
  progress: UserCourseProgress[];
  onOpenCourse: (courseId: string) => void;
}

interface PositionedNode {
  course: Course;
  tier: number;
  x: number;
  y: number;
  percent: number;
  doneLessons: number;
  totalLessons: number;
  prereqIds: string[];
  unmetPrereqIds: string[];
  dependentIds: string[];
  status: 'completed' | 'in_progress' | 'ready' | 'locked';
}

interface EdgeConnection {
  id: string;
  fromId: string;
  toId: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  state: 'met' | 'progress' | 'pending';
}

const NODE_W = 236;
const NODE_H = 136;
const COL_GAP = 86;
const ROW_GAP = 28;
const PAD_X = 28;
const PAD_Y = 56;

const STAGE_TITLES = [
  'Stage 01 · Foundation',
  'Stage 02 · Core Mastery',
  'Stage 03 · Applied Coaching',
  'Stage 04 · Capstone',
  'Stage 05 · Mastery'
];

export const LearningPathFlowMap: React.FC<LearningPathFlowMapProps> = ({
  courses,
  programs,
  progress,
  onOpenCourse
}) => {
  const [selectedProgramId, setSelectedProgramId] = useState<string>('all');
  const [selectedCourseId, setSelectedCourseId] = useState<string>(() => {
    // Default select a central converging node (c-003) if present, else first course
    return courses.some((c) => c.id === 'c-003') ? 'c-003' : courses[0]?.id || '';
  });
  const [hoveredCourseId, setHoveredCourseId] = useState<string | null>(null);

  const activeProgram = useMemo(
    () => programs.find((p) => p.id === selectedProgramId) || null,
    [programs, selectedProgramId]
  );

  const activeProgramCourseSet = useMemo(() => {
    if (!activeProgram) return null;
    return new Set(activeProgram.courseIds);
  }, [activeProgram]);

  // Compute topological tiers, node positions, status, and exact SVG edge coordinates
  const graph = useMemo(() => {
    const courseMap = new Map<string, Course>();
    courses.forEach((c) => courseMap.set(c.id, c));

    const getProgressInfo = (course: Course) => {
      const totalLessons = course.modules.flatMap((m) => m.lessons).length;
      const doneLessons = progress.find((p) => p.courseId === course.id)?.completedLessonIds.length || 0;
      const percent = totalLessons > 0 ? Math.min(100, Math.round((doneLessons / totalLessons) * 100)) : 0;
      return { totalLessons, doneLessons, percent };
    };

    // Topological tier calculation with cycle guard
    const tierMemo = new Map<string, number>();
    const getTier = (courseId: string, visiting = new Set<string>()): number => {
      if (tierMemo.has(courseId)) return tierMemo.get(courseId)!;
      if (visiting.has(courseId)) return 0;
      visiting.add(courseId);
      const course = courseMap.get(courseId);
      const validPrereqs = (course?.prerequisiteCourseIds || []).filter((pid) => courseMap.has(pid));
      const tier =
        validPrereqs.length === 0
          ? 0
          : Math.max(...validPrereqs.map((pid) => getTier(pid, new Set(visiting)))) + 1;
      tierMemo.set(courseId, tier);
      return tier;
    };

    courses.forEach((c) => getTier(c.id));

    // Group courses by tier
    const tierGroups = new Map<number, Course[]>();
    courses.forEach((c) => {
      const t = tierMemo.get(c.id) || 0;
      const list = tierGroups.get(t) || [];
      list.push(c);
      tierGroups.set(t, list);
    });

    const sortedTiers = Array.from(tierGroups.keys()).sort((a, b) => a - b);
    const maxRows = Math.max(1, ...sortedTiers.map((t) => (tierGroups.get(t) || []).length));
    const canvasInnerHeight = maxRows * NODE_H + (maxRows - 1) * ROW_GAP;
    const canvasHeight = PAD_Y + canvasInnerHeight + 32;
    const canvasWidth = Math.max(
      680,
      PAD_X * 2 + sortedTiers.length * NODE_W + Math.max(0, sortedTiers.length - 1) * COL_GAP
    );

    // Build dependent lookup
    const dependentsMap = new Map<string, string[]>();
    courses.forEach((c) => {
      (c.prerequisiteCourseIds || []).forEach((pid) => {
        if (!courseMap.has(pid)) return;
        const list = dependentsMap.get(pid) || [];
        list.push(c.id);
        dependentsMap.set(pid, list);
      });
    });

    // Position nodes (vertically centered within each tier column)
    const nodes: PositionedNode[] = [];
    const nodeById = new Map<string, PositionedNode>();

    sortedTiers.forEach((tier, colIdx) => {
      const group = tierGroups.get(tier) || [];
      const colHeight = group.length * NODE_H + Math.max(0, group.length - 1) * ROW_GAP;
      const startY = PAD_Y + (canvasInnerHeight - colHeight) / 2;
      const x = PAD_X + colIdx * (NODE_W + COL_GAP);

      group.forEach((course, rowIdx) => {
        const y = startY + rowIdx * (NODE_H + ROW_GAP);
        const { totalLessons, doneLessons, percent } = getProgressInfo(course);
        const prereqIds = (course.prerequisiteCourseIds || []).filter((pid) => courseMap.has(pid));
        const unmetPrereqIds = prereqIds.filter((pid) => {
          const pCourse = courseMap.get(pid);
          return pCourse ? getProgressInfo(pCourse).percent < 100 : false;
        });

        let status: PositionedNode['status'] = 'ready';
        if (percent === 100) {
          status = 'completed';
        } else if (doneLessons > 0) {
          status = 'in_progress';
        } else if (unmetPrereqIds.length > 0) {
          status = 'locked';
        }

        const node: PositionedNode = {
          course,
          tier: colIdx,
          x,
          y,
          percent,
          doneLessons,
          totalLessons,
          prereqIds,
          unmetPrereqIds,
          dependentIds: dependentsMap.get(course.id) || [],
          status
        };
        nodes.push(node);
        nodeById.set(course.id, node);
      });
    });

    // Build SVG edges between exact right-center output and left-center input anchors
    const edges: EdgeConnection[] = [];
    nodes.forEach((targetNode) => {
      targetNode.prereqIds.forEach((pid) => {
        const sourceNode = nodeById.get(pid);
        if (!sourceNode) return;
        const edgeState: EdgeConnection['state'] =
          sourceNode.percent === 100
            ? 'met'
            : sourceNode.percent > 0
              ? 'progress'
              : 'pending';
        edges.push({
          id: `${sourceNode.course.id}__${targetNode.course.id}`,
          fromId: sourceNode.course.id,
          toId: targetNode.course.id,
          x1: sourceNode.x + NODE_W,
          y1: sourceNode.y + NODE_H / 2,
          x2: targetNode.x,
          y2: targetNode.y + NODE_H / 2,
          state: edgeState
        });
      });
    });

    return {
      nodes,
      nodeById,
      edges,
      tierColumns: sortedTiers.map((t, idx) => ({
        tier: idx,
        x: PAD_X + idx * (NODE_W + COL_GAP),
        label: STAGE_TITLES[idx] || `Stage 0${idx + 1}`
      })),
      canvasWidth,
      canvasHeight
    };
  }, [courses, progress]);

  const focusedId = hoveredCourseId || selectedCourseId;

  // Trace full upstream prerequisites & downstream unlocks for focused node
  const highlightedSets = useMemo(() => {
    const nodeIds = new Set<string>();
    const edgeIds = new Set<string>();
    if (!focusedId || !graph.nodeById.has(focusedId)) {
      return { nodeIds, edgeIds };
    }
    nodeIds.add(focusedId);

    const walkUpstream = (id: string) => {
      const node = graph.nodeById.get(id);
      if (!node) return;
      node.prereqIds.forEach((pid) => {
        edgeIds.add(`${pid}__${id}`);
        if (!nodeIds.has(pid)) {
          nodeIds.add(pid);
          walkUpstream(pid);
        }
      });
    };

    const walkDownstream = (id: string) => {
      const node = graph.nodeById.get(id);
      if (!node) return;
      node.dependentIds.forEach((did) => {
        edgeIds.add(`${id}__${did}`);
        if (!nodeIds.has(did)) {
          nodeIds.add(did);
          walkDownstream(did);
        }
      });
    };

    walkUpstream(focusedId);
    walkDownstream(focusedId);
    return { nodeIds, edgeIds };
  }, [focusedId, graph.nodeById]);

  const selectedNode =
    graph.nodeById.get(selectedCourseId) || graph.nodes[0] || null;

  const completedCount = graph.nodes.filter((n) => n.status === 'completed').length;

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
      {/* Header & Track Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#192f61]/10 text-[#192f61] flex items-center justify-center shrink-0">
            <GitBranch size={20} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Curriculum Learning Path</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Prerequisite dependency map · {completedCount} of {graph.nodes.length} courses completed · Click any node to trace dependencies
            </p>
          </div>
        </div>

        {/* Segmented Track Focus Switcher */}
        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto max-w-full">
          <button
            type="button"
            onClick={() => setSelectedProgramId('all')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              selectedProgramId === 'all'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Curriculum
          </button>
          {programs.map((prog) => (
            <button
              key={prog.id}
              type="button"
              onClick={() => {
                setSelectedProgramId(prog.id);
                if (prog.courseIds[0]) setSelectedCourseId(prog.courseIds[0]);
              }}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                selectedProgramId === prog.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {prog.badgeTitle || prog.title}
            </button>
          ))}
        </div>
      </div>

      {/* Two-Zone Sandbox Layout: Flow Canvas + Dependency Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        {/* Zone 1: Visual SVG Prerequisite Flow Canvas */}
        <div className="xl:col-span-8 flex flex-col">
          <div
            className="flex-1 overflow-x-auto rounded-xl border border-slate-200 bg-slate-50/70"
            style={{
              backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)',
              backgroundSize: '20px 20px'
            }}
          >
            <div
              className="relative select-none"
              style={{ width: graph.canvasWidth, height: graph.canvasHeight }}
            >
              {/* Stage Column Headers */}
              {graph.tierColumns.map((col) => (
                <div
                  key={col.tier}
                  className="absolute top-4 text-xs font-semibold text-slate-500 tracking-tight"
                  style={{ left: col.x, width: NODE_W }}
                >
                  {col.label}
                </div>
              ))}

              {/* Connecting Dependency Lines Layer (SVG) */}
              <svg
                width={graph.canvasWidth}
                height={graph.canvasHeight}
                className="absolute inset-0 pointer-events-none"
                aria-hidden="true"
              >
                <defs>
                  <marker
                    id="vb-arrow-met"
                    viewBox="0 0 10 10"
                    refX="8.5"
                    refY="5"
                    markerWidth="6.5"
                    markerHeight="6.5"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#16a34a" />
                  </marker>
                  <marker
                    id="vb-arrow-progress"
                    viewBox="0 0 10 10"
                    refX="8.5"
                    refY="5"
                    markerWidth="6.5"
                    markerHeight="6.5"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#192f61" />
                  </marker>
                  <marker
                    id="vb-arrow-pending"
                    viewBox="0 0 10 10"
                    refX="8.5"
                    refY="5"
                    markerWidth="6.5"
                    markerHeight="6.5"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#94a3b8" />
                  </marker>
                </defs>

                {graph.edges.map((edge) => {
                  const dx = Math.max(38, (edge.x2 - edge.x1) * 0.52);
                  const pathD = `M ${edge.x1} ${edge.y1} C ${edge.x1 + dx} ${edge.y1}, ${edge.x2 - dx} ${edge.y2}, ${edge.x2 - 5} ${edge.y2}`;

                  const inProgram =
                    !activeProgramCourseSet ||
                    (activeProgramCourseSet.has(edge.fromId) && activeProgramCourseSet.has(edge.toId));
                  const isHighlighted = highlightedSets.edgeIds.has(edge.id);

                  const strokeColor =
                    edge.state === 'met'
                      ? '#16a34a'
                      : edge.state === 'progress'
                        ? '#192f61'
                        : '#94a3b8';
                  const markerId =
                    edge.state === 'met'
                      ? 'url(#vb-arrow-met)'
                      : edge.state === 'progress'
                        ? 'url(#vb-arrow-progress)'
                        : 'url(#vb-arrow-pending)';

                  const opacity = !inProgram
                    ? 0.18
                    : highlightedSets.edgeIds.size > 0
                      ? isHighlighted
                        ? 1
                        : 0.25
                      : 0.85;

                  return (
                    <path
                      key={edge.id}
                      d={pathD}
                      fill="none"
                      stroke={strokeColor}
                      strokeWidth={isHighlighted ? 2.8 : 2}
                      strokeDasharray={edge.state === 'pending' ? '6 4' : undefined}
                      markerEnd={markerId}
                      opacity={opacity}
                      className="transition-opacity duration-200"
                    />
                  );
                })}
              </svg>

              {/* Course Nodes */}
              {graph.nodes.map((node) => {
                const isSelected = selectedNode?.course.id === node.course.id;
                const isInChain = highlightedSets.nodeIds.has(node.course.id);
                const inProgram =
                  !activeProgramCourseSet || activeProgramCourseSet.has(node.course.id);

                const borderClass = isSelected
                  ? 'border-[#192f61] ring-2 ring-[#192f61]/20'
                  : node.status === 'completed'
                    ? 'border-emerald-300 hover:border-emerald-500'
                    : node.status === 'in_progress'
                      ? 'border-slate-300 hover:border-[#192f61]'
                      : 'border-slate-200 hover:border-slate-300';

                return (
                  <button
                    key={node.course.id}
                    type="button"
                    onClick={() => setSelectedCourseId(node.course.id)}
                    onMouseEnter={() => setHoveredCourseId(node.course.id)}
                    onMouseLeave={() => setHoveredCourseId(null)}
                    style={{
                      left: node.x,
                      top: node.y,
                      width: NODE_W,
                      height: NODE_H
                    }}
                    className={`absolute text-left bg-white rounded-xl border p-4 flex flex-col justify-between transition-all duration-150 cursor-pointer ${borderClass} ${
                      !inProgram ? 'opacity-35' : isInChain ? 'opacity-100' : 'opacity-75'
                    }`}
                  >
                    {/* Left Input Anchor Port (when course has prerequisites) */}
                    {node.prereqIds.length > 0 && (
                      <span
                        aria-hidden="true"
                        className={`w-2.5 h-2.5 rounded-full border-2 border-white absolute -left-[5px] top-1/2 -translate-y-1/2 ${
                          node.unmetPrereqIds.length === 0 ? 'bg-emerald-600' : 'bg-slate-400'
                        }`}
                      />
                    )}

                    {/* Right Output Anchor Port (when other courses depend on this one) */}
                    {node.dependentIds.length > 0 && (
                      <span
                        aria-hidden="true"
                        className={`w-2.5 h-2.5 rounded-full border-2 border-white absolute -right-[5px] top-1/2 -translate-y-1/2 ${
                          node.status === 'completed'
                            ? 'bg-emerald-600'
                            : node.status === 'in_progress'
                              ? 'bg-[#192f61]'
                              : 'bg-slate-300'
                        }`}
                      />
                    )}

                    {/* Node Top Status Line (Dual-Coded: Icon + Text) */}
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span
                        className={`font-semibold inline-flex items-center gap-1 ${
                          node.status === 'completed'
                            ? 'text-emerald-700'
                            : node.status === 'in_progress'
                              ? 'text-[#192f61]'
                              : node.status === 'locked'
                                ? 'text-slate-500'
                                : 'text-slate-700'
                        }`}
                      >
                        {node.status === 'completed' && <CheckCircle2 size={13} />}
                        {node.status === 'in_progress' && <Clock size={13} />}
                        {node.status === 'ready' && <Play size={12} />}
                        {node.status === 'locked' && <Lock size={12} />}
                        <span>
                          {node.status === 'completed'
                            ? 'Completed'
                            : node.status === 'in_progress'
                              ? 'In Progress'
                              : node.status === 'locked'
                                ? `Locked · ${node.unmetPrereqIds.length} prereq`
                                : 'Unlocked'}
                        </span>
                      </span>

                      <span className="font-mono tabular-nums text-slate-400">
                        {node.course.totalDuration}
                      </span>
                    </div>

                    {/* Course Title */}
                    <h3 className="text-sm font-bold text-slate-900 leading-snug line-clamp-2">
                      {node.course.title}
                    </h3>

                    {/* Bottom Progress Bar */}
                    <div>
                      <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
                        <span>{node.course.level}</span>
                        <span className="font-mono tabular-nums font-semibold text-slate-700">
                          {node.percent}%
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            node.status === 'completed' ? 'bg-emerald-600' : 'bg-[#192f61]'
                          }`}
                          style={{ width: `${node.percent}%` }}
                        />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Clean Inline Edge Legend */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 text-xs text-slate-500">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
              <span className="inline-flex items-center gap-2">
                <span className="w-5 h-0.5 bg-emerald-600 inline-block" />
                Prerequisite Met
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="w-5 h-0.5 bg-[#192f61] inline-block" />
                Prerequisite In Progress
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="w-5 border-t-2 border-dashed border-slate-400 inline-block" />
                Prerequisite Pending
              </span>
            </div>
            <span className="font-mono tabular-nums text-slate-400">
              {graph.edges.length} dependency links
            </span>
          </div>
        </div>

        {/* Zone 2: Selected Course Dependency Inspector */}
        {selectedNode && (
          <div className="xl:col-span-4 bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div>
                <p className="text-xs text-slate-500">
                  {STAGE_TITLES[selectedNode.tier] || `Stage 0${selectedNode.tier + 1}`} · {selectedNode.course.category || 'Academy'}
                </p>
                <h3 className="text-base font-bold text-slate-900 mt-1 leading-snug">
                  {selectedNode.course.title}
                </h3>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                  {selectedNode.course.shortDescription || selectedNode.course.description}
                </p>
              </div>

              {/* Progress Readout */}
              <div className="pt-3 border-t border-slate-200/80">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-slate-500 font-medium">Completion Progress</span>
                  <span className="font-mono tabular-nums font-semibold text-slate-900">
                    {selectedNode.doneLessons} / {selectedNode.totalLessons} lessons ({selectedNode.percent}%)
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-200/70 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      selectedNode.percent === 100 ? 'bg-emerald-600' : 'bg-[#192f61]'
                    }`}
                    style={{ width: `${selectedNode.percent}%` }}
                  />
                </div>
              </div>

              {/* Upstream Prerequisites */}
              <div className="pt-3 border-t border-slate-200/80 space-y-2">
                <p className="text-xs font-semibold text-slate-700">
                  Prerequisites ({selectedNode.prereqIds.length})
                </p>
                {selectedNode.prereqIds.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Entry foundation course — no prerequisites required.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {selectedNode.prereqIds.map((pid) => {
                      const pNode = graph.nodeById.get(pid);
                      if (!pNode) return null;
                      const met = pNode.percent === 100;
                      return (
                        <button
                          key={pid}
                          type="button"
                          onClick={() => setSelectedCourseId(pid)}
                          className="w-full text-left px-3 py-2 rounded-lg bg-white border border-slate-200 hover:border-slate-300 flex items-center justify-between gap-2 text-xs transition-colors"
                        >
                          <span className="font-semibold text-slate-800 truncate">
                            {pNode.course.title}
                          </span>
                          <span
                            className={`font-mono tabular-nums font-semibold shrink-0 inline-flex items-center gap-1 ${
                              met ? 'text-emerald-700' : 'text-amber-700'
                            }`}
                          >
                            {met ? <CheckCircle2 size={12} /> : <Clock size={12} />}
                            {met ? 'Met' : `${pNode.percent}%`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Downstream Unlocks */}
              <div className="pt-3 border-t border-slate-200/80 space-y-2">
                <p className="text-xs font-semibold text-slate-700">
                  Unlocks Next ({selectedNode.dependentIds.length})
                </p>
                {selectedNode.dependentIds.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Capstone course — completes this curriculum branch.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {selectedNode.dependentIds.map((did) => {
                      const dNode = graph.nodeById.get(did);
                      if (!dNode) return null;
                      return (
                        <button
                          key={did}
                          type="button"
                          onClick={() => setSelectedCourseId(did)}
                          className="w-full text-left px-3 py-2 rounded-lg bg-white border border-slate-200 hover:border-slate-300 flex items-center justify-between gap-2 text-xs transition-colors"
                        >
                          <span className="font-semibold text-slate-800 truncate">
                            {dNode.course.title}
                          </span>
                          <ArrowRight size={13} className="text-slate-400 shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-3 border-t border-slate-200/80 space-y-2">
              {selectedNode.unmetPrereqIds.length > 0 && selectedNode.doneLessons === 0 ? (
                <>
                  <button
                    type="button"
                    onClick={() => onOpenCourse(selectedNode.unmetPrereqIds[0])}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#192f61] text-white text-xs font-semibold hover:bg-[#13244c] transition-colors inline-flex items-center justify-center gap-1.5"
                  >
                    <span>Complete Prerequisite First</span>
                    <ArrowRight size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenCourse(selectedNode.course.id)}
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-100 transition-colors"
                  >
                    Preview Course Anyway
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => onOpenCourse(selectedNode.course.id)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#192f61] text-white text-xs font-semibold hover:bg-[#13244c] transition-colors inline-flex items-center justify-center gap-1.5"
                >
                  <span>
                    {selectedNode.percent === 100
                      ? 'Review Course'
                      : selectedNode.doneLessons > 0
                        ? 'Continue Course'
                        : 'Start Course'}
                  </span>
                  <ArrowRight size={14} />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LearningPathFlowMap;
