import { getStenClassificationLevel, getDimensionInterpretation } from '../data/mapsPersonalityInterpretations.js';

/**
 * MAPS Personality Assessment - Overall Personality Analysis Engine
 * Generates a comprehensive, dynamic 14-section clinical/administrator summary based on the patient's 20 Sten Scores.
 */

export function generateOverallPersonalityAnalysis(profile) {
  if (!Array.isArray(profile) || profile.length === 0) {
    return null;
  }

  // Create quick lookup map by dimension code
  const dimMap = {};
  profile.forEach(dim => {
    const levelKey = getStenClassificationLevel(dim.stenScore);
    dimMap[dim.code] = {
      code: dim.code,
      name: dim.name,
      rawScore: dim.rawScore,
      stenScore: dim.stenScore,
      levelKey, // 'low' | 'average' | 'high'
      displayLevel: levelKey === 'high' ? 'High' : levelKey === 'low' ? 'Low' : 'Average / Moderate',
      interpretation: getDimensionInterpretation(dim.code, dim.stenScore)
    };
  });

  const highDims = profile.filter(d => getStenClassificationLevel(d.stenScore) === 'high');
  const lowDims = profile.filter(d => getStenClassificationLevel(d.stenScore) === 'low');
  const avgDims = profile.filter(d => getStenClassificationLevel(d.stenScore) === 'average');

  // 1. Overall Personality Profile
  const overallProfile = generateOverallProfileText(dimMap, highDims, lowDims, avgDims);

  // 2. Dominant Personality Characteristics
  const dominantCharacteristics = generateDominantCharacteristics(dimMap, highDims, lowDims);

  // 3. Key Strengths
  const keyStrengths = generateKeyStrengths(dimMap, highDims, lowDims, avgDims);

  // 4. Areas for Attention
  const areasForAttention = generateAreasForAttention(dimMap, highDims, lowDims, avgDims);

  // 5. Interpersonal Style
  const interpersonalStyle = generateInterpersonalStyle(dimMap);

  // 6. Communication Style
  const communicationStyle = generateCommunicationStyle(dimMap);

  // 7. Work and Task Approach
  const workTaskApproach = generateWorkTaskApproach(dimMap);

  // 8. Response to Change
  const responseToChange = generateResponseToChange(dimMap);

  // 9. Decision-Making Tendencies
  const decisionMaking = generateDecisionMaking(dimMap);

  // 10. Emotional and Behavioural Tendencies
  const emotionalTendencies = generateEmotionalTendencies(dimMap);

  // 11. Social Interaction Pattern
  const socialInteractionPattern = generateSocialInteractionPattern(dimMap);

  // 12. Independence vs Team Orientation
  const independenceVsTeam = generateIndependenceVsTeam(dimMap);

  // 13. Practical Development Considerations
  const practicalDevelopmentConsiderations = generatePracticalDevelopmentConsiderations(dimMap, highDims, lowDims);

  // 14. Balanced Overall Summary
  const balancedSummary = generateBalancedSummary(dimMap, highDims, lowDims, avgDims);

  return {
    overallProfile,
    dominantCharacteristics,
    keyStrengths,
    areasForAttention,
    interpersonalStyle,
    communicationStyle,
    workTaskApproach,
    responseToChange,
    decisionMaking,
    emotionalTendencies,
    socialInteractionPattern,
    independenceVsTeam,
    practicalDevelopmentConsiderations,
    balancedSummary,
    counts: {
      highCount: highDims.length,
      averageCount: avgDims.length,
      lowCount: lowDims.length
    }
  };
}

// 1. Overall Personality Profile
function generateOverallProfileText(dimMap, highDims, lowDims, avgDims) {
  const parts = [];
  if (highDims.length > 0 && lowDims.length > 0) {
    const highNames = highDims.map(d => d.name).slice(0, 4).join(', ');
    const lowNames = lowDims.map(d => d.name).slice(0, 4).join(', ');
    parts.push(
      `The individual displays a differentiated personality profile characterized by prominent trait expressions in ${highNames}, alongside more reserved or selective orientations in ${lowNames}.`
    );
    parts.push(
      `This configuration suggests a distinct behavioral pattern where personal strengths and specific preferences shape daily interactions and decision-making.`
    );
  } else if (highDims.length > 0) {
    const highNames = highDims.map(d => d.name).join(', ');
    parts.push(
      `The individual presents a highly active profile with strong trait expressions in ${highNames}, reflecting distinctive behavioral drives in these domains.`
    );
  } else if (lowDims.length > 0) {
    const lowNames = lowDims.map(d => d.name).join(', ');
    parts.push(
      `The profile is characterized by moderate-to-reserved trait expressions, with selective orientations in ${lowNames}.`
    );
  } else {
    parts.push(
      `The individual demonstrates a remarkably balanced personality profile across all 20 dimensions. Most traits fall within the moderate range (Sten 4–7), suggesting adaptability and situational flexibility without extreme polar inclinations.`
    );
  }
  return parts.join(' ');
}

