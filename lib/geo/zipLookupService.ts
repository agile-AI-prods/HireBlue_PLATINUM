/**
 * ZIP Code Lookup Service
 * Provides geolocation data for US ZIP codes
 */

import { prisma } from '@/lib/prisma';
import { haversineDistance } from '../matching/haversineDistance';

export interface ZipLocation {
    zipCode: string;
    latitude: number;
    longitude: number;
    city?: string;
    state?: string;
    county?: string;
}

export class ZipLookupService {
    private cache: Map<string, ZipLocation> = new Map();

    /**
     * Get coordinates for a ZIP code
     */
    async getCoordinates(zipCode: string): Promise<{ latitude: number; longitude: number } | null> {
        // Check cache first
        if (this.cache.has(zipCode)) {
            const cached = this.cache.get(zipCode)!;
            return { latitude: cached.latitude, longitude: cached.longitude };
        }

        try {
            // Look up in database
            const zipData = await prisma.zipCentroid.findUnique({
                where: { zipCode },
                select: {
                    latitude: true,
                    longitude: true,
                },
            });

            if (zipData) {
                // Cache it
                this.cache.set(zipCode, {
                    zipCode,
                    latitude: zipData.latitude,
                    longitude: zipData.longitude,
                });
                return { latitude: zipData.latitude, longitude: zipData.longitude };
            }

            // If not found in DB, try external API (fallback)
            return await this.fetchFromExternalAPI(zipCode);
        } catch (error) {
            console.error(`Failed to lookup ZIP code ${zipCode}:`, error);
            return null;
        }
    }

    /**
     * Get full location data for a ZIP code
     */
    async getLocation(zipCode: string): Promise<ZipLocation | null> {
        // Check cache
        if (this.cache.has(zipCode)) {
            return this.cache.get(zipCode)!;
        }

        try {
            const zipData = await prisma.zipCentroid.findUnique({
                where: { zipCode },
            });

            if (zipData) {
                const location: ZipLocation = {
                    zipCode: zipData.zipCode,
                    latitude: zipData.latitude,
                    longitude: zipData.longitude,
                    city: zipData.city || undefined,
                    state: zipData.state || undefined,
                    county: zipData.county || undefined,
                };
                this.cache.set(zipCode, location);
                return location;
            }

            return null;
        } catch (error) {
            console.error(`Failed to get location for ZIP ${zipCode}:`, error);
            return null;
        }
    }

    /**
     * Calculate distance between two ZIP codes
     */
    async calculateDistance(zip1: string, zip2: string): Promise<number | null> {
        const coords1 = await this.getCoordinates(zip1);
        const coords2 = await this.getCoordinates(zip2);

        if (!coords1 || !coords2) {
            return null;
        }

        return haversineDistance(
            coords1.latitude,
            coords1.longitude,
            coords2.latitude,
            coords2.longitude
        );
    }

    /**
     * Find ZIPs within radius of a given ZIP
     */
    async findNearbyZips(
        centerZip: string,
        radiusMiles: number,
        limit: number = 50
    ): Promise<ZipLocation[]> {
        const center = await this.getCoordinates(centerZip);
        if (!center) {
            return [];
        }

        try {
            // Get all ZIP codes (or use spatial query if available)
            // For now, we'll get a reasonable set and filter
            const allZips = await prisma.zipCentroid.findMany({
                take: 1000, // Limit for performance
            });

            const nearby: (ZipLocation & { distance: number })[] = [];

            for (const zip of allZips) {
                if (zip.zipCode === centerZip) continue;

                const distance = haversineDistance(
                    center.latitude,
                    center.longitude,
                    zip.latitude,
                    zip.longitude
                );

                if (distance <= radiusMiles) {
                    nearby.push({
                        zipCode: zip.zipCode,
                        latitude: zip.latitude,
                        longitude: zip.longitude,
                        city: zip.city || undefined,
                        state: zip.state || undefined,
                        county: zip.county || undefined,
                        distance,
                    });
                }
            }

            // Sort by distance and limit
            nearby.sort((a, b) => a.distance - b.distance);
            return nearby.slice(0, limit);
        } catch (error) {
            console.error(`Failed to find nearby ZIPs:`, error);
            return [];
        }
    }

