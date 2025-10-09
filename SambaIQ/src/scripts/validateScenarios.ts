/**
 * 🧪 Run Scenario Validation
 * 
 * Usage:
 *   npx ts-node src/scripts/validateScenarios.ts
 * 
 * This script validates all scenarios to ensure they work correctly
 * with the Smart Drawing Engine and pitch layout.
 */

import { printAllScenariosReport } from '../utils/scenarioValidator';

console.log('🔍 Starting scenario validation...\n');

printAllScenariosReport();

console.log('\n✅ Validation complete!');