// 2. Dominant Personality Characteristics
function generateDominantCharacteristics(dimMap, highDims, lowDims) {
  const characteristics = [];

  highDims.forEach(d => {
    const interp = dimMap[d.code]?.interpretation;
    characteristics.push({
      trait: d.name,
      symbol: d.code,
      sten: d.stenScore,
      level: 'High',
      description: interp ? interp.shortMeaning : ''
    });
  });

  lowDims.forEach(d => {
    const interp = dimMap[d.code]?.interpretation;
    characteristics.push({
      trait: d.name,
      symbol: d.code,
      sten: d.stenScore,
      level: 'Low',
      description: interp ? interp.shortMeaning : ''
    });
  });

  if (characteristics.length === 0) {
    characteristics.push({
      trait: 'Balanced Profile',
      symbol: 'Mid',
      sten: 5,
      level: 'Moderate',
      description: 'Demonstrates balanced situational adaptability across all assessed personality dimensions.'
    });
  }

  return characteristics;
}

// 3. Key Strengths
function generateKeyStrengths(dimMap, highDims, lowDims, avgDims) {
  const strengths = [];

  highDims.forEach(d => {
    const interp = dimMap[d.code]?.interpretation;
    if (interp?.strengths && interp.strengths.length > 0) {
      strengths.push(...interp.strengths.slice(0, 2));
    }
  });

  if (strengths.length < 4) {
    avgDims.forEach(d => {
      const interp = dimMap[d.code]?.interpretation;
      if (interp?.strengths && interp.strengths.length > 0) {
        strengths.push(interp.strengths[0]);
      }
    });
  }

  // Fallback defaults
  if (strengths.length === 0) {
    strengths.push(
      "Demonstrates pragmatic situational flexibility across routine environments",
      "Maintains balanced work-life boundaries and stable team collaboration",
      "Adapts to operational change without extreme emotional reactivity",
      "Sustains consistent task focus under standard workplace demands"
    );
  }

  return [...new Set(strengths)].slice(0, 8);
}

// 4. Areas for Attention
function generateAreasForAttention(dimMap, highDims, lowDims, avgDims) {
  const areas = [];

  highDims.forEach(d => {
    const interp = dimMap[d.code]?.interpretation;
    if (interp?.areasForAttention && interp.areasForAttention.length > 0) {
      areas.push(...interp.areasForAttention.slice(0, 2));
    }
  });

  lowDims.forEach(d => {
    const interp = dimMap[d.code]?.interpretation;
    if (interp?.areasForAttention && interp.areasForAttention.length > 0) {
      areas.push(...interp.areasForAttention.slice(0, 2));
    }
  });

  if (areas.length < 3) {
    areas.push(
      "Ensuring clear communication during periods of ambiguity",
      "Periodically reviewing long-term strategic targets for personal growth",
      "Maintaining active self-care during high-volume operational cycles"
    );
  }

  return [...new Set(areas)].slice(0, 8);
}

// 5. Interpersonal Style
function generateInterpersonalStyle(dimMap) {
  const sw = dimMap.Sw?.levelKey;
  const bo = dimMap.Bo?.levelKey;
  const sh = dimMap.Sh?.levelKey;
  const ld = dimMap.Ld?.levelKey;

  if (sw === 'high' && bo === 'high') {
    return "The individual's profile suggests an outgoing, warm, and highly expressive interpersonal style. They may build rapport easily, communicate assertively in group settings, and actively seek out social interaction.";
  } else if (sw === 'low' && sh === 'high') {
    return "The individual may tend toward a reserved, formal, and strategically discreet interpersonal posture. They likely prefer objective, task-focused communication while maintaining clear professional boundaries.";
  } else if (ld === 'high' && bo === 'high') {
    return "The profile indicates an authoritative and influential interpersonal presence. They naturally take initiative in groups, communicate directly, and guide team interactions with confidence.";
  } else if (sw === 'high' && sh === 'low') {
    return "The individual demonstrates a genuine, open, and caring interpersonal approach. They are likely transparent in their intentions, empathetic toward others, and free from political posturing.";
  } else {
    return "The individual displays a balanced and adaptable interpersonal style. They can engage comfortably in team discussions while maintaining appropriate professional boundaries and tact depending on the situational context.";
  }
}

