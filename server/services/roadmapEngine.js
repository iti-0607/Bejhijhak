function generateRoadmapPriorities(goals, deadlinesMonths, weaknessMap = {}) {
    // goals: array like ['interview', 'presentation', 'workplace', 'everyday', 'gd', 'writing']
    const weights = {};
    let totalWeight = 0;
  
    for (const goal of goals) {
      const months = Math.max(0.5, Number(deadlinesMonths[goal] || 3));
      const weakness = Number(weaknessMap[goal] || 0.2); // 0 to 1
      const raw = (1 / months) * (1 + weakness);
      weights[goal] = raw;
      totalWeight += raw;
    }
  
    const distribution = {};
    let allocated = 0;
    goals.forEach((goal, idx) => {
      if (idx === goals.length - 1) {
        distribution[goal] = 100 - allocated;
      } else {
        const pct = Math.round((weights[goal] / totalWeight) * 100);
        distribution[goal] = pct;
        allocated += pct;
      }
    });
  
    return distribution;
  }
  
  module.exports = { generateRoadmapPriorities };