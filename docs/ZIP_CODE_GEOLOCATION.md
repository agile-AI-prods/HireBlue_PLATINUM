# 🌍 **ZIP Code Geolocation Strategy**

## **Overview**

HireBlue uses a **hybrid approach** for ZIP code geolocation that combines:
1. **FREE external APIs** (no API keys required)
2. **Automatic database caching** (for performance)
3. **In-memory caching** (for speed)

---

## **🎯 How It Works**

### **3-Tier Lookup System:**

```
1. Memory Cache (fastest)
   ↓ (if not found)
2. Database Cache (fast)
   ↓ (if not found)
3. External API (slower, but free)
   ↓ (then cache for future use)
```

### **Flow Diagram:**

```
User requests: "What's the distance from 75001 to 90210?"
    ↓
1. Check Memory Cache
   → Found? Return immediately ✅
   → Not found? Continue ↓
   
2. Check Database (ZipCentroid table)
   → Found? Cache in memory + Return ✅
   → Not found? Continue ↓
   
3. Call US Census API (FREE)
   → Success? Save to DB + Memory + Return ✅
   → Failed? Try fallback ↓
   
4. Call Nominatim API (FREE, OpenStreetMap)
   → Success? Save to DB + Memory + Return ✅
   → Failed? Return null ❌
```

---

## **📡 External APIs Used**

### **1. US Census Geocoding API** (Primary)

**Pros:**
- ✅ **100% FREE** - No API key required
- ✅ Official US government data
- ✅ Highly accurate
- ✅ No rate limits (reasonable use)
- ✅ Returns city, state, county

**Endpoint:**
```
https://geocoding.geo.census.gov/geocoder/locations/address?
  street=&city=&state=&zip=75001&benchmark=2020&format=json
```

**Example Response:**
```json
{
  "result": {
    "addressMatches": [{
      "coordinates": {
        "x": -96.9975,  // longitude
        "y": 32.9175    // latitude
      },
      "addressComponents": {
        "zip": "75001",
        "city": "Addison",
        "state": "TX"
      }
    }]
  }
}
```

---

### **2. Nominatim API** (OpenStreetMap - Fallback)

**Pros:**
- ✅ **100% FREE** - No API key required
- ✅ Open-source, community-driven
- ✅ Global coverage (not just US)
- ✅ Returns detailed address data

**Requirements:**
- Must include `User-Agent` header
- Respect 1 request/second limit (we cache, so not an issue)

**Endpoint:**
```
https://nominatim.openstreetmap.org/search?
  postalcode=75001&country=US&format=json&limit=1
```

**Example Response:**
```json
[{
  "lat": "32.9175",
  "lon": "-96.9975",
  "display_name": "Addison, Dallas County, Texas, 75001, USA",
  "address": {
    "city": "Addison",
    "county": "Dallas County",
    "state": "Texas",
    "postcode": "75001"
  }
}]
```

---

## **💾 Database Caching**

### **ZipCentroid Model:**

```prisma
model ZipCentroid {
  id        String   @id @default(cuid())
  zipCode   String   @unique
  latitude  Float
  longitude Float
  city      String?
  state     String?
  county    String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([zipCode])
  @@index([state])
}
```

### **Benefits:**
- ⚡ **Fast lookups** (database index on zipCode)
- 💰 **Reduces API calls** (only lookup once per ZIP)
- 🔒 **Offline capability** (works without internet after first lookup)
- 📊 **Analytics ready** (can query by state, city, etc.)

---

## **🚀 Usage Examples**

### **1. Get Coordinates for a ZIP Code**

```typescript
import { zipLookupService } from '@/lib/geo/zipLookupService';

const coords = await zipLookupService.getCoordinates('75001');
// Returns: { latitude: 32.9175, longitude: -96.9975 }
```

### **2. Calculate Distance Between ZIP Codes**

```typescript
const distance = await zipLookupService.calculateDistance('75001', '90210');
// Returns: 1234.56 (miles)
```

### **3. Get Full Location Data**

```typescript
const location = await zipLookupService.getLocation('75001');
// Returns: {
//   zipCode: '75001',
//   latitude: 32.9175,
//   longitude: -96.9975,
//   city: 'Addison',
//   state: 'TX',
//   county: 'Dallas County'
// }
```

### **4. Find Nearby ZIP Codes**

```typescript
const nearby = await zipLookupService.findNearbyZips('75001', 25); // 25 miles
// Returns array of ZipLocation objects within 25 miles
```

---

## **⚡ Performance Optimization**

### **Caching Strategy:**

