/**
 * ========================================
 * 🔍 SCENARIO VISUAL VALIDATOR
 * ========================================
 * 
 * Validerar att spelarpositioner matchar scenariotypen VISUELLT
 * 
 * @module scenarioValidator
 */

interface Position {
  x: number;
  y: number;
}

interface ValidationResult {
  valid: boolean;
  issues: string[];
  warnings: string[];
  score: number;
}

/**
 * Beräkna avstånd mellan två punkter
 */
function distance(p1: Position, p2: Position): number {
  return Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
}

/**
 * Kolla om tre punkter bildar en triangel (ej på linje)
 */
function isTriangle(p1: Position, p2: Position, p3: Position): boolean {
  // Beräkna area med kryssprodukten
  const area = Math.abs(
    (p2.x - p1.x) * (p3.y - p1.y) - (p3.x - p1.x) * (p2.y - p1.y)
  );
  return area > 100; // Tillräckligt stor area för att vara synlig triangel
}

/**
 * Kolla om försvarare är MELLAN två spelare (blockerar)
 */
function isBlocking(player: Position, target: Position, defender: Position, tolerance: number = 8): boolean {
  // Punkt-till-linje-avstånd
  const lineLength = distance(player, target);
  if (lineLength === 0) return false;
  
  const t = Math.max(0, Math.min(1, 
    ((defender.x - player.x) * (target.x - player.x) + 
     (defender.y - player.y) * (target.y - player.y)) / (lineLength * lineLength)
  ));
  
  const projectionX = player.x + t * (target.x - player.x);
  const projectionY = player.y + t * (target.y - player.y);
  
  const distToLine = distance(defender, { x: projectionX, y: projectionY });
  
  return distToLine < tolerance;
}

/**
 * Validera TRIANGELPASSNING scenario
 */
export function validateTrianglePass(
  player: Position,
  teammates: Position[]
): ValidationResult {
  const issues: string[] = [];
  const warnings: string[] = [];
  let score = 100;
  
  if (teammates.length < 2) {
    issues.push('❌ Behöver minst 2 lagkamrater för triangel');
    score -= 50;
  } else {
    const tm1 = teammates[0];
    const tm2 = teammates[1];
    
    // Kolla att de bildar en triangel
    if (!isTriangle(player, tm1, tm2)) {
      issues.push('❌ Spelarna bildar INTE en triangel - de är på en linje!');
      score -= 40;
    }
    
    // Kolla avstånd (triangeln ska inte vara för stor eller liten)
    const side1 = distance(player, tm1);
    const side2 = distance(tm1, tm2);
    const side3 = distance(player, tm2);
    
    if (side1 < 10 || side2 < 10 || side3 < 10) {
      warnings.push('⚠️ Triangeln är för liten - spelarna står för nära');
      score -= 10;
    }
    
    if (side1 > 50 || side2 > 50 || side3 > 50) {
      warnings.push('⚠️ Triangeln är för stor - passningar blir för långa');
      score -= 10;
    }
  }
  
  return {
    valid: issues.length === 0,
    issues,
    warnings,
    score: Math.max(0, score)
  };
}

/**
 * Validera KONTRING scenario
 */
export function validateCounterAttack(
  player: Position,
  teammates: Position[],
  opponents: Position[]
): ValidationResult {
  const issues: string[] = [];
  const warnings: string[] = [];
  let score = 100;
  
  if (teammates.length === 0) {
    issues.push('❌ Behöver lagkamrat framme för kontring');
    score -= 50;
  } else {
    const runner = teammates[0];
    
    // Lagkamrat ska vara FRAMME (låg y)
    if (runner.y > player.y) {
      issues.push('❌ Lagkamraten är INTE framme - ska springa MOT mål!');
      score -= 40;
    }
    
    // Kolla att motståndare är BAKOM löparen (visar att det är kontring)
    const opponentsBehind = opponents.filter(op => op.y > runner.y);
    if (opponentsBehind.length === 0) {
      warnings.push('⚠️ Inga försvarare bakom löparen - ser inte ut som kontring');
      score -= 20;
    }
    
    // Stort avstånd mellan spelare och löpare = kontring
    const dist = distance(player, runner);
    if (dist < 30) {
      warnings.push('⚠️ För kort avstånd - kontring behöver mer djup');
      score -= 15;
    }
  }
  
  return {
    valid: issues.length === 0,
    issues,
    warnings,
    score: Math.max(0, score)
  };
}

/**
 * Validera BYTESSPEL scenario
 */