// 6. Communication Style
function generateCommunicationStyle(dimMap) {
  const bo = dimMap.Bo?.levelKey;
  const sh = dimMap.Sh?.levelKey;
  const sw = dimMap.Sw?.levelKey;
  const ad = dimMap.Ad?.levelKey;

  if (bo === 'high' && sh === 'low') {
    return "Communication is likely to be direct, outspoken, and candid. The individual expresses thoughts with high assertiveness and minimal filter, prioritizing transparency over diplomatic hesitation.";
  } else if (sh === 'high') {
    return "Communication appears polished, diplomatic, and socially astute. The individual likely considers the impact of words carefully and manages impression and stakeholder dynamics strategically.";
  } else if (bo === 'low' && sw === 'low') {
    return "Communication tends to be quiet, formal, and concise. The individual likely prefers structured written updates or one-on-one discussions over spontaneous public speaking.";
  } else if (ad === 'high' && sw === 'high') {
    return "Communication is accessible, agreeable, and adaptable. The individual accommodates different conversational styles easily, fostering a welcoming, supportive atmosphere.";
  } else {
    return "Demonstrates a balanced communication style, combining clarity and professional tact. They express ideas effectively while listening attentively to team contributions.";
  }
}

// 7. Work and Task Approach
function generateWorkTaskApproach(dimMap) {
  const am = dimMap.Am?.levelKey;
  const sc = dimMap.Sc?.levelKey;
  const mo = dimMap.Mo?.levelKey;
  const inDim = dimMap.In?.levelKey;

  if (am === 'high' && sc === 'high') {
    return "The individual's work approach is characterized by high ambition, meticulous planning, and strong task completion. They set demanding standards for execution, organize workflows systematically, and work diligently toward measurable milestones.";
  } else if (inDim === 'high' && sc === 'low') {
    return "The work style is innovative, spontaneous, and change-driven. They prefer pioneering new methods and concepts over maintaining rigid, routine task schedules.";
  } else if (mo === 'high' && sc === 'high') {
    return "Task execution is guided by strong ethical discipline, attention to compliance, and systematic procedure. They are a reliable custodian of quality standards and organizational rules.";
  } else if (am === 'low' && sc === 'low') {
    return "Prefers a relaxed, unhurried work style with flexible structures. They operate best when guidelines are concrete and goals are clear, manageable, and supportive.";
  } else {
    return "Exhibits a practical, balanced work approach. They manage routine task responsibilities effectively, organize work with steady discipline, and fulfill goals in a dependable manner.";
  }
}

// 8. Response to Change
function generateResponseToChange(dimMap) {
  const ad = dimMap.Ad?.levelKey;
  const inDim = dimMap.In?.levelKey;
  const bo = dimMap.Bo?.levelKey;

  if (ad === 'high' && inDim === 'high') {
    return "Demonstrates exceptional agility and enthusiasm for change. The individual adapts rapidly to new environments, actively embraces modern methodologies, and thrives during organizational transformations.";
  } else if (ad === 'low' && inDim === 'low') {
    return "Shows a strong preference for operational stability, proven routines, and traditional procedures. They may resist hasty process shifts, benefiting from structured notice and clear rationale when changes occur.";
  } else if (ad === 'high' && inDim === 'low') {
    return "Adapts flexibly to changing situational demands while respecting proven underlying operational methods.";
  } else {
    return "Maintains a balanced response to change—adjusting pragmatically when circumstances require it, while preserving core procedural stability.";
  }
}

// 9. Decision-Making Tendencies
function generateDecisionMaking(dimMap) {
  const ga = dimMap.Ga?.levelKey;
  const sh = dimMap.Sh?.levelKey;
  const bo = dimMap.Bo?.levelKey;
  const gp = dimMap.Gp?.levelKey;

  if (ga === 'high' && bo === 'high') {
    return "Decision-making tends to be rapid, analytical, and confident. The individual processes complex data quickly and takes decisive action without hesitation.";
  } else if (gp === 'high' && bo === 'low') {
    return "Decision-making is cautious, deliberate, and conscientious. The individual evaluates risks thoroughly to avoid errors and ethical oversights.";
  } else if (sh === 'high') {
    return "Decision-making incorporates sharp social and strategic awareness, assessing environmental dynamics and long-term implications carefully.";
  } else {
    return "Demonstrates balanced decision-making, combining logical common sense with practical real-world evaluation.";
  }
}