    /**
     * Bulk import ZIP codes from data
     */
    async bulkImport(zipData: ZipLocation[]): Promise<{ imported: number; errors: number }> {
        let imported = 0;
        let errors = 0;

        for (const zip of zipData) {
            try {
                await prisma.zipCentroid.upsert({
                    where: { zipCode: zip.zipCode },
                    update: {
                        latitude: zip.latitude,
                        longitude: zip.longitude,
                        city: zip.city,
                        state: zip.state,
                        county: zip.county,
                    },
                    create: {
                        zipCode: zip.zipCode,
                        latitude: zip.latitude,
                        longitude: zip.longitude,
                        city: zip.city,
                        state: zip.state,
                        county: zip.county,
                    },
                });
                imported++;
            } catch (error) {
                console.error(`Failed to import ZIP ${zip.zipCode}:`, error);
                errors++;
            }
        }

        return { imported, errors };
    }

    /**
     * Fetch from external API (US Census Geocoding - FREE, no API key)
     */
    private async fetchFromExternalAPI(zipCode: string): Promise<{ latitude: number; longitude: number } | null> {
        try {
            // Option 1: US Census Geocoding API (FREE, no key required)
            const censusUrl = `https://geocoding.geo.census.gov/geocoder/locations/address?street=&city=&state=&zip=${zipCode}&benchmark=2020&format=json`;

            const response = await fetch(censusUrl);
            const data = await response.json();

            if (data.result?.addressMatches?.[0]?.coordinates) {
                const coords = data.result.addressMatches[0].coordinates;
                const location = {
                    latitude: coords.y,
                    longitude: coords.x,
                };

                // Cache it in database for future use
                await this.saveToDB(zipCode, location.latitude, location.longitude, data.result.addressMatches[0]).catch(() => {
                    console.log('Could not cache ZIP to DB');
                });

                return location;
            }

            // Option 2: Try Nominatim (OpenStreetMap) as fallback
            return await this.fetchFromNominatim(zipCode);
        } catch (error) {
            console.error(`Census API failed for ZIP ${zipCode}, trying fallback:`, error);
            return await this.fetchFromNominatim(zipCode);
        }
    }

    /**
     * Fetch from Nominatim (OpenStreetMap) - FREE, no API key
     */
    private async fetchFromNominatim(zipCode: string): Promise<{ latitude: number; longitude: number } | null> {
        try {
            const url = `https://nominatim.openstreetmap.org/search?postalcode=${zipCode}&country=US&format=json&limit=1`;

            const response = await fetch(url, {
                headers: {
                    'User-Agent': 'HireBlue-Platform/1.0', // Nominatim requires User-Agent
                },
            });

            const data = await response.json();

            if (data && data.length > 0) {
                const location = {
                    latitude: parseFloat(data[0].lat),
                    longitude: parseFloat(data[0].lon),
                };

                // Cache it in database
                await this.saveToDB(zipCode, location.latitude, location.longitude, {
                    city: data[0].address?.city || data[0].address?.town,
                    state: data[0].address?.state,
                    county: data[0].address?.county,
                }).catch(() => {
                    console.log('Could not cache ZIP to DB');
                });

                return location;
            }

            return null;
        } catch (error) {
            console.error(`Nominatim API failed for ZIP ${zipCode}:`, error);
            return null;
        }
    }

    /**
     * Save ZIP data to database for caching
     */
    private async saveToDB(
        zipCode: string,
        latitude: number,
        longitude: number,
        metadata?: any
    ): Promise<void> {
        try {
            await prisma.zipCentroid.upsert({
                where: { zipCode },
                update: {
                    latitude,
                    longitude,
                    city: metadata?.city,
                    state: metadata?.state,
                    county: metadata?.county,
                },
                create: {
                    zipCode,
                    latitude,
                    longitude,
                    city: metadata?.city,
                    state: metadata?.state,
                    county: metadata?.county,
                },
            });

            // Also cache in memory
            this.cache.set(zipCode, {
                zipCode,
                latitude,
                longitude,
                city: metadata?.city,
                state: metadata?.state,
                county: metadata?.county,
            });
        } catch (error) {
            // Silent fail - caching is optional
            console.log(`Could not cache ZIP ${zipCode}:`, error);
        }
    }

    /**
     * Clear cache
     */
    clearCache(): void {
        this.cache.clear();
    }

    /**
     * Get cache stats
     */
    getCacheStats(): { size: number; keys: string[] } {
        return {
            size: this.cache.size,
            keys: Array.from(this.cache.keys()),
        };
    }
}

// Export singleton instance
export const zipLookupService = new ZipLookupService();