export function validateSwitchPlay(
  player: Position,
  teammates: Position[]
): ValidationResult {
  const issues: string[] = [];
  const warnings: string[] = [];
  let score = 100;
  
  if (teammates.length === 0) {
    issues.push('❌ Behöver lagkamrat på andra sidan för bytesspel');
    score -= 50;
  } else {
    const target = teammates[0];
    
    // Target ska vara på MOTSATT sida (stor x-skillnad)
    const horizontalDist = Math.abs(target.x - player.x);
    if (horizontalDist < 40) {
      issues.push('❌ Lagkamraten är INTE på andra sidan - för liten x-skillnad');
      score -= 40;
    }
    
    // Spelaren ska vara nära kanten (låg eller hög x)
    if (player.x > 30 && player.x < 70) {
      warnings.push('⚠️ Du är mitt på planen - bytesspel startar från kant');
      score -= 15;
    }
  }
  
  return {
    valid: issues.length === 0,
    issues,
    warnings,
    score: Math.max(0, score)
  };
}

/**
 * Validera FÖRSVARARE BLOCKERAR scenario
 */
export function validateDefenderBlocking(
  player: Position,
  target: Position,
  opponents: Position[]
): ValidationResult {
  const issues: string[] = [];
  const warnings: string[] = [];
  let score = 100;
  
  if (opponents.length === 0) {
    issues.push('❌ Behöver försvarare som blockerar');
    score -= 50;
  } else {
    const defender = opponents[0];
    
    // Kolla att försvararen FAKTISKT blockerar linjen
    if (!isBlocking(player, target, defender)) {
      issues.push('❌ Försvararen blockerar INTE linjen mellan dig och målet!');
      score -= 40;
    }
    
    // Försvararen ska vara mellan spelaren och målet (mellanliggande y)
    if (defender.y > player.y || defender.y < target.y) {
      warnings.push('⚠️ Försvararen är inte mellan dig och målet (y-led)');
      score -= 15;
    }
  }
  
  return {
    valid: issues.length === 0,
    issues,
    warnings,
    score: Math.max(0, score)
  };
}

/**
 * Validera DEFENSIV POSITIONERING scenario
 */
export function validateDefensivePositioning(
  player: Position,
  goal: Position,
  opponents: Position[]
): ValidationResult {
  const issues: string[] = [];
  const warnings: string[] = [];
  let score = 100;
  
  if (opponents.length === 0) {
    issues.push('❌ Behöver anfallare för defensiv situation');
    score -= 50;
  } else {
    const attacker = opponents[0];
    
    // Anfallaren ska ha bollen och vara FRAMFÖR spelaren (mot mål)
    if (attacker.y < player.y) {
      issues.push('❌ Anfallaren är INTE framför dig - fel riktning!');
      score -= 40;
    }
    
    // Anfallaren ska vara närmare målet än spelaren
    const attackerToGoal = distance(attacker, goal);
    const playerToGoal = distance(player, goal);
    
    if (attackerToGoal > playerToGoal) {
      warnings.push('⚠️ Du är närmare målet än anfallaren - onaturligt');
      score -= 20;
    }
  }
  
  return {
    valid: issues.length === 0,
    issues,
    warnings,
    score: Math.max(0, score)
  };
}

/**
 * Huvudvalidering - kör rätt validator baserat på scenario
 */
export function validateScenarioPositions(
  scenarioId: string,
  player: Position,
  teammates: Position[],
  opponents: Position[],
  goal: Position = { x: 50, y: 5 }
): ValidationResult {
  console.log(`🔍 Validating positions for: ${scenarioId}`);
  
  switch (scenarioId) {
    case 'scenario_triangle_pass':
      return validateTrianglePass(player, teammates);
      
    case 'scenario_counter_attack_speed':
      return validateCounterAttack(player, teammates, opponents);
      
    case 'scenario_switch_play':
      return validateSwitchPlay(player, teammates);
      
    case 'scenario_avoid_defender':
    case 'scenario_when_to_shoot':
      if (teammates.length > 0 && opponents.length > 0) {
        return validateDefenderBlocking(player, teammates[0], opponents);
      }
      break;
      
    case 'scenario_defensive_positioning':
      return validateDefensivePositioning(player, goal, opponents);
      
    default:
      // Inget specifikt test - validera grundläggande
      return {
        valid: true,
        issues: [],
        warnings: [],
        score: 100
      };
  }
  
  return {
    valid: true,
    issues: [],
    warnings: [],
    score: 100
  };
}
