import { HelpTopic } from '../types/micss';

export const HELP_TOPICS: Record<string, HelpTopic> = {
  overview: {
    id: 'overview',
    title: 'Welcome to MICSS Help',
    category: 'Introduction',
    summary:
      'The Management Interactive Case Study Simulator (MICSS) models an interconnected manufacturing enterprise across four operational views: Marketing, Production, Purchasing, and Finance.',
    details: [
      'Like commercial Enterprise Resource Planning (ERP) systems, MICSS connects customer demand, master production scheduling, shop-floor execution, raw material procurement, and financial accounting.',
      'The persistent Status Rail displays six company-wide indicators across all views: Clock, Reputation, Cash, Status, Session End, and Profit.',
      'All baseline scenario values in adv200.mcb reflect the documented ADV200 company starting on Thursday, 01/01/98 at 08:00.',
    ],
  },
  marketing: {
    id: 'marketing',
    title: 'Marketing View & Product Blocks',
    category: 'Marketing',
    summary:
      'Monitors the six manufactured products (A1, A2, B1, B2, C1, C2), their Work-in-Process (WIP), delivery reliability, firm customer orders, and finished goods inventory.',
    details: [
      'WIP shows the number of units currently being built on the production floor for each product.',
      'On Time tracks the percentage of customer orders shipped on time so far during the current month (starts at 100% until a shipment is missed).',
      'Reputation shows the 6-month rolling on-time delivery record for each product.',
      'Firm Orders represents obligated units due to customers; FG represents finished goods inventory immediately available to ship.',
    ],
    indicators: [
      { term: 'Quoted Lead Time (QLT)', meaning: 'Promised delivery lead time in work days (5 work days per calendar week).' },
      { term: 'Safety Stock', meaning: 'Buffer finished goods maintained above firm customer orders to absorb shop-floor delays.' },
      { term: 'Red-Line Time', meaning: 'Threshold in work days before shipping due date when an order triggers a warning if FG is insufficient.' },
    ],
    policyConsequences: [
      'Market demand responds inversely to changes in Quoted Lead Time (QLT) and Price per Unit: raising QLT or Price decreases orders; lowering them increases orders.',
    ],
  },
  production: {
    id: 'production',
    title: 'Production View & Shop Floor',
    category: 'Production',
    summary:
      'Displays the physical layout of the seven work centers (GT, MA, MB, MC, MD, AS, PK) comprising 8 physical machines and 1 assembly operation.',
    details: [
      'GT (Gating) and PK (Packaging) each operate 2 parallel machines; MA, MB, MC, MD have 1 machine each; AS is an assembly operation.',
      'Each machine card shows its Setup time in minutes (Su:), Dispatch Policy, Status (Prod., Idle, Setup, Break), Product-Step, WO number, and Left quantity.',
      'When a machine breaks down (Break), the information system automatically dispatches maintenance; no manual repair action is needed.',
    ],
    indicators: [
      { term: 'View Total Load', meaning: 'Switches between machine status cards and horizontal Committed Load (Red) vs. Queued Load (Green) bars in hours and minutes.' },
      { term: 'Work Order Status (WO Diagram)', meaning: 'Logical WIP flow across routing steps. Four corner counts: Upper-left (yet to process), Lower-left (available from queued inventory), Lower-right (completed), Upper-right (unused in MICSS).' },
    ],
  },
  productionPolicies: {
    id: 'productionPolicies',
    title: 'Production Policies',
    category: 'Policies',
    summary:
      'Controls how raw materials are released to the floor, how machines prioritize queued work orders, batch sizing, red-line expediting, and contract lead scheduling.',
    details: [
      'Raw Material Release: Immediate Release sends materials upon MPS entry; MRP releases via lead-time schedule; Manual Release requires operator command.',
      'Machine Dispatch Policy: FIFO (arrival order), Save setups (minimize setup changes even across due dates), Schedule (manual scheduling), EDD (Earliest Due Date, breaking setups if needed).',
      'WO Acceptance: Complete WO waits until all units of an order are physically at the work center; Partial WO starts as soon as any part arrives.',
      'Work Order Planning: Weekly or Fixed Interval schedule updates, plus Minimum Production Batch (excess units flow to FG inventory).',
      'Red-Line Level Policy: When checked, red orders are expedited after the current job finishes regardless of dispatch policy and can run partially even under Complete WO.',
    ],
  },
  purchasing: {
    id: 'purchasing',
    title: 'Purchasing View & Raw Materials',
    category: 'Purchasing',
    summary:
      'Tracks the three raw materials (W1, W2, W3) used across all six products, vendor orders, supplier lead times, and replenishment thresholds.',
    details: [
      'Each material card displays On Order units and current Stock in inventory.',
      'Two suppliers are configured in ADV200: Abc (shipping charge $50, QLT 44 days, actual average ~48.05 days) and Fast (shipping charge $25, QLT 3 days, higher unit prices).',
      'Appendix B notes that Murphy strikes suppliers too: raw materials may arrive up to 26 working days beyond quoted lead time.',
    ],
    indicators: [
      { term: 'Max Level', meaning: 'Target replenishment ceiling (e.g., 5,000 units).' },
      { term: 'Order Level (Reorder Point)', meaning: 'Stock threshold (e.g., 3,000 units) that automatically generates a replenishment order up to Max Level.' },
      { term: 'Red Line Level', meaning: 'Low-stock warning threshold (e.g., 80 units) that triggers a material red flag in the global Status Band.' },
    ],
  },
  finance: {
    id: 'finance',
    title: 'Finance View & Throughput Accounting',
    category: 'Finance',
    summary:
      'Presents the Profit and Loss (P&L) Statement (updated on the 1st of each calendar month with YTD figures), Product Cost Analysis, and Theory of Constraints Throughput.',
    details: [
      'Unlike Marketing, Production, and Purchasing, the original Finance View has no Actions or Policies menus.',
      'Product Cost Analysis breaks down Sale Price minus Standard Material Consumption, Direct Labor, and Indirect Cost to show standard accounting profit per unit.',
      'Products Throughput Summary shows Theory of Constraints Throughput per unit: Selling Price minus Raw Material Cost alone.',
      'EVA Measurement appears in the original Finance Information menu; Appendix B does not specify the internal EVA formula, so standard NOPAT minus Capital Charge interpretation is clearly noted.',
    ],
  },
  session: {
    id: 'session',
    title: 'Session, Credit Lines & Policy Presets',
    category: 'Session',
    summary:
      'Manages simulation scenarios, saving/loading policy presets across runs, and company-wide credit and asset parameters.',
    details: [
      'Negative Cash (e.g., -$235,448) indicates borrowing against the $1,000,000 Bank Credit Line, incurring interest shown under Finance Expenses.',
      'ADV200 pays suppliers within 20 days (Supplier Credit Line) while customers pay in 30+ days (Client Credit Line), creating working-capital pressure.',
      'Save Policies and Load Policies let you preserve configurations across simulation resets.',
    ],
  },
};
