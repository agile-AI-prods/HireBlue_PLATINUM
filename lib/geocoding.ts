/**
 * Geocoding utilities for converting addresses to lat/long coordinates
 * Uses Google Maps Geocoding API or fallback to ZIP centroid data
 */

interface GeocodeResult {
    latitude: number;
    longitude: number;
    formattedAddress?: string;
}

// ZIP code centroid data (fallback when API unavailable)
// This should be populated from the Excel Zip_Centroids.csv
const ZIP_CENTROIDS: Record<string, { lat: number; lng: number }> = {
    // Texas ZIP codes from Excel data
    '77007': { lat: 29.7604, lng: -95.3698 },
    '77024': { lat: 29.7843, lng: -95.4618 },
    '77056': { lat: 29.7509, lng: -95.4613 },
    '77304': { lat: 30.3119, lng: -95.4555 },
    '77316': { lat: 30.3957, lng: -95.5383 },
    '77354': { lat: 30.4563, lng: -95.5972 },
    '77379': { lat: 30.0796, lng: -95.4175 },
    '77479': { lat: 29.5833, lng: -95.6349 },
    '77494': { lat: 29.7357, lng: -95.8246 },
    '77584': { lat: 29.5636, lng: -95.2861 },
    // Add more as needed from Excel
};

/**
 * Geocode an address using Google Maps API
 * Falls back to ZIP centroid if API fails or key is missing
 */
export async function geocodeAddress(
    address: string,
    zipCode?: string
): Promise<GeocodeResult | null> {
    // Try ZIP centroid first as it's faster and doesn't use API quota
    if (zipCode && ZIP_CENTROIDS[zipCode]) {
        const centroid = ZIP_CENTROIDS[zipCode];
        return {
            latitude: centroid.lat,
            longitude: centroid.lng,
            formattedAddress: address
        };
    }

    // Try Google Maps API if key is available
    const apiKey = process.env.GOOGLE_MAPS_API_KEY;
    if (apiKey) {
        try {
            const encodedAddress = encodeURIComponent(address);
            const response = await fetch(
                `https://maps.googleapis.com/maps/api/geocode/json?address=${encodedAddress}&key=${apiKey}`
            );

            if (!response.ok) {
                throw new Error(`Geocoding API error: ${response.statusText}`);
            }

            const data = await response.json();

            if (data.status === 'OK' && data.results && data.results.length > 0) {
                const location = data.results[0].geometry.location;
                return {
                    latitude: location.lat,
                    longitude: location.lng,
                    formattedAddress: data.results[0].formatted_address
                };
            } else {
                console.warn(`Geocoding failed for address: ${address}`, data.status);
            }
        } catch (error) {
            console.error('Geocoding API error:', error);
        }
    }

    // No coordinates available
    console.warn(`Could not geocode address: ${address} (ZIP: ${zipCode})`);
    return null;
}

/**
 * Batch geocode multiple addresses
 * Useful for bulk importing candidate/employer data
 */
export async function batchGeocode(
    items: Array<{ id: string; address: string; zipCode?: string }>
): Promise<Map<string, GeocodeResult>> {
    const results = new Map<string, GeocodeResult>();

    // Process in small batches to avoid rate limiting
    const batchSize = 10;
    for (let i = 0; i < items.length; i += batchSize) {
        const batch = items.slice(i, i + batchSize);

        await Promise.all(
            batch.map(async (item) => {
                const result = await geocodeAddress(item.address, item.zipCode);
                if (result) {
                    results.set(item.id, result);
                }
            })
        );

        // Add delay between batches to respect rate limits
        if (i + batchSize < items.length) {
            await new Promise(resolve => setTimeout(resolve, 1000));
        }
    }

    return results;
}

/**
 * Calculate distance between two coordinates using Haversine formula
 * Returns distance in miles
 */
export function calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
): number {
    const R = 3959; // Earth's radius in miles
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);

    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(lat1)) *
        Math.cos(toRad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;

    return Math.round(distance * 10) / 10; // Round to 1 decimal place
}

function toRad(degrees: number): number {
    return degrees * (Math.PI / 180);
}

/**
 * Validate coordinates
 */
export function isValidCoordinates(lat: number, lng: number): boolean {
    return lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
}

/**
 * Load ZIP centroid data from database or file
 * Call this on server startup to populate ZIP_CENTROIDS
 */
export async function loadZipCentroids(): Promise<void> {
    // TODO: Load from database or CSV file
    // For now, using hardcoded values above
    console.log('ZIP centroid data loaded:', Object.keys(ZIP_CENTROIDS).length, 'entries');
}