// 10. Emotional and Behavioural Tendencies
function generateEmotionalTendencies(dimMap) {
  const ma = dimMap.Ma?.levelKey;
  const mh = dimMap.Mh?.levelKey;
  const tn = dimMap.Tn?.levelKey;
  const gp = dimMap.Gp?.levelKey;

  if (ma === 'high' && mh === 'high' && tn === 'low') {
    return "The individual's profile indicates exceptional emotional stability, composure, and psychological resilience. They process stress calmly and maintain unshakeable poise under operational pressure.";
  } else if (tn === 'high' && ma === 'low') {
    return "The profile suggests higher internal drive and emotional reactivity under stress. They may experience heightened urgency or emotional strain during heavy workload periods.";
  } else if (gp === 'high' && ma === 'low') {
    return "The individual may be prone to conscientious self-scrutiny and emotional sensitivity when facing setbacks or criticism.";
  } else {
    return "Demonstrates a healthy, balanced emotional baseline. They handle routine workplace stress effectively and maintain consistent emotional self-regulation across standard situations.";
  }
}

// 11. Social Interaction Pattern
function generateSocialInteractionPattern(dimMap) {
  const sw = dimMap.Sw?.levelKey;
  const bo = dimMap.Bo?.levelKey;
  const ss = dimMap.Ss?.levelKey;

  if (sw === 'high' && ss === 'low') {
    return "Highly social, collaborative, and team-centric. The individual seeks out frequent interaction, values shared activities, and builds inclusive group connections.";
  } else if (ss === 'high' && sw === 'low') {
    return "Selective, autonomous, and self-contained. The individual prefers independent tasks and maintains formal, businesslike social distance.";
  } else {
    return "Displays an adaptable social pattern, engaging comfortably in team environments while enjoying autonomous focused work when needed.";
  }
}

// 12. Independence vs Team Orientation
function generateIndependenceVsTeam(dimMap) {
  const ss = dimMap.Ss?.levelKey;
  const ld = dimMap.Ld?.levelKey;
  const co = dimMap.Co?.levelKey;

  if (ss === 'high' && ld === 'high') {
    return "Strong independent leadership orientation. The individual operates with high autonomy, self-directed initiative, and confidence in solo or command roles.";
  } else if (ss === 'low' && co === 'low') {
    return "Strong team collaboration orientation. The individual flourishes in supportive group settings, prioritizing shared success and consensus over solo autonomy.";
  } else {
    return "Balanced orientation between independence and teamwork. They can manage tasks autonomously while contributing effectively to team projects.";
  }
}

// 13. Practical Development Considerations
function generatePracticalDevelopmentConsiderations(dimMap, highDims, lowDims) {
  const considerations = [];

  if (dimMap.Tn?.levelKey === 'high') {
    considerations.push("Implement structured stress-pacing techniques to maintain high energy without physical exhaustion.");
  }
  if (dimMap.Ad?.levelKey === 'low') {
    considerations.push("Provide advance notification and structured transition plans when introducing procedural changes.");
  }
  if (dimMap.Bo?.levelKey === 'low') {
    considerations.push("Offer structured opportunities and supportive forums to build public self-advocacy confidence.");
  }
  if (dimMap.Sh?.levelKey === 'high') {
    considerations.push("Ensure diplomatic communication is paired with open, transparent authenticity to foster deep trust.");
  }
  if (dimMap.Am?.levelKey === 'high') {
    considerations.push("Channel strong achievement drive into focused key priorities to prevent over-extension.");
  }

  if (considerations.length === 0) {
    considerations.push("Continue establishing clear individual goals aligned with team objectives.");
    considerations.push("Periodically review long-term professional development targets to foster ongoing growth.");
    considerations.push("Maintain balanced communication routines across diverse project teams.");
  }

  return considerations;
}

// 14. Balanced Overall Summary
function generateBalancedSummary(dimMap, highDims, lowDims, avgDims) {
  const highCount = highDims.length;
  const avgCount = avgDims.length;

  return `In summary, the psychometric assessment profile reflects a ${
    highCount > 5 ? 'vibrant and active' : avgCount > 12 ? 'highly balanced and versatile' : 'well-defined'
  } personality disposition. The individual's score configuration indicates distinct personal strengths that can be effectively aligned with suitable roles, while identifying practical development areas to support long-term professional effectiveness and well-being.`;
}
