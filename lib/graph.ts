import { StateGraph } from '@langchain/langgraph'
import { Annotation } from '@langchain/langgraph'
import { runMonitorAgent } from './agents/monitorAgent'
import { runRiskScoringAgent } from './agents/riskAgent'
import { runSupplierDiscoveryAgent } from './agents/supplierAgent'
import { runDecisionAgent } from './agents/decisionAgent'
import { runExecutionAgent } from './agents/executionAgent'
import { runNotificationAgent } from './agents/notificationAgent'
import { runMemoryLearningAgent } from './agents/memoryLearningAgent'

// ======================
// STATE DEFINITION
// ======================
export const SupplyChainState = Annotation.Root({
  trigger: Annotation<string>({
    reducer: (_, u) => u,
    default: () => 'manual',
  }),
  monitor_result: Annotation<string>({
    reducer: (_, u) => u,
    default: () => '',
  }),
  risk_result: Annotation<string>({
    reducer: (_, u) => u,
    default: () => '',
  }),
  disruptions_found: Annotation<number>({
    reducer: (_, u) => u,
    default: () => 0,
  }),
  steps: Annotation<number>({
    reducer: (_, u) => u,
    default: () => 0,
  }),
  error: Annotation<string>({
    reducer: (_, u) => u,
    default: () => '',
  }),
})

export type SupplyChainStateType = typeof SupplyChainState.State

// ======================
// UTILITIES
// ======================

async function withRetry<T>(fn: () => Promise<T>, retries = 2): Promise<T> {
  let lastError
  for (let i = 0; i <= retries; i++) {
    try {
      return await fn()
    } catch (err) {
      lastError = err
      console.error(`Retry ${i + 1} failed`, err)
    }
  }
  throw lastError
}

function checkStepLimit(state: SupplyChainStateType) {
  if (state.steps > 10) {
    console.warn('Step limit reached — forcing END')
    return true
  }
  return false
}

// ======================
// NODES
// ======================

async function monitorNode(state: SupplyChainStateType) {
  console.log('Monitor Node')
  if (checkStepLimit(state)) return {}
  try {
    const result = await withRetry(() => runMonitorAgent())
    return {
      monitor_result: `Checked ${result.checked}, disruptions: ${result.disruptions}`,
      disruptions_found: result.disruptions,
      steps: state.steps + 1,
    }
  } catch (err: any) {
    return { error: `Monitor failed: ${err.message}` }
  }
}

async function riskNode(state: SupplyChainStateType) {
  console.log('Risk Node')
  if (checkStepLimit(state)) return {}
  if (state.disruptions_found === 0) {
    return { risk_result: 'No disruptions', steps: state.steps + 1 }
  }
  try {
    const result = await withRetry(() => runRiskScoringAgent())
    return { risk_result: result.summary, steps: state.steps + 1 }
  } catch (err: any) {
    return { error: `Risk failed: ${err.message}` }
  }
}

async function supplierNode(state: SupplyChainStateType) {
  console.log('Supplier Node')
  if (checkStepLimit(state)) return {}
  if (state.disruptions_found === 0) return { steps: state.steps + 1 }
  try {
    const result = await withRetry(() => runSupplierDiscoveryAgent())
    return {
      risk_result: `${state.risk_result}\nAlternatives found: ${result.processed}`,
      steps: state.steps + 1,
    }
  } catch (err: any) {
    return { error: `Supplier failed: ${err.message}` }
  }
}

async function decisionNode(state: SupplyChainStateType) {
  console.log('Decision Node')
  if (checkStepLimit(state)) return {}
  if (state.disruptions_found === 0) return { steps: state.steps + 1 }
  try {
    const results = await withRetry(() => runDecisionAgent())
    const rerouted = results.filter(r => r.action === 'reroute').length
    return {
      risk_result: `${state.risk_result}\nDecision: ${rerouted} rerouted`,
      steps: state.steps + 1,
    }
  } catch (err: any) {
    return { error: `Decision failed: ${err.message}` }
  }
}

async function executionNode(state: SupplyChainStateType) {
  console.log('Execution Node')
  if (checkStepLimit(state)) return {}
  if (state.disruptions_found === 0) return { steps: state.steps + 1 }
  try {
    const result = await withRetry(() => runExecutionAgent())
    return {
      risk_result: `${state.risk_result}\nExecuted ${result.executed} reroutings`,
      steps: state.steps + 1,
    }
  } catch (err: any) {
    return { error: `Execution failed: ${err.message}` }
  }
}

// Add notification node
async function notificationNode(state: SupplyChainStateType) {
  console.log('📧 Notification Node')
  if (state.disruptions_found === 0) return { steps: state.steps + 1 }
  try {
    const result = await runNotificationAgent('alerts')
    return {
      risk_result: `${state.risk_result}\nNotifications sent: ${result.sent}`,
      steps: state.steps + 1,
    }
  } catch (err: any) {
    return { error: `Notification failed: ${err.message}` }
  }
}

async function memoryNode(state: SupplyChainStateType) {
  console.log('🧠 Memory Node')
  if (state.disruptions_found === 0) return { steps: state.steps + 1 }
  try {
    const result = await runMemoryLearningAgent()
    return {
      risk_result: `${state.risk_result}\nMemory: ${result.stored} stored`,
      steps: state.steps + 1,
    }
  } catch (err: any) {
    return { error: `Memory failed: ${err.message}` }
  }
}

// ======================
// ROUTER
// ======================

function monitorRouter(state: SupplyChainStateType) {
  if (state.error) return '__end__'
  if (state.disruptions_found === 0) return '__end__'
  return 'risk_node'
}

// ======================
// GRAPH BUILDER
// ======================

export async function runSupplyChainGraph(trigger = 'manual') {
  const graph = new StateGraph(SupplyChainState)

  graph.addNode('monitor_node', monitorNode)
  graph.addNode('risk_node', riskNode)
  graph.addNode('supplier_node', supplierNode)
  graph.addNode('decision_node', decisionNode)
  graph.addNode('execution_node', executionNode)
  graph.addNode('notification_node', notificationNode)
  graph.addNode('memory_node', memoryNode)

  graph.addEdge('__start__', 'monitor_node')
  graph.addConditionalEdges('monitor_node', monitorRouter)
  graph.addEdge('risk_node', 'supplier_node')
  graph.addEdge('supplier_node', 'decision_node')
  graph.addEdge('decision_node', 'execution_node')
  graph.addEdge('execution_node', 'notification_node')
  graph.addEdge('notification_node', 'memory_node')
  graph.addEdge('memory_node', '__end__')

  const app = graph.compile()

  const result = await app.invoke(
    { trigger },
    { recursionLimit: 50 }
  )

  return {
    monitor: result.monitor_result,
    risk: result.risk_result,
    disruptions: result.disruptions_found,
    error: result.error,
    steps: result.steps,
  }
}