1. **Memory Cache** (Map)
   - Stores recently accessed ZIPs
   - Fastest lookup (<1ms)
   - Limited by available RAM

2. **Database Cache** (PostgreSQL)
   - Persists across server restarts
   - Indexed for fast queries (2-5ms)
   - Unlimited storage

3. **Auto-Population**
   - First access: Fetches from API + saves to DB
   - Future access: Returns from cache
   - Cache miss rate decreases over time

### **Typical Performance:**

| Scenario              | Response Time |
| --------------------- | ------------- |
| Memory cache hit      | <1ms          |
| Database cache hit    | 2-5ms         |
| API call (first time) | 200-500ms     |
| API call + cache save | 250-600ms     |

### **Cache Hit Rates (Expected):**

After 1 week of use:
- Memory: ~50% hit rate
- Database: ~95% hit rate
- API: ~5% miss rate

---

## **🔧 Configuration**

### **Environment Variables (Optional):**

```env
# If you want to use paid APIs for better performance

# Google Geocoding API (40,000 free/month)
GOOGLE_GEOCODING_API_KEY=your_key_here

# Mapbox API (100,000 free/month)
MAPBOX_ACCESS_TOKEN=your_token_here

# HERE Maps (250,000 free/month)
HERE_API_KEY=your_key_here
```

### **Current Setup:**

✅ **No API keys required!** - We use free government/open-source APIs

---

## **🛡️ Error Handling**

### **Graceful Degradation:**

1. If Census API fails → Try Nominatim
2. If Nominatim fails → Return null
3. If caching fails → Still return coordinates
4. If all fails → Distance calculation returns null (job still shows, just without distance filter)

### **Logging:**

```typescript
// Errors are logged but don't break the app
console.error('Failed to lookup ZIP 75001:', error);
// Returns null instead of throwing
```

---

## **📊 Monitoring**

### **Check Cache Stats:**

```typescript
const stats = zipLookupService.getCacheStats();
console.log(stats);
// { size: 150, keys: ['75001', '90210', ...] }
```

### **Clear Cache (if needed):**

```typescript
zipLookupService.clearCache();
```

---

## **🌐 Alternative Providers (If Needed)**

### **Paid APIs (for higher volume):**

| Provider             | Free Tier  | Paid Plan  | Accuracy | Speed |
| -------------------- | ---------- | ---------- | -------- | ----- |
| **Google Geocoding** | 40k/month  | $5/1000    | ⭐⭐⭐⭐⭐    | ⚡⚡⚡   |
| **Mapbox**           | 100k/month | $0.50/1000 | ⭐⭐⭐⭐     | ⚡⚡⚡   |
| **HERE Maps**        | 250k/month | $0.50/1000 | ⭐⭐⭐⭐     | ⚡⚡    |
| **US Census**        | Unlimited  | Free       | ⭐⭐⭐⭐     | ⚡⚡    |
| **Nominatim**        | 1/sec      | Free       | ⭐⭐⭐      | ⚡     |

**Recommendation:** Stick with free APIs. With caching, you'll rarely hit them after initial use.

---

## **🔮 Future Enhancements**

### **Optional Improvements:**

1. **Bulk Pre-Population**
   - Pre-load all US ZIP codes from public dataset
   - One-time import of ~43,000 ZIP codes
   - Eliminates API calls entirely

2. **Spatial Queries**
   - Use PostgreSQL PostGIS extension
   - Lightning-fast radius searches
   - "Find all ZIPs within 50 miles" in <10ms

3. **International Support**
   - Extend to Canada postal codes
   - UK postcodes
   - Global coverage via Nominatim

4. **Reverse Geocoding**
   - Convert lat/lng back to ZIP code
   - For mobile users sharing location

---

## **✅ Benefits of This Approach**

1. ✅ **$0 Cost** - No API fees
2. ✅ **Fast** - Multiple cache layers
3. ✅ **Reliable** - Fallback APIs
4. ✅ **Scalable** - Cache improves over time
5. ✅ **No Rate Limits** - Cached data = unlimited use
6. ✅ **Offline Capable** - Works without internet after initial cache
7. ✅ **Privacy Friendly** - No tracking, open-source APIs

---

## **📝 Summary**

**The current implementation is production-ready** with:
- ✅ FREE external APIs (US Census + Nominatim)
- ✅ Automatic caching (memory + database)
- ✅ Error handling & fallbacks
- ✅ No configuration required
- ✅ Works immediately out of the box

**No need to import ZIP data** - it builds automatically as users use the platform!

---

*Last Updated: October 1, 2025*  
*HireBlue PLATINUM Lion v24*

