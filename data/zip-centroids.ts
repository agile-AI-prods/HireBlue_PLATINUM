// ZIP Code Centroids for Texas (Houston area and surrounding regions)
// This is a subset of the data from the referential documents
// In production, this would be a complete database of all US ZIP codes

export interface ZipCentroid {
  zipCode: string;
  latitude: number;
  longitude: number;
  city: string;
  state: string;
}

export const ZIP_CENTROIDS: ZipCentroid[] = [
  // Houston Area
  { zipCode: '77001', latitude: 29.7604, longitude: -95.3698, city: 'Houston', state: 'TX' },
  { zipCode: '77002', latitude: 29.7604, longitude: -95.3698, city: 'Houston', state: 'TX' },
  { zipCode: '77007', latitude: 29.7604, longitude: -95.3698, city: 'Houston', state: 'TX' },
  { zipCode: '77024', latitude: 29.7604, longitude: -95.3698, city: 'Houston', state: 'TX' },
  { zipCode: '77056', latitude: 29.7604, longitude: -95.3698, city: 'Houston', state: 'TX' },
  
  // Katy Area
  { zipCode: '77494', latitude: 29.7858, longitude: -95.8244, city: 'Katy', state: 'TX' },
  
  // Spring Area
  { zipCode: '77379', latitude: 30.0799, longitude: -95.4172, city: 'Spring', state: 'TX' },
  
  // Magnolia Area
  { zipCode: '77354', latitude: 30.2094, longitude: -95.7508, city: 'Magnolia', state: 'TX' },
  
  // Sugar Land Area
  { zipCode: '77479', latitude: 29.6197, longitude: -95.6349, city: 'Sugar Land', state: 'TX' },
  
  // Pearland Area
  { zipCode: '77584', latitude: 29.5636, longitude: -95.2860, city: 'Pearland', state: 'TX' },
  
  // Montgomery Area
  { zipCode: '77316', latitude: 30.3899, longitude: -95.6969, city: 'Montgomery', state: 'TX' },
  
  // Conroe Area
  { zipCode: '77304', latitude: 30.3119, longitude: -95.4561, city: 'Conroe', state: 'TX' },
  
  // Additional Texas ZIP codes for broader coverage
  { zipCode: '75024', latitude: 33.0198, longitude: -96.6989, city: 'Plano', state: 'TX' },
  { zipCode: '75201', latitude: 32.7767, longitude: -96.7970, city: 'Dallas', state: 'TX' },
  { zipCode: '76102', latitude: 32.7555, longitude: -97.3308, city: 'Fort Worth', state: 'TX' },
  { zipCode: '78209', latitude: 29.4241, longitude: -98.4936, city: 'San Antonio', state: 'TX' },
  { zipCode: '77520', latitude: 29.7355, longitude: -94.9774, city: 'Baytown', state: 'TX' },
  { zipCode: '77573', latitude: 29.5074, longitude: -95.0949, city: 'League City', state: 'TX' },
  { zipCode: '77504', latitude: 29.6911, longitude: -95.2091, city: 'Pasadena', state: 'TX' },
  { zipCode: '75039', latitude: 32.8140, longitude: -96.9489, city: 'Irving', state: 'TX' },
  { zipCode: '78664', latitude: 30.5083, longitude: -97.6789, city: 'Round Rock', state: 'TX' },
  { zipCode: '78704', latitude: 30.2305, longitude: -97.7592, city: 'Austin', state: 'TX' },
  { zipCode: '78130', latitude: 29.7030, longitude: -98.1245, city: 'New Braunfels', state: 'TX' },
  { zipCode: '77380', latitude: 30.1579, longitude: -95.4894, city: 'The Woodlands', state: 'TX' },
  { zipCode: '77301', latitude: 30.3119, longitude: -95.4561, city: 'Conroe', state: 'TX' }
];

export function getZipCentroid(zipCode: string): ZipCentroid | null {
  return ZIP_CENTROIDS.find(centroid => centroid.zipCode === zipCode) || null;
}

export function calculateDistance(zip1: string, zip2: string): number {
  const centroid1 = getZipCentroid(zip1);
  const centroid2 = getZipCentroid(zip2);
  
  if (!centroid1 || !centroid2) {
    // Fallback calculation if ZIP codes not found
    return Math.abs(parseInt(zip1) - parseInt(zip2)) / 100;
  }
  
  // Haversine formula for calculating distance between two points
  const R = 3959; // Earth's radius in miles
  const dLat = toRadians(centroid2.latitude - centroid1.latitude);
  const dLon = toRadians(centroid2.longitude - centroid1.longitude);
  
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(centroid1.latitude)) * Math.cos(toRadians(centroid2.latitude)) * 
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  
  return Math.round(distance * 10) / 10; // Round to 1 decimal place
}

function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

export function getNearbyZips(zipCode: string, radiusMiles: number): ZipCentroid[] {
  const center = getZipCentroid(zipCode);
  if (!center) return [];
  
  return ZIP_CENTROIDS.filter(centroid => {
    const distance = calculateDistance(zipCode, centroid.zipCode);
    return distance <= radiusMiles;
  });
}
