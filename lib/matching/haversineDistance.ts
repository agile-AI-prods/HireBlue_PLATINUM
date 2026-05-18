/**
 * Calculate the distance between two points on Earth using the Haversine formula
 * Returns distance in miles
 */

export function haversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 3958.8; // Earth's radius in miles
  
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  
  return Math.round(distance * 10) / 10; // Round to 1 decimal place
}

function toRad(degrees: number): number {
  return degrees * (Math.PI / 180);
}

/**
 * Calculate distance score with decay after 20 miles
 * Returns a score from 0 to 1
 */
export function calculateCommuteScore(
  distance: number,
  maxCommuteMiles: number
): number {
  // If distance exceeds max commute, score is 0
  if (distance > maxCommuteMiles) {
    return 0;
  }
  
  // Perfect score under 20 miles
  if (distance <= 20) {
    return 1.0;
  }
  
  // Decay function after 20 miles
  const excessDistance = distance - 20;
  const decayRange = maxCommuteMiles - 20;
  
  if (decayRange <= 0) {
    return 0;
  }
  
  // Linear decay from 1.0 to 0 between 20 miles and max commute
  const score = 1.0 - (excessDistance / decayRange);
  
  return Math.max(0, Math.min(1, score));
}